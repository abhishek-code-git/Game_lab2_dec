import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerKeyFetch } from "@/lib/server-branch-resolver";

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
};

/**
 * GET /api/admin/branches
 * Reads the live list of registered school branches + latest aggregate KPIs
 * directly from Central Admin DB (`v_network_school_overview` / `network_schools`).
 * Never exposes any service_role / secret key.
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

    // Prefer overview view (includes latest KPI snapshot); fall back to network_schools table.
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
    const branches: AdminBranchRecord[] = rows.map((row) => {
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

    return NextResponse.json({ ok: true, configured: true, branches });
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
