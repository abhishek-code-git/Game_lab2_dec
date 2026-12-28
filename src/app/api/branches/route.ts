import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function isOpaqueKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function makeServerFetch(apiKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (isOpaqueKey(apiKey) && headers.get("Authorization") === `Bearer ${apiKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", apiKey);
    return fetch(input, { ...init, headers });
  };
}

function getCentralClient() {
  const url =
    process.env["CENTRAL_SUPABASE_URL"] || process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"];
  const key =
    process.env["CENTRAL_SUPABASE_SERVICE_ROLE_KEY"] ||
    process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  return createClient(url, key, {
    global: { fetch: makeServerFetch(key) },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

function detectSecretKey(key: string): boolean {
  if (key.startsWith("sb_secret_")) return true;
  if (key.startsWith("eyJ")) {
    const parts = key.split(".");
    if (parts.length === 3 && parts[1]) {
      try {
        const parsed = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
          role?: unknown;
        };
        if (parsed.role === "service_role") return true;
      } catch {
        // Ignore non-JWT strings.
      }
    }
  }
  return false;
}

export type PublicBranchRecord = {
  slug: string;
  name: string;
  city: string;
  state: string;
  status: string;
  supabaseUrl: string;
  publishableKey: string;
};

/**
 * GET /api/branches?slug=<branch-slug>
 * Privacy-safe single-branch lookup: requires `?slug=` so callers can never
 * enumerate all schools or discover other branches' Supabase URLs.
 */
export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const requestedSlug = (searchParams.get("slug") ?? "").trim().toLowerCase();

  if (!requestedSlug || requestedSlug === "default") {
    return NextResponse.json(
      { ok: false, branch: null, message: "A valid branch slug is required." },
      { status: 400 },
    );
  }

  const client = getCentralClient();
  if (!client) {
    return NextResponse.json({ ok: false, branch: null });
  }
  try {
    const { data, error } = await client
      .from("network_schools")
      .select("slug,name,city,state,status,branch_supabase_url,branch_publishable_key")
      .eq("slug", requestedSlug)
      .not("branch_supabase_url", "is", null)
      .not("branch_publishable_key", "is", null)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ ok: false, branch: null }, { status: 404 });
    }

    const supabaseUrl =
      typeof data.branch_supabase_url === "string"
        ? data.branch_supabase_url.trim().replace(/\/+$/, "")
        : "";
    const publishableKey =
      typeof data.branch_publishable_key === "string" ? data.branch_publishable_key.trim() : "";
    if (!/^https?:\/\//.test(supabaseUrl) || !publishableKey || detectSecretKey(publishableKey)) {
      return NextResponse.json({ ok: false, branch: null }, { status: 404 });
    }

    const branch: PublicBranchRecord = {
      slug: String(data.slug),
      name: String(data.name),
      city: String(data.city ?? ""),
      state: String(data.state ?? ""),
      status: String(data.status ?? "Active"),
      supabaseUrl,
      publishableKey,
    };
    return NextResponse.json({ ok: true, branch });
  } catch {
    return NextResponse.json({ ok: false, branch: null }, { status: 500 });
  }
}

/**
 * POST /api/branches
 * Saves a branch's PUBLIC connection info (never accepts service_role / secret keys)
 * into Central Admin's `network_schools` registry.
 */
export async function POST(req: Request): Promise<NextResponse> {
  const url =
    process.env["CENTRAL_SUPABASE_URL"] || process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"];
  const serviceKey = process.env["CENTRAL_SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !serviceKey) {
    return NextResponse.json(
      { ok: false, message: "Central Admin DB is not configured on this server." },
      { status: 503 },
    );
  }
  try {
    const body = (await req.json()) as {
      slug?: unknown;
      name?: unknown;
      wing?: unknown;
      stages?: unknown;
      photoUrl?: unknown;
      city?: unknown;
      state?: unknown;
      region?: unknown;
      ownerName?: unknown;
      ownerEmail?: unknown;
      supabaseUrl?: unknown;
      publishableKey?: unknown;
      portalUrl?: unknown;
      status?: unknown;
      setupStage?: unknown;
      lastSyncedAt?: unknown;
      metrics?: {
        active_students?: number;
        active_teachers?: number;
        classes_count?: number;
        published_games?: number;
        sessions_last_7d?: number;
        observations_last_30d?: number;
      };
    };

    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const supabaseUrl =
      typeof body.supabaseUrl === "string" ? body.supabaseUrl.trim().replace(/\/+$/, "") : "";
    const publishableKey =
      typeof body.publishableKey === "string" ? body.publishableKey.trim() : "";

    if (!slug || !name) {
      return NextResponse.json({ ok: false, message: "Branch slug and name are required." }, { status: 400 });
    }
    if (publishableKey && detectSecretKey(publishableKey)) {
      return NextResponse.json(
        { ok: false, message: "Never store a service_role / secret key in the branch registry. Use the publishable key only." },
        { status: 400 },
      );
    }

    const admin = createClient(url, serviceKey, {
      global: { fetch: makeServerFetch(serviceKey) },
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    });

    const record: Record<string, string | null> = {
      slug,
      name,
      wing:
        typeof body.wing === "string" && body.wing.trim()
          ? body.wing.trim()
          : "Preschool Campus",
      stages:
        typeof body.stages === "string" && body.stages.trim()
          ? body.stages.trim()
          : "Toddler – Pre Primary",
      photo_url:
        typeof body.photoUrl === "string" && body.photoUrl.trim()
          ? body.photoUrl.trim()
          : "/images/campus/concept-play-area.jpg",
      city: typeof body.city === "string" && body.city.trim() ? body.city.trim() : "India",
      state: typeof body.state === "string" && body.state.trim() ? body.state.trim() : "Delhi",
      region: typeof body.region === "string" && body.region.trim() ? body.region.trim() : "Delhi",
      owner_name:
        typeof body.ownerName === "string" && body.ownerName.trim()
          ? body.ownerName.trim()
          : "Assigned Owner",
      owner_email:
        typeof body.ownerEmail === "string" && body.ownerEmail.trim()
          ? body.ownerEmail.trim().toLowerCase()
          : `owner@${slug}.centennial.in`,
      status: body.status === "Active" ? "Active" : "Upcoming",
      branch_supabase_url: /^https?:\/\//.test(supabaseUrl) ? supabaseUrl : null,
      branch_publishable_key: publishableKey || null,
      portal_url:
        typeof body.portalUrl === "string" && body.portalUrl.trim() ? body.portalUrl.trim() : null,
      setup_stage:
        typeof body.setupStage === "string" && body.setupStage
          ? body.setupStage
          : /^https?:\/\//.test(supabaseUrl) && publishableKey
            ? "connected"
            : "pending_db",
      last_synced_at:
        typeof body.lastSyncedAt === "string" && body.lastSyncedAt ? body.lastSyncedAt : null,
    };

    const { data: saved, error } = await admin
      .from("network_schools")
      .upsert(record, { onConflict: "slug" })
      .select("id,slug")
      .single();
    if (error || !saved) {
      return NextResponse.json(
        { ok: false, message: error?.message ?? "Could not save branch." },
        { status: 400 },
      );
    }

    if (body.metrics && typeof body.metrics === "object") {
      await admin.from("school_metric_snapshots").insert({
        school_id: saved.id,
        active_students: Number(body.metrics.active_students ?? 0) || 0,
        active_teachers: Number(body.metrics.active_teachers ?? 0) || 0,
        classes_count: Number(body.metrics.classes_count ?? 0) || 0,
        published_games: Number(body.metrics.published_games ?? 0) || 0,
        sessions_last_7d: Number(body.metrics.sessions_last_7d ?? 0) || 0,
        observations_last_30d: Number(body.metrics.observations_last_30d ?? 0) || 0,
        sync_status: "ok",
      });
    }

    return NextResponse.json({ ok: true, id: saved.id, slug: saved.slug });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Could not save branch." },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/branches?slug=<branch-slug>
 * Removes a branch entry from Central Admin's `network_schools` registry.
 * Does NOT drop or touch that branch's isolated Supabase database.
 */
export async function DELETE(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const slug = (searchParams.get("slug") ?? "").trim().toLowerCase();
  if (!slug) {
    return NextResponse.json({ ok: false, message: "Branch slug is required." }, { status: 400 });
  }
  const url =
    process.env["CENTRAL_SUPABASE_URL"] || process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"];
  const serviceKey = process.env["CENTRAL_SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !serviceKey) {
    return NextResponse.json(
      { ok: false, message: "Central Admin DB is not configured on this server." },
      { status: 503 },
    );
  }
  try {
    const admin = createClient(url, serviceKey, {
      global: { fetch: makeServerFetch(serviceKey) },
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    });
    const { error } = await admin.from("network_schools").delete().eq("slug", slug);
    if (error) {
      return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Could not remove branch." },
      { status: 500 },
    );
  }
}
