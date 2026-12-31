import { NextResponse } from "next/server";
import { isCentralAdminUnlocked } from "@/lib/admin-pin";
import {
  createScopedAdminClient,
  detectAnonKeyMistake,
  resolveBranchServerConfig,
} from "@/lib/server-branch-resolver";

/**
 * GET /api/admin/branch-snapshot?slug=<branch-slug>
 * Protected by the HttpOnly Central Admin PIN cookie (`cgl_admin_pin_ok`).
 * Loads the REAL live read-only data for a specific branch directly from that
 * branch's own Supabase database so Central Admin can inspect each branch's
 * actual classes, students, teachers, sessions, observations, and devices.
 */
export async function GET(req: Request): Promise<NextResponse> {
  if (!isCentralAdminUnlocked(req)) {
    return NextResponse.json(
      { ok: false, message: "Unlock Central Admin with your Admin PIN first." },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(req.url);
  const branchSlug = (searchParams.get("slug") ?? "").trim().toLowerCase();
  if (!branchSlug) {
    return NextResponse.json(
      { ok: false, message: "Missing branch slug." },
      { status: 400 },
    );
  }

  try {
    const branch = await resolveBranchServerConfig({ branchSlug });
    if (!branch.supabaseUrl) {
      return NextResponse.json(
        {
          ok: false,
          message: `Branch "${branchSlug}" has no Supabase Project URL configured yet.`,
        },
        { status: 404 },
      );
    }
    if (!branch.serviceRoleKey || detectAnonKeyMistake(branch.serviceRoleKey)) {
      return NextResponse.json(
        {
          ok: false,
          missingEnvVar: branch.serviceRoleEnvVar,
          message: `To view "${branch.name}" live data from Central Admin, add ${branch.serviceRoleEnvVar}=<sb_secret-from-${branch.host}> in your server env and redeploy/restart.`,
        },
        { status: 503 },
      );
    }

    const admin = createScopedAdminClient(branch.supabaseUrl, branch.serviceRoleKey);

    const [
      settingsRes,
      classesRes,
      studentsRes,
      rolesRes,
      profilesRes,
      classTeachersRes,
      sessionsRes,
      observationsRes,
      devicesRes,
      issuesRes,
      announcementsRes,
      activitiesRes,
    ] = await Promise.all([
      admin.from("school_settings").select("*").limit(1).maybeSingle(),
      admin.from("classes").select("*").order("name"),
      admin.from("students").select("*").order("code"),
      admin.from("user_roles").select("user_id,role"),
      admin.from("profiles").select("*").order("display_name"),
      admin.from("class_teachers").select("*"),
      admin.from("sessions").select("*").order("started_at", { ascending: false }).limit(200),
      admin.from("observations").select("*").order("created_at", { ascending: false }).limit(200),
      admin.from("devices").select("*").order("label"),
      admin.from("device_issues").select("*").order("created_at", { ascending: false }).limit(50),
      admin.from("announcements").select("*").order("created_at", { ascending: false }).limit(30),
      admin.from("activity_log").select("*").order("created_at", { ascending: false }).limit(30),
    ]);

    const teacherIds = new Set(
      (rolesRes.data ?? [])
        .filter((r) => String(r.role).trim().toLowerCase() === "teacher")
        .map((r) => r.user_id),
    );
    const teachers = (profilesRes.data ?? []).filter(
      (p) => teacherIds.size === 0 || teacherIds.has(p.id),
    );

    return NextResponse.json({
      ok: true,
      branch: { slug: branch.slug, name: branch.name, host: branch.host },
      schoolSettings: settingsRes.data ?? null,
      classes: classesRes.data ?? [],
      students: studentsRes.data ?? [],
      teachers,
      classTeachers: classTeachersRes.data ?? [],
      sessions: sessionsRes.data ?? [],
      observations: observationsRes.data ?? [],
      devices: devicesRes.data ?? [],
      deviceIssues: issuesRes.data ?? [],
      announcements: announcementsRes.data ?? [],
      activities: activitiesRes.data ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Could not load branch snapshot." },
      { status: 500 },
    );
  }
}
