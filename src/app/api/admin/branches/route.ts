import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  createScopedAdminClient,
  createServerKeyFetch,
  resolveBranchServerConfig,
} from "@/lib/server-branch-resolver";

export type AdminBranchRecord = {
  id: string;
  slug: string;
  name: string;
  wing: string;
  city: string;
  state: string;
  region: string;
  status: "Active" | "Upcoming";
  stages: string;
  photoUrl: string;
  ownerName: string;
  ownerEmail: string;
  supabaseUrl: string;
  publishableKey: string;
  portalUrl: string;
  setupStage: string;
  lastSyncedAt?: string;
  students: number;
  teachers: number;
  classes: number;
  liveConnected?: boolean;
};

async function fetchLiveBranchCounts(branch: {
  slug: string;
  supabaseUrl: string;
  publishableKey: string;
}): Promise<{ students: number; teachers: number; classes: number; liveConnected: boolean } | null> {
  if (!branch.supabaseUrl || !/^https?:\/\//.test(branch.supabaseUrl) || !branch.publishableKey) {
    return null;
  }

  // 1) Try aggregate-only RPC first (zero child PII, works with public publishable key)
  try {
    const pub = createClient(branch.supabaseUrl, branch.publishableKey, {
      global: { fetch: createServerKeyFetch(branch.publishableKey) },
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    });
    const { data, error } = await pub.rpc("get_central_metrics_summary");
    if (!error && data && typeof data === "object") {
      const m = data as Record<string, unknown>;
      return {
        students: Number(m["active_students"] ?? 0) || 0,
        teachers: Number(m["active_teachers"] ?? 0) || 0,
        classes: Number(m["classes_count"] ?? 0) || 0,
        liveConnected: true,
      };
    }
  } catch {
    // Fall through to service-role count fallback.
  }

  // 2) Fallback: exact HEAD counts via that branch's server-only secret key (no row data fetched)
  try {
    const resolved = await resolveBranchServerConfig({
      branchSlug: branch.slug,
      targetSupabaseUrl: branch.supabaseUrl,
    });
    if (resolved.serviceRoleKey) {
      const admin = createScopedAdminClient(resolved.supabaseUrl, resolved.serviceRoleKey);
      const [sRes, tRes, cRes] = await Promise.all([
        admin.from("students").select("*", { count: "exact", head: true }).eq("active", true),
        admin.from("profiles").select("*", { count: "exact", head: true }).eq("is_active", true),
        admin.from("classes").select("*", { count: "exact", head: true }),
      ]);
      if (!sRes.error || !tRes.error || !cRes.error) {
        return {
          students: sRes.count ?? 0,
          teachers: tRes.count ?? 0,
          classes: cRes.count ?? 0,
          liveConnected: true,
        };
      }
    }
  } catch {
    // Ignore individual branch unreachable errors.
  }

  return null;
}

/**
 * GET /api/admin/branches
 * Reads registered school branches from Central Admin DB AND dynamically polls
 * each branch's own Supabase database in parallel for fresh aggregate KPI counts
 * (zero child PII returned; never exposes any service_role / secret key).
 */
export async function GET(): Promise<NextResponse> {
  const url =
    process.env["CENTRAL_SUPABASE_URL"] || process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"];
  const serviceKey = process.env["CENTRAL_SUPABASE_SERVICE_ROLE_KEY"];

  if (!url || !serviceKey) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        branches: [] as AdminBranchRecord[],
        message:
          "Missing CENTRAL_SUPABASE_URL / CENTRAL_SUPABASE_SERVICE_ROLE_KEY on this server.",
      },
      { status: 503 },
    );
  }

  try {
    const admin = createClient(url, serviceKey, {
      global: { fetch: createServerKeyFetch(serviceKey) },
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    });

    let res = await admin
      .from("v_network_school_overview")
      .select("*")
      .order("created_at", { ascending: false });

    if (res.error) {
      res = await admin
        .from("network_schools")
        .select("*")
        .order("created_at", { ascending: false });
    }

    if (res.error) {
      return NextResponse.json(
        {
          ok: false,
          configured: true,
          branches: [] as AdminBranchRecord[],
          message: res.error.message,
        },
        { status: 400 },
      );
    }

    const rows = (res.data ?? []) as Array<Record<string, unknown>>;
    const baseBranches: AdminBranchRecord[] = rows.map((row) => {
      const slug = String(row["slug"] ?? "");
      const statusRaw = String(row["status"] ?? "Upcoming");
      return {
        id: String(row["id"] ?? slug),
        slug,
        name: String(row["name"] ?? slug),
        wing: String(row["wing"] ?? "Preschool Campus"),
        city: String(row["city"] ?? "India"),
        state: String(row["state"] ?? "Delhi"),
        region: String(row["region"] ?? "Delhi"),
        status: statusRaw === "Active" ? "Active" : "Upcoming",
        stages: String(row["stages"] ?? "Toddler – Pre Primary"),
        photoUrl: String(row["photo_url"] ?? "/images/campus/concept-play-area.jpg"),
        ownerName: String(row["owner_name"] ?? "Assigned Owner"),
        ownerEmail: String(row["owner_email"] ?? ""),
        supabaseUrl: typeof row["branch_supabase_url"] === "string" ? row["branch_supabase_url"] : "",
        publishableKey:
          typeof row["branch_publishable_key"] === "string" ? row["branch_publishable_key"] : "",
        portalUrl: typeof row["portal_url"] === "string" ? row["portal_url"] : "",
        setupStage: String(row["setup_stage"] ?? "pending_db"),
        ...(typeof row["last_synced_at"] === "string"
          ? { lastSyncedAt: row["last_synced_at"] }
          : {}),
        students: Number(row["active_students"] ?? 0) || 0,
        teachers: Number(row["active_teachers"] ?? 0) || 0,
        classes: Number(row["classes_count"] ?? 0) || 0,
      };
    });

    // Dynamically pull live aggregate KPIs from every connected branch database in parallel
    const liveResults = await Promise.allSettled(
      baseBranches.map((b) =>
        fetchLiveBranchCounts({
          slug: b.slug,
          supabaseUrl: b.supabaseUrl,
          publishableKey: b.publishableKey,
        }),
      ),
    );

    const enriched: AdminBranchRecord[] = baseBranches.map((b, i) => {
      const r = liveResults[i];
      if (r && r.status === "fulfilled" && r.value) {
        return {
          ...b,
          students: r.value.students,
          teachers: r.value.teachers,
          classes: r.value.classes,
          status: "Active",
          setupStage: "live",
          lastSyncedAt: new Date().toISOString(),
          liveConnected: true,
        };
      }
      return { ...b, liveConnected: false };
    });

    return NextResponse.json({ ok: true, configured: true, branches: enriched });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        branches: [] as AdminBranchRecord[],
        message: err instanceof Error ? err.message : "Could not load branches.",
      },
      { status: 500 },
    );
  }
}
