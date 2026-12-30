import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerKeyFetch } from "@/lib/server-branch-resolver";
import {
  buildRecommendedCompliance,
  buildRecommendedEnvironments,
  buildRecommendedEquipment,
  buildRecommendedFacilities,
} from "@/lib/setup-templates";

/**
 * Shared Main Admin Setup & Readiness API
 *
 * Designed so ZERO extra SQL migration is required on every Branch database:
 *  - GET  /api/setup-planner?branch=<slug>
 *      Returns Main Admin's shared recommended templates (just like games & curriculum)
 *      plus any saved state stored on Central Admin (if `setup_planner_state` exists).
 *  - POST /api/setup-planner
 *      Persists branch setup progress server-side into Central Admin (if the optional
 *      `setup_planner_state` table exists), otherwise returns `{ persisted: false }`
 *      so the client safely keeps progress in browser storage without errors.
 */

function getCentralAdmin() {
  const url =
    process.env["CENTRAL_SUPABASE_URL"] || process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"];
  const key = process.env["CENTRAL_SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) return null;
  return createClient(url, key, {
    global: { fetch: createServerKeyFetch(key) },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const branchSlug = (searchParams.get("branch") ?? "default").trim().toLowerCase() || "default";

  const templates = {
    environments: buildRecommendedEnvironments(),
    facilities: buildRecommendedFacilities(),
    equipment: buildRecommendedEquipment(),
    compliance: buildRecommendedCompliance(),
  };

  const admin = getCentralAdmin();
  if (!admin) {
    return NextResponse.json({
      ok: true,
      storage: "shared-local",
      branchSlug,
      templates,
      saved: null,
    });
  }

  try {
    const { data, error } = await admin
      .from("setup_planner_state")
      .select("data,updated_at")
      .eq("branch_slug", branchSlug)
      .maybeSingle();

    if (error) {
      // Table not created yet — cleanly return shared templates with no error banner.
      return NextResponse.json({
        ok: true,
        storage: "shared-local",
        branchSlug,
        templates,
        saved: null,
      });
    }

    return NextResponse.json({
      ok: true,
      storage: "central",
      branchSlug,
      templates,
      saved: data?.data ?? null,
      updatedAt: data?.updated_at ?? null,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      storage: "shared-local",
      branchSlug,
      templates,
      saved: null,
    });
  }
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    const body = (await req.json()) as {
      branchSlug?: unknown;
      data?: unknown;
    };
    const branchSlug =
      typeof body.branchSlug === "string" && body.branchSlug.trim()
        ? body.branchSlug.trim().toLowerCase()
        : "default";

    const admin = getCentralAdmin();
    if (!admin) {
      return NextResponse.json({ ok: true, persisted: false, storage: "shared-local" });
    }

    const { error } = await admin.from("setup_planner_state").upsert(
      {
        branch_slug: branchSlug,
        data: body.data ?? {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: "branch_slug" },
    );

    if (error) {
      return NextResponse.json({ ok: true, persisted: false, storage: "shared-local" });
    }

    return NextResponse.json({ ok: true, persisted: true, storage: "central" });
  } catch {
    return NextResponse.json({ ok: true, persisted: false, storage: "shared-local" });
  }
}
