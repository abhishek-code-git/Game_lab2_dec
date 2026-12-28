"use server";

import { getSupabaseAdmin, requireBranchAdmin, requireSupabaseUser } from "@/integrations/supabase/server";
import { verifyAdultPin } from "@/lib/pin";

// Server Actions (replace the old TanStack Start `createServerFn` functions).
// Each authenticated action receives the caller's Supabase access token as its first
// argument and verifies it server-side before doing anything. Import the client-side
// wrappers from "@/lib/teachers.functions" instead of calling these directly.

type Ctx = Awaited<ReturnType<typeof requireSupabaseUser>>;

async function requireOwner(ctx: Ctx, message: string): Promise<void> {
  // Check user_roles directly so both 'owner' and 'principal' work identically
  // regardless of has_role() SQL parameter names (_user_id/_role vs u/r).
  const { data: roleRows, error: roleError } = await ctx.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", ctx.userId);
  if (roleError !== null) {
    throw new Error(`${message} (${roleError.message})`);
  }
  const allowed = (roleRows ?? []).some((row) => {
    const r = String(row.role).trim().toLowerCase();
    return r === "owner" || r === "principal";
  });
  if (!allowed) {
    throw new Error(message);
  }
}

export async function inviteTeacherAction(
  accessToken: string | null,
  input: {
    email: string;
    displayName: string;
    password?: string;
    redirectOrigin?: string;
    branchSlug?: string;
  },
) {
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim();
  const password = input.password ?? "";
  const redirectOrigin =
    typeof input.redirectOrigin === "string" && /^https?:\/\//.test(input.redirectOrigin)
      ? input.redirectOrigin.replace(/\/+$/, "")
      : "";
  const branchQuery =
    input.branchSlug && input.branchSlug !== "default"
      ? `?branch=${encodeURIComponent(input.branchSlug)}`
      : "";
  const redirectTo = redirectOrigin ? `${redirectOrigin}/auth/set-password${branchQuery}` : undefined;
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) ||
    displayName.length === 0 ||
    displayName.length > 100
  ) {
    throw new Error("Enter a valid email address and display name.");
  }
  if (password.length > 0 && password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }
  const data = { email, displayName, password };

  const context = await requireSupabaseUser(accessToken, input.branchSlug);
  await requireOwner(context, "Only the school owner or principal can invite teachers.");

  const supabaseAdmin = requireBranchAdmin(context.branch);
  let createdUserId: string | null = null;
  let actionLink: string | undefined;
  let message = "";

  if (data.password.length >= 8) {
    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { display_name: data.displayName },
    });
    if (createError !== null || created.user === null) {
      throw new Error(createError?.message ?? "Could not create the teacher login.");
    }
    createdUserId = created.user.id;
    message = `Teacher account created for ${data.displayName} (${data.email}).`;
  } else {
    const inviteOpts: { redirectTo?: string; data: { display_name: string } } = {
      data: { display_name: data.displayName },
    };
    if (redirectTo) inviteOpts.redirectTo = redirectTo;

    const { data: invitation, error: inviteError } =
      await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, inviteOpts);

    if (inviteError === null && invitation.user !== null) {
      createdUserId = invitation.user.id;
      message = `Invitation sent to ${data.email}. You can also copy the one-time setup link below.`;
      const gen = await supabaseAdmin.auth.admin.generateLink(
        redirectTo
          ? { type: "recovery", email: data.email, options: { redirectTo } }
          : { type: "recovery", email: data.email },
      );
      if (!gen.error && gen.data?.properties?.action_link) {
        actionLink = gen.data.properties.action_link;
      }
    } else if (/already|exists|registered/i.test(inviteError?.message ?? "")) {
      const gen = await supabaseAdmin.auth.admin.generateLink(
        redirectTo
          ? { type: "recovery", email: data.email, options: { redirectTo } }
          : { type: "recovery", email: data.email },
      );
      if (gen.error || !gen.data?.properties?.action_link) {
        throw new Error(gen.error?.message ?? "Teacher already exists, but could not generate setup link.");
      }
      createdUserId = gen.data.user?.id ?? null;
      actionLink = gen.data.properties.action_link;
      message = `${data.email} already has an account — share this one-time password setup link:`;
    } else {
      throw new Error(
        inviteError?.message ?? "The invitation could not be sent. Check the email address and try again.",
      );
    }
  }

  if (createdUserId) {
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert({ id: createdUserId, display_name: data.displayName, is_active: true });
    if (profileError !== null) {
      throw new Error(`The teacher profile could not be prepared (${profileError.message}).`);
    }

    const { error: assignmentError } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: createdUserId, role: "teacher" }, { onConflict: "user_id,role" });
    if (assignmentError !== null) {
      throw new Error(`The teacher role could not be assigned (${assignmentError.message}).`);
    }
  }

  return { id: createdUserId, email: data.email, displayName: data.displayName, actionLink, message };
}

export async function resetTeacherAccessAction(
  accessToken: string | null,
  input: { teacherId: string; password?: string; redirectOrigin?: string; branchSlug?: string },
) {
  const teacherId = input.teacherId.trim();
  const password = input.password ?? "";
  const redirectOrigin =
    typeof input.redirectOrigin === "string" && /^https?:\/\//.test(input.redirectOrigin)
      ? input.redirectOrigin.replace(/\/+$/, "")
      : "";
  const branchQuery =
    input.branchSlug && input.branchSlug !== "default"
      ? `?branch=${encodeURIComponent(input.branchSlug)}`
      : "";
  const redirectTo = redirectOrigin ? `${redirectOrigin}/auth/set-password${branchQuery}` : undefined;
  if (!teacherId) {
    throw new Error("Teacher ID is required.");
  }
  if (password.length > 0 && password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }

  const context = await requireSupabaseUser(accessToken, input.branchSlug);
  await requireOwner(context, "Only the school owner or principal can reset teacher passwords.");

  const supabaseAdmin = requireBranchAdmin(context.branch);
  const { data: userLookup, error: lookupError } = await supabaseAdmin.auth.admin.getUserById(teacherId);
  if (lookupError || !userLookup.user?.email) {
    throw new Error(lookupError?.message ?? "Could not find this teacher's email account.");
  }
  const email = userLookup.user.email;

  if (password.length >= 8) {
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(teacherId, {
      password,
      email_confirm: true,
    });
    if (updateError) {
      throw new Error(`Could not update password (${updateError.message}).`);
    }
    return {
      email,
      message: `Password updated for ${email}. They can sign in right away.`,
    };
  }

  const gen = await supabaseAdmin.auth.admin.generateLink(
    redirectTo
      ? { type: "recovery", email, options: { redirectTo } }
      : { type: "recovery", email },
  );
  if (gen.error || !gen.data?.properties?.action_link) {
    throw new Error(gen.error?.message ?? "Could not generate password setup link.");
  }
  return {
    email,
    actionLink: gen.data.properties.action_link,
    message: `Share this one-time password setup link with ${email}:`,
  };
}

export async function toggleTeacherActiveAction(
  accessToken: string | null,
  input: { teacherId: string; isActive: boolean; branchSlug?: string },
) {
  if (!input.teacherId.trim()) {
    throw new Error("Teacher ID is required.");
  }
  const data = { teacherId: input.teacherId.trim(), isActive: Boolean(input.isActive) };

  const context = await requireSupabaseUser(accessToken, input.branchSlug);
  await requireOwner(context, "Only the school owner can update teacher accounts.");

  const supabaseAdmin = requireBranchAdmin(context.branch);
  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ is_active: data.isActive })
    .eq("id", data.teacherId);
  if (error !== null) {
    throw new Error(`Could not update teacher status (${error.message}).`);
  }
  await supabaseAdmin.from("activity_log").insert({
    actor: context.userId,
    action: data.isActive ? "teacher_reactivated" : "teacher_disabled",
    entity: "profiles",
    entity_id: data.teacherId,
  });
  return { teacherId: data.teacherId, isActive: data.isActive };
}

export async function verifyExitPinAction(
  accessToken: string | null,
  input: { pin: string; branchSlug?: string },
) {
  const data = { pin: input.pin.trim() };
  const context = await requireSupabaseUser(accessToken, input.branchSlug);

  const supabaseAdmin = requireBranchAdmin(context.branch);
  const { data: ownerRoles } = await supabaseAdmin
    .from("user_roles")
    .select("user_id")
    .in("role", ["owner", "principal"]);
  const allowedIds = Array.from(
    new Set([context.userId, ...(ownerRoles ?? []).map((row) => row.user_id)]),
  );
  const { data: credentials } = await supabaseAdmin
    .from("adult_pin_credentials")
    .select("profile_id,pin_hash")
    .in("profile_id", allowedIds);
  for (const cred of credentials ?? []) {
    if (await verifyAdultPin(data.pin, cred.pin_hash)) {
      return { valid: true };
    }
  }
  return { valid: false };
}

/**
 * Creates the demo owner/teacher accounts and sample data. This action is NOT authenticated
 * (the sign-in page calls it before anyone is signed in), so it is disabled unless
 * ENABLE_DEMO_SEED=true. Never enable it on a production deployment: the demo accounts use a
 * publicly documented password.
 */
export async function ensureDemoSeedAction() {
  if (process.env.ENABLE_DEMO_SEED !== "true") {
    return { seeded: false, message: "Demo seeding is disabled." };
  }
  const supabaseAdmin = getSupabaseAdmin();

  const { data: listed } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 50 });
  const existingUsers = listed?.users ?? [];

  async function ensureAccount(email: string, displayName: string, role: "owner" | "teacher") {
    let user = existingUsers.find((u) => u.email?.toLowerCase() === email);
    if (!user) {
      const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: process.env.DEMO_SEED_PASSWORD ?? "WonderLab#2026!",
        email_confirm: true,
        user_metadata: { display_name: displayName },
      });
      if (error !== null || created.user === null) {
        throw new Error(`Could not seed ${email}: ${error?.message ?? "unknown error"}`);
      }
      user = created.user;
    }
    await supabaseAdmin
      .from("profiles")
      .upsert({ id: user.id, display_name: displayName, is_active: true });
    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: user.id, role }, { onConflict: "user_id,role" });
    return user.id;
  }

  const ownerId = await ensureAccount("owner@wonderworld.demo", "Priya Sharma (Owner)", "owner");
  const teacher1Id = await ensureAccount("teacher@wonderworld.demo", "Asha Verma", "teacher");
  const teacher2Id = await ensureAccount("meera@wonderworld.demo", "Meera Nair", "teacher");

  const toddlerClass = "00000000-0000-4000-8000-000000000101";
  const nurseryClass = "00000000-0000-4000-8000-000000000102";
  const kgClass = "00000000-0000-4000-8000-000000000103";

  await supabaseAdmin.from("class_teachers").upsert(
    [
      { class_id: toddlerClass, user_id: teacher1Id, assigned_by: ownerId },
      { class_id: nurseryClass, user_id: teacher1Id, assigned_by: ownerId },
      { class_id: kgClass, user_id: teacher2Id, assigned_by: ownerId },
    ],
    { onConflict: "class_id,user_id" },
  );

  const { count } = await supabaseAdmin
    .from("sessions")
    .select("id", { count: "exact", head: true });
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  async function ensureV2DemoExtras() {
    const { count: annCount } = await supabaseAdmin
      .from("announcements")
      .select("id", { count: "exact", head: true });
    if ((annCount ?? 0) === 0) {
      await supabaseAdmin.from("announcements").insert([
        {
          author_id: ownerId,
          title: "Welcome to Term 2 Learning Lab",
          body: "Please keep every tablet session under 15 minutes and follow with the away-from-screen classroom activity.",
          audience: "all_teachers",
          pinned: true,
        },
        {
          author_id: ownerId,
          title: "Friday Tablet Charging Check",
          body: "Wipe all classroom tablets with a dry cloth and dock them before 2:00 PM on Friday.",
          audience: "all_teachers",
          pinned: false,
        },
        {
          author_id: ownerId,
          title: "New Hindi Varnamala Prompts Live",
          body: "Find the Letter now supports spoken Hindi varnamala prompts for KG-1 Blue.",
          audience: "all_teachers",
          pinned: false,
        },
      ]);
    }

    const { count: notifCount } = await supabaseAdmin
      .from("notifications")
      .select("id", { count: "exact", head: true });
    if ((notifCount ?? 0) === 0) {
      await supabaseAdmin.from("notifications").insert([
        {
          user_id: ownerId,
          type: "approval",
          title: "Games waiting for review",
          body: "2 draft or in-review activities are ready for your preview before publishing.",
          link: "Games",
        },
        {
          user_id: ownerId,
          type: "device",
          title: "Tablet needs attention",
          body: "Check open device faults in Devices before Monday's sessions.",
          link: "Devices",
        },
        {
          user_id: teacher1Id,
          type: "announcement",
          title: "New pinned announcement from Owner",
          body: "Welcome to Term 2 Learning Lab — keep sessions short and teacher-led.",
          link: "Home",
        },
      ]);
    }

    const { count: trainCount } = await supabaseAdmin
      .from("training_items")
      .select("id", { count: "exact", head: true });
    if ((trainCount ?? 0) === 0) {
      const nextWeek = new Date(now + 7 * dayMs).toISOString().slice(0, 10);
      const lastWeek = new Date(now - 3 * dayMs).toISOString().slice(0, 10);
      await supabaseAdmin.from("training_items").insert([
        {
          teacher_id: teacher1Id,
          topic: "Starting a teacher-led session & PIN exit",
          status: "completed",
          due_date: lastWeek,
          completed_at: new Date(now - 5 * dayMs).toISOString(),
        },
        {
          teacher_id: teacher1Id,
          topic: "Writing brief classroom observations",
          status: "pending",
          due_date: nextWeek,
        },
        {
          teacher_id: teacher2Id,
          topic: "Using Hindi voice prompts in KG-1",
          status: "pending",
          due_date: lastWeek,
        },
        {
          teacher_id: teacher2Id,
          topic: "Before & after class tablet care checklist",
          status: "completed",
          due_date: lastWeek,
          completed_at: new Date(now - 6 * dayMs).toISOString(),
        },
      ]);
    }

    const { count: stickerCount } = await supabaseAdmin
      .from("stickers")
      .select("id", { count: "exact", head: true });
    if ((stickerCount ?? 0) === 0) {
      await supabaseAdmin.from("stickers").insert([
        {
          student_id: "00000000-0000-4000-8000-000000002001",
          session_id: "00000000-0000-4000-8000-000000004001",
          sticker_key: "rainbow",
        },
        {
          student_id: "00000000-0000-4000-8000-000000002009",
          session_id: "00000000-0000-4000-8000-000000004003",
          sticker_key: "star",
        },
        {
          student_id: "00000000-0000-4000-8000-000000002010",
          session_id: "00000000-0000-4000-8000-000000004004",
          sticker_key: "sprout",
        },
        {
          student_id: "00000000-0000-4000-8000-000000002015",
          session_id: "00000000-0000-4000-8000-000000004005",
          sticker_key: "butterfly",
        },
      ]);
    }
  }

  if ((count ?? 0) > 0) {
    await ensureV2DemoExtras();
    return { seeded: false, message: "Demo data already present." };
  }
  const sampleSessions = [
    {
      id: "00000000-0000-4000-8000-000000004001",
      class_id: toddlerClass,
      teacher_id: teacher1Id,
      game_id: "00000000-0000-4000-8000-000000003001",
      language: "en",
      mode: "teacher_led",
      status: "ended",
      started_at: new Date(now - 18 * dayMs).toISOString(),
      ended_at: new Date(now - 18 * dayMs + 6 * 60 * 1000).toISOString(),
      completed: true,
      paused_total_ms: 0,
      studentId: "00000000-0000-4000-8000-000000002001",
      skill: "colour-recognition",
      note: "Enjoyed naming red and yellow objects aloud with the group.",
    },
    {
      id: "00000000-0000-4000-8000-000000004002",
      class_id: toddlerClass,
      teacher_id: teacher1Id,
      game_id: "00000000-0000-4000-8000-000000003002",
      language: "hi",
      mode: "teacher_led",
      status: "ended",
      started_at: new Date(now - 14 * dayMs).toISOString(),
      ended_at: new Date(now - 14 * dayMs + 5 * 60 * 1000).toISOString(),
      completed: true,
      paused_total_ms: 0,
      studentId: "00000000-0000-4000-8000-000000002002",
      skill: "animal-sounds",
      note: "Smiled and imitated cow and sheep sounds in Hindi.",
    },
    {
      id: "00000000-0000-4000-8000-000000004003",
      class_id: nurseryClass,
      teacher_id: teacher1Id,
      game_id: "00000000-0000-4000-8000-000000003003",
      language: "en",
      mode: "pairs",
      status: "ended",
      started_at: new Date(now - 10 * dayMs).toISOString(),
      ended_at: new Date(now - 10 * dayMs + 7 * 60 * 1000).toISOString(),
      completed: true,
      paused_total_ms: 15000,
      studentId: "00000000-0000-4000-8000-000000002009",
      skill: "shape-recognition",
      note: "Worked kindly in pairs taking turns to tap triangles and circles.",
    },
    {
      id: "00000000-0000-4000-8000-000000004004",
      class_id: nurseryClass,
      teacher_id: teacher1Id,
      game_id: "00000000-0000-4000-8000-000000003004",
      language: "en",
      mode: "teacher_led",
      status: "ended",
      started_at: new Date(now - 5 * dayMs).toISOString(),
      ended_at: new Date(now - 5 * dayMs + 6 * 60 * 1000).toISOString(),
      completed: true,
      paused_total_ms: 0,
      studentId: "00000000-0000-4000-8000-000000002010",
      skill: "one-to-one-counting",
      note: "Counted wooden blocks at the table right after counting apples on screen.",
    },
    {
      id: "00000000-0000-4000-8000-000000004005",
      class_id: kgClass,
      teacher_id: teacher2Id,
      game_id: "00000000-0000-4000-8000-000000003005",
      language: "hi",
      mode: "solo",
      status: "ended",
      started_at: new Date(now - 3 * dayMs).toISOString(),
      ended_at: new Date(now - 3 * dayMs + 8 * 60 * 1000).toISOString(),
      completed: true,
      paused_total_ms: 0,
      studentId: "00000000-0000-4000-8000-000000002015",
      skill: "varnamala-sounds",
      note: "Recognised Hindi varnamala sounds confidently after one replay.",
    },
    {
      id: "00000000-0000-4000-8000-000000004006",
      class_id: kgClass,
      teacher_id: teacher2Id,
      game_id: "00000000-0000-4000-8000-000000003006",
      language: "en",
      mode: "pairs",
      status: "ended",
      started_at: new Date(now - 2 * dayMs).toISOString(),
      ended_at: new Date(now - 2 * dayMs + 7 * 60 * 1000).toISOString(),
      completed: true,
      paused_total_ms: 0,
      studentId: "00000000-0000-4000-8000-000000002016",
      skill: "visual-memory",
      note: "Remembered butterfly and turtle pairs quickly.",
    },
    {
      id: "00000000-0000-4000-8000-000000004007",
      class_id: nurseryClass,
      teacher_id: teacher1Id,
      game_id: "00000000-0000-4000-8000-000000003004",
      language: "hi",
      mode: "teacher_led",
      status: "ended",
      started_at: new Date(now - 1 * dayMs).toISOString(),
      ended_at: new Date(now - 1 * dayMs + 5 * 60 * 1000).toISOString(),
      completed: true,
      paused_total_ms: 0,
      studentId: "00000000-0000-4000-8000-000000002011",
      skill: "one-to-one-counting",
      note: "Great group rhythm counting from one to five in Hindi.",
    },
  ];

  await supabaseAdmin.from("sessions").upsert(
    sampleSessions.map(({ studentId: _s, skill: _k, note: _n, ...session }) => session),
    { onConflict: "id" },
  );
  await supabaseAdmin.from("session_students").upsert(
    sampleSessions.map((s) => ({ session_id: s.id, student_id: s.studentId })),
    { onConflict: "session_id,student_id" },
  );
  await supabaseAdmin.from("responses").insert(
    sampleSessions.flatMap((s) => [
      {
        session_id: s.id,
        student_id: s.studentId,
        task_index: 0,
        attempts: 1,
        correct: true,
        time_ms: 5200,
        skill_tag: s.skill,
      },
      {
        session_id: s.id,
        student_id: s.studentId,
        task_index: 1,
        attempts: 2,
        correct: true,
        time_ms: 7400,
        skill_tag: s.skill,
      },
      {
        session_id: s.id,
        student_id: s.studentId,
        task_index: 2,
        attempts: 1,
        correct: true,
        time_ms: 4800,
        skill_tag: s.skill,
      },
    ]),
  );
  await supabaseAdmin.from("observations").insert(
    sampleSessions.map((s) => ({
      session_id: s.id,
      student_id: s.studentId,
      teacher_id: s.teacher_id,
      note: s.note,
    })),
  );
  await supabaseAdmin.from("activity_log").insert([
    { actor: ownerId, action: "demo_teachers_ready", entity: "profiles", entity_id: teacher1Id },
    { actor: teacher1Id, action: "session_completed", entity: "sessions", entity_id: sampleSessions[6]?.id ?? null },
  ]);

  await ensureV2DemoExtras();
  return { seeded: true, message: "Demo accounts and 3 weeks of sample sessions created." };
}
