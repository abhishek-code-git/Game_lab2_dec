"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { useNavigate } from "@/hooks/use-navigate";
import {
  LogOut,
  MonitorPlay,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Sun,
  Wifi,
  WifiOff,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAppOrigin } from "@/lib/app-url";
import { getActiveBranchConfig, supabase } from "@/integrations/supabase/client";
import { getMasterDb, hasDedicatedMasterDb } from "@/lib/dual-db";
import { resolveExpandedConfig } from "@/lib/expanded-games";
import { mergeCatalogGames } from "@/lib/game-library";
import { setVoiceSettings } from "@/lib/sound";
import { navLabel, uiCopy } from "@/lib/i18n";
import type { Language } from "@/lib/i18n";
import {
  createPlaySessionSnapshot,
  queuePlaySessionWrite,
  readOfflinePlayCatalog,
  saveActivePlaySession,
  saveOfflinePlayCatalog,
  syncPendingPlayWrites,
  upsertSessionRecord,
} from "@/lib/play-session";
import type { PlayMode } from "@/lib/play-session";
import { inviteTeacher, resetTeacherAccess, toggleTeacherActive } from "@/lib/teachers.functions";
import { OwnerViews } from "@/components/wonder/owner-views";
import { TeacherViews } from "@/components/wonder/teacher-views";
import {
  GlobalSearchDialog,
  MobileBottomNav,
  NotificationsBell,
  QuickIssueModal,
  navIcon,
} from "@/components/wonder/portal-chrome";
import {
  OwlMark,
  type ActivityRow,
  type AnnouncementReadRow,
  type AnnouncementRow,
  type AssignmentRow,
  type ClassRow,
  type ClassTeacherRow,
  type DeviceRow,
  type GameRow,
  type IssueRow,
  type NotificationRow,
  type ObservationRow,
  type ProfileRow,
  type Role,
  type RoutineCheckRow,
  type SessionRow,
  type SessionStudentRow,
  type StickerRow,
  type StudentGroupRow,
  type StudentRow,
  type TrainingItemRow,
} from "@/components/wonder/shared";

export function PortalPage({ mode }: { mode: Role }): ReactElement {
  const navigate = useNavigate();
  const createTeacherFn = inviteTeacher;
  const toggleTeacherFn = toggleTeacherActive;

  const [language, setLanguage] = useState<Language>("en");
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickIssueOpen, setQuickIssueOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isAdminPreview, setIsAdminPreview] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [school, setSchool] = useState("The Centennial School");
  const [schoolId, setSchoolId] = useState("");
  const [academicYear, setAcademicYear] = useState("2026–2027");
  const [retention, setRetention] = useState(24);
  const [breakReminderMin, setBreakReminderMin] = useState(10);
  const [maxSessionMin, setMaxSessionMin] = useState(15);
  const [section, setSection] = useState(mode === "owner" ? "Dashboard" : "Home");
  const [classes, setClasses] = useState<Array<ClassRow>>([]);
  const [students, setStudents] = useState<Array<StudentRow>>([]);
  const [games, setGames] = useState<Array<GameRow>>([]);
  const [devices, setDevices] = useState<Array<DeviceRow>>([]);
  const [deviceIssues, setDeviceIssues] = useState<Array<IssueRow>>([]);
  const [routineChecks, setRoutineChecks] = useState<Array<RoutineCheckRow>>([]);
  const [assignments, setAssignments] = useState<Array<AssignmentRow>>([]);
  const [sessions, setSessions] = useState<Array<SessionRow>>([]);
  const [sessionStudents, setSessionStudents] = useState<Array<SessionStudentRow>>([]);
  const [observations, setObservations] = useState<Array<ObservationRow>>([]);
  const [teachers, setTeachers] = useState<Array<ProfileRow>>([]);
  const [classTeachers, setClassTeachers] = useState<Array<ClassTeacherRow>>([]);
  const [activities, setActivities] = useState<Array<ActivityRow>>([]);
  const [announcements, setAnnouncements] = useState<Array<AnnouncementRow>>([]);
  const [announcementReads, setAnnouncementReads] = useState<Array<AnnouncementReadRow>>([]);
  const [notifications, setNotifications] = useState<Array<NotificationRow>>([]);
  const [trainingItems, setTrainingItems] = useState<Array<TrainingItemRow>>([]);
  const [stickers, setStickers] = useState<Array<StickerRow>>([]);
  const [studentGroups, setStudentGroups] = useState<Array<StudentGroupRow>>([]);
  const [portfolioCount, setPortfolioCount] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const t = uiCopy[language];
  const navItems = mode === "owner" ? t.navOwner : t.navTeacher;

  const refresh = useCallback(async () => {
    setError("");
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const requestedSchool = params?.get("school")?.trim() || "";
    const requestedBranch = params?.get("branch")?.trim().toLowerCase() || "";
    const adminPreviewRequested = params?.get("adminPreview") === "1";

    async function loadAdminBranchPreview() {
      setIsAdminPreview(true);
      setAccessDenied(false);
      setUserName("Central Admin View");
      if (requestedSchool) setSchool(requestedSchool);
      try {
        const gameRes = hasDedicatedMasterDb()
          ? await getMasterDb().from("master_games").select("*").eq("status", "published").order("age_min")
          : await supabase.from("games").select("*").order("age_min");
        setGames((gameRes.data ?? []) as Array<GameRow>);
      } catch {
        setGames([]);
      }
      if (requestedBranch) {
        try {
          const snapRes = await fetch(
            `/api/admin/branch-snapshot?slug=${encodeURIComponent(requestedBranch)}`,
            { cache: "no-store" },
          );
          const snap = (await snapRes.json()) as {
            ok?: boolean;
            message?: string;
            schoolSettings?: { school_name?: string; academic_year?: string } | null;
            classes?: Array<ClassRow>;
            students?: Array<StudentRow>;
            teachers?: Array<ProfileRow>;
            classTeachers?: Array<ClassTeacherRow>;
            sessions?: Array<SessionRow>;
            observations?: Array<ObservationRow>;
            devices?: Array<DeviceRow>;
            deviceIssues?: Array<IssueRow>;
            announcements?: Array<AnnouncementRow>;
            activities?: Array<ActivityRow>;
          };
          if (snapRes.ok && snap.ok) {
            setClasses(snap.classes ?? []);
            setStudents(snap.students ?? []);
            setTeachers(snap.teachers ?? []);
            setClassTeachers(snap.classTeachers ?? []);
            setSessions(snap.sessions ?? []);
            setObservations(snap.observations ?? []);
            setDevices(snap.devices ?? []);
            setDeviceIssues(snap.deviceIssues ?? []);
            setAnnouncements(snap.announcements ?? []);
            setActivities(snap.activities ?? []);
            if (snap.schoolSettings?.school_name && !requestedSchool) {
              setSchool(snap.schoolSettings.school_name);
            }
            if (snap.schoolSettings?.academic_year) {
              setAcademicYear(snap.schoolSettings.academic_year);
            }
          } else {
            setError(snap.message ?? "Could not load this branch's live data.");
          }
        } catch {
          setError("Could not reach /api/admin/branch-snapshot for this branch.");
        }
      }
      setLoading(false);
    }

    let user = navigator.onLine ? (await supabase.auth.getUser()).data.user : null;
    user ??= (await supabase.auth.getSession()).data.session?.user ?? null;

    if (user === null && adminPreviewRequested) {
      await loadAdminBranchPreview();
      return;
    }

    if (user === null) {
      await navigate({ to: "/" });
      return;
    }
    if (navigator.onLine) {
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const hasAccess =
        roleRows?.some((row) => {
          const r = String(row.role).trim().toLowerCase();
          if (mode === "owner") return r === "owner" || r === "principal";
          return r === mode;
        }) === true;
      if (!hasAccess) {
        if (adminPreviewRequested) {
          await loadAdminBranchPreview();
          return;
        }
        setAccessDenied(true);
        setLoading(false);
        return;
      }
      setIsAdminPreview(false);
      setAccessDenied(false);
    }
    setUserId(user.id);
    const { data: myProfile } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle();
    setUserName(myProfile?.display_name ?? (mode === "owner" ? "Principal" : "Teacher"));

    if (navigator.onLine) {
      await syncPendingPlayWrites().catch(() => {});
    }

    const [
      classRes,
      studentRes,
      gameRes,
      deviceRes,
      schoolRes,
      sessionRes,
      issueRes,
      assignmentRes,
      ssRes,
      obsRes,
      annRes,
      annReadRes,
      notifRes,
      trainRes,
      stickerRes,
      groupRes,
    ] = await Promise.all([
      supabase.from("classes").select("*").order("name"),
      supabase.from("students").select("*").order("code"),
      hasDedicatedMasterDb()
        ? getMasterDb().from("master_games").select("*").eq("status", "published").order("age_min")
        : supabase.from("games").select("*").order("age_min"),
      supabase.from("devices").select("*").order("label"),
      supabase.from("school_settings").select("*").limit(1).maybeSingle(),
      supabase.from("sessions").select("*").order("started_at", { ascending: false }).limit(200),
      supabase.from("device_issues").select("*").order("created_at", { ascending: false }),
      supabase.from("assignments").select("*").order("week_start", { ascending: false }),
      supabase.from("session_students").select("*"),
      supabase.from("observations").select("*").order("created_at", { ascending: false }).limit(200),
      supabase
        .from("announcements")
        .select("*")
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase.from("announcement_reads").select("*"),
      supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30),
      supabase.from("training_items").select("*").order("due_date", { ascending: true }),
      supabase.from("stickers").select("*").order("earned_at", { ascending: false }).limit(300),
      supabase.from("student_groups").select("*").order("created_at", { ascending: false }),
    ]);

    setClasses(classRes.data ?? []);
    setStudents(studentRes.data ?? []);
    setGames((gameRes.data ?? []) as Array<GameRow>);
    setDevices(deviceRes.data ?? []);
    setSessions(sessionRes.data ?? []);
    setDeviceIssues(issueRes.data ?? []);
    setAssignments(assignmentRes.data ?? []);
    setSessionStudents(ssRes.data ?? []);
    setObservations(obsRes.data ?? []);
    setAnnouncements(annRes.data ?? []);
    setAnnouncementReads(annReadRes.data ?? []);
    setNotifications(notifRes.data ?? []);
    setTrainingItems(trainRes.data ?? []);
    setStickers(stickerRes.data ?? []);
    setStudentGroups(groupRes.data ?? []);

    if (navigator.onLine) {
      const { count } = await supabase
        .from("child_portfolios")
        .select("id", { count: "exact", head: true });
      if (typeof count === "number") setPortfolioCount(count);
    }

    if (schoolRes.data) {
      const requestedSchool =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("school")?.trim()
          : "";
      const normalizedSchool = requestedSchool
        ? requestedSchool
        : /wonder\s*world/i.test(schoolRes.data.school_name)
          ? "The Centennial School"
          : schoolRes.data.school_name || "The Centennial School";
      setSchool(normalizedSchool);
      setSchoolId(schoolRes.data.id);
      setAcademicYear(schoolRes.data.academic_year);
      setRetention(schoolRes.data.data_retention_months);
      setBreakReminderMin(schoolRes.data.break_reminder_minutes);
      setMaxSessionMin(schoolRes.data.max_session_minutes);
    }

    if (navigator.onLine && classRes.error === null && gameRes.error === null) {
      saveOfflinePlayCatalog(
        user.id,
        classRes.data ?? [],
        (gameRes.data ?? []) as Array<GameRow>,
      );
      void syncPendingPlayWrites();
    } else {
      const cached = readOfflinePlayCatalog(user.id);
      if ((classRes.data ?? []).length === 0) {
        setClasses(cached.classes.map((c) => ({ ...c, section: null })));
      }
    }

    if (mode === "owner") {
      const [teacherRolesRes, ctRes, routineRes, actRes] = await Promise.all([
        supabase.from("user_roles").select("user_id").eq("role", "teacher"),
        supabase.from("class_teachers").select("*"),
        supabase.from("device_routine_checks").select("*"),
        supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(30),
      ]);
      const teacherIds = (teacherRolesRes.data ?? []).map((r) => r.user_id);
      if (teacherIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("*")
          .in("id", teacherIds)
          .order("display_name");
        setTeachers(profiles ?? []);
      } else {
        setTeachers([]);
      }
      setClassTeachers(ctRes.data ?? []);
      setRoutineChecks(routineRes.data ?? []);
      setActivities(actRes.data ?? []);
    }
    setLoading(false);
  }, [mode, navigate]);

  useEffect(() => {
    const updateOnline = () => {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) {
        void syncPendingPlayWrites().then(() => refresh());
      }
    };
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        void refresh();
      }
    };
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    void refresh();

    let realtimeTimer: number | null = null;
    const scheduleRefresh = () => {
      if (realtimeTimer !== null) window.clearTimeout(realtimeTimer);
      realtimeTimer = window.setTimeout(() => {
        realtimeTimer = null;
        if (navigator.onLine) void refresh();
      }, 600);
    };

    const channel =
      !isAdminPreview && typeof window !== "undefined"
        ? supabase
            .channel(`cgl-live-${mode}`)
            .on(
              "postgres_changes",
              { event: "*", schema: "public", table: "sessions" },
              scheduleRefresh,
            )
            .on(
              "postgres_changes",
              { event: "*", schema: "public", table: "observations" },
              scheduleRefresh,
            )
            .on(
              "postgres_changes",
              { event: "*", schema: "public", table: "session_students" },
              scheduleRefresh,
            )
            .on(
              "postgres_changes",
              { event: "*", schema: "public", table: "stickers" },
              scheduleRefresh,
            )
            .subscribe()
        : null;

    return () => {
      if (realtimeTimer !== null) window.clearTimeout(realtimeTimer);
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [refresh, mode, isAdminPreview]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("wonder-world-theme");
    const isDark = savedTheme === "dark";
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let timeoutId = window.setTimeout(() => {
      void supabase.auth.signOut().then(() => navigate({ to: "/" }));
    }, 30 * 60 * 1000);
    const reset = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        void supabase.auth.signOut().then(() => navigate({ to: "/" }));
      }, 30 * 60 * 1000);
    };
    const events = ["pointerdown", "keydown", "scroll"];
    for (const ev of events) window.addEventListener(ev, reset, { passive: true });
    return () => {
      window.clearTimeout(timeoutId);
      for (const ev of events) window.removeEventListener(ev, reset);
    };
  }, [navigate]);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("wonder-world-theme", next ? "dark" : "light");
  }

  async function signOut() {
    const activeBranch = getActiveBranchConfig();
    await supabase.auth.signOut();
    await navigate({
      to: activeBranch?.slug ? `/?branch=${encodeURIComponent(activeBranch.slug)}` : "/",
      replace: true,
    });
  }

  function branchStudentPrefix(): string {
    const active = getActiveBranchConfig();
    const rawSource = (active?.slug || active?.name || school || "TCS").trim();
    const tokens = rawSource
      .replace(/[^a-zA-Z0-9\s-]/g, " ")
      .split(/[\s-]+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 0);
    const generic = new Set(["the", "centennial", "school", "kids", "kindergarten", "preschool", "campus", "branch"]);
    const meaningful = tokens.filter((w) => !generic.has(w.toLowerCase()));
    const picked = meaningful.length > 0 ? meaningful : tokens;
    if (picked.length === 0) return "TCS";
    if (picked.length === 1) {
      return (picked[0] ?? "TCS").slice(0, 3).toUpperCase().padEnd(2, "X");
    }
    return picked
      .slice(0, 3)
      .map((w) => w[0] ?? "")
      .join("")
      .toUpperCase();
  }

  function nextStudentCode(offset = 0): string {
    const prefix = branchStudentPrefix();
    const re = new RegExp(`^${prefix}-(\\d+)$`, "i");
    const maxNum = students.reduce((max, s) => {
      const m = re.exec(s.code.trim());
      if (!m?.[1]) return max;
      const num = Number(m[1]);
      return Number.isFinite(num) ? Math.max(max, num) : max;
    }, 100);
    return `${prefix}-${maxNum + 1 + offset}`;
  }

  async function handleCompleteSession(sessionId: string) {
    const endedAt = new Date().toISOString();
    let { error: err } = await supabase
      .from("sessions")
      .update({ completed: true, ended_at: endedAt, status: "ended" })
      .eq("id", sessionId);
    if (err && /status|column|could not find/i.test(err.message ?? "")) {
      const retry = await supabase
        .from("sessions")
        .update({ completed: true, ended_at: endedAt })
        .eq("id", sessionId);
      err = retry.error;
    }
    if (err) setError(err.message);
    else {
      setNotice("Session marked as completed.");
      await refresh();
    }
  }

  async function handleAddClass(
    name: string,
    ageGroup: "2-3" | "3-4" | "4-6",
    sec: string,
    curriculumLevel: "Preschool-I" | "Preschool-II" = ageGroup === "4-6" ? "Preschool-II" : "Preschool-I",
  ) {
    const primaryRes = await supabase.from("classes").insert({
      name: name.trim(),
      age_group: ageGroup,
      section: sec.trim() || null,
      curriculum_level: curriculumLevel,
      academic_year: academicYear,
    });
    if (primaryRes.error) {
      // Fallback if migration 0008 hasn't run on remote Postgres yet
      const legacyRes = await supabase.from("classes").insert({
        name: name.trim(),
        age_group: ageGroup,
        section: sec.trim() || null,
      });
      if (legacyRes.error) {
        setError(legacyRes.error.message);
        return;
      }
    }
    setNotice(`Class "${name.trim()}" (${curriculumLevel}) created.`);
    await refresh();
  }

  async function handleAddStudent(name: string, cid: string) {
    const code = nextStudentCode();
    const { error: err } = await supabase.from("students").insert({
      code,
      display_name: name.trim(),
      class_id: cid,
      active: true,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setNotice(`Added ${name.trim()} (${code}).`);
    await refresh();
  }

  async function handleBulkImport(lines: string, cid: string) {
    const names = lines
      .split(/\r?\n/)
      .map((line) => line.split(",")[0]?.trim() ?? "")
      .filter((name) => name.length > 0);
    if (names.length === 0) return;
    const rows = names.map((display_name, index) => ({
      code: nextStudentCode(index),
      display_name,
      class_id: cid,
      active: true,
    }));
    const { error: err } = await supabase.from("students").insert(rows);
    if (err) {
      setError(err.message);
      return;
    }
    setNotice(`Imported ${rows.length} children.`);
    await refresh();
  }

  async function handleToggleStudentActive(student: StudentRow) {
    const { error: err } = await supabase
      .from("students")
      .update({ active: !student.active })
      .eq("id", student.id);
    if (err) setError(err.message);
    else await refresh();
  }

  async function handleCreateTeacher(
    name: string,
    email: string,
    password: string,
  ): Promise<{ ok: boolean; message: string; actionLink?: string }> {
    try {
      const redirectOrigin = getAppOrigin();
      const res = await createTeacherFn({
        data: {
          displayName: name,
          email,
          ...(password.trim().length > 0 ? { password } : {}),
          ...(redirectOrigin ? { redirectOrigin } : {}),
        },
      });
      const msg = res.message || `Teacher invitation created for ${name} (${email}).`;
      setNotice(msg);
      await refresh();
      return res.actionLink
        ? { ok: true, message: msg, actionLink: res.actionLink }
        : { ok: true, message: msg };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not create teacher.";
      setError(msg);
      return { ok: false, message: msg };
    }
  }

  async function handleToggleTeacherActive(teacher: ProfileRow) {
    try {
      await toggleTeacherFn({ data: { teacherId: teacher.id, isActive: !teacher.is_active } });
      setNotice(`${teacher.display_name} is now ${!teacher.is_active ? "active" : "disabled"}.`);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update teacher.");
    }
  }

  async function handleAssignTeacher(teacherId: string, cid: string) {
    const { error: err } = await supabase
      .from("class_teachers")
      .upsert({ class_id: cid, user_id: teacherId }, { onConflict: "class_id,user_id" });
    if (err) setError(err.message);
    else {
      setNotice("Class assigned.");
      await refresh();
    }
  }

  async function handleUnassignTeacher(teacherId: string, cid: string) {
    const { error: err } = await supabase
      .from("class_teachers")
      .delete()
      .eq("class_id", cid)
      .eq("user_id", teacherId);
    if (err) setError(err.message);
    else await refresh();
  }

  async function handleResetTeacherAccess(
    teacher: ProfileRow,
    password?: string,
  ): Promise<{ ok: boolean; message: string; actionLink?: string }> {
    try {
      const redirectOrigin = getAppOrigin();
      const res = await resetTeacherAccess({
        data: {
          teacherId: teacher.id,
          ...(password && password.length > 0 ? { password } : {}),
          ...(redirectOrigin ? { redirectOrigin } : {}),
        },
      });
      setNotice(res.message);
      return res.actionLink
        ? { ok: true, message: res.message, actionLink: res.actionLink }
        : { ok: true, message: res.message };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not reset teacher access.";
      setError(msg);
      return { ok: false, message: msg };
    }
  }

  async function handleTogglePublish(game: GameRow) {
    const nextStatus = game.status === "published" ? "draft" : "published";
    const { error: err } = await supabase
      .from("games")
      .update({
        status: nextStatus,
        approved_by: nextStatus === "published" ? userId : null,
        approved_at: nextStatus === "published" ? new Date().toISOString() : null,
      })
      .eq("id", game.id);
    if (err) setError(err.message);
    else {
      setNotice(`${game.title_en} is now ${nextStatus}.`);
      await refresh();
    }
  }

  async function handlePreviewGame(game: GameRow) {
    const cls = classes[0];
    const snapshot = createPlaySessionSnapshot({
      id: crypto.randomUUID(),
      classId: cls?.id ?? "preview-class",
      gameId: game.id,
      gameSlug: game.slug,
      gameConfig: JSON.parse(JSON.stringify(resolveExpandedConfig(game.config) ?? game.config)),
      ageGroup: game.age_min <= 3 ? "2-3" : "4-6",
      language,
      mode: "teacher_led",
      teacherId: userId,
      startedAt: new Date().toISOString(),
    });
    saveActivePlaySession(snapshot);
    sessionStorage.setItem("wonder-world-preview", "1");
    sessionStorage.setItem("wonder-world-preview-return", mode);
    await navigate({ to: "/play" });
  }

  async function handleAddAssignment(gameId: string, cid: string, weekStart: string) {
    let { error: err } = await supabase.from("assignments").upsert(
      { game_id: gameId, class_id: cid, week_start: weekStart, assigned_by: userId },
      { onConflict: "game_id,class_id,week_start" },
    );
    if (err && /assigned_by/i.test(err.message)) {
      const retry = await supabase.from("assignments").upsert(
        { game_id: gameId, class_id: cid, week_start: weekStart },
        { onConflict: "game_id,class_id,week_start" },
      );
      err = retry.error;
    }
    if (err) setError(err.message);
    else {
      // Notify every teacher assigned to this class (best-effort; never blocks assignment).
      const game = games.find((g) => g.id === gameId);
      const cls = classes.find((c) => c.id === cid);
      const recipientIds = classTeachers
        .filter((ct) => ct.class_id === cid)
        .map((ct) => ct.user_id);
      if (recipientIds.length > 0) {
        try {
          await supabase.from("notifications").insert(
            recipientIds.map((uid) => ({
              user_id: uid,
              type: "assignment",
              title: `New activity assigned for ${cls?.name ?? "your class"}`,
              body: `${game?.title_en ?? "Activity"} (week of ${weekStart}).`,
            })),
          );
        } catch {
          // Non-blocking if notifications table is missing on this branch DB.
        }
      }
      setNotice(
        recipientIds.length > 0
          ? `Weekly assignment saved & sent to ${recipientIds.length} teacher(s).`
          : "Weekly assignment saved.",
      );
      await refresh();
    }
  }

  async function handleDeleteAssignment(id: string) {
    const { error: err } = await supabase.from("assignments").delete().eq("id", id);
    if (err) setError(err.message);
    else await refresh();
  }

  async function handleAddDevice(label: string, deviceType: string) {
    const { error: err } = await supabase.from("devices").insert({
      label: label.trim(),
      device_type: deviceType,
      status: "available",
      last_checked: new Date().toISOString().slice(0, 10),
    });
    if (err) setError(err.message);
    else {
      setNotice(`Device "${label.trim()}" added.`);
      await refresh();
    }
  }

  async function handleUpdateDeviceStatus(
    device: DeviceRow,
    status: "available" | "in_use" | "needs_attention",
  ) {
    const { error: err } = await supabase
      .from("devices")
      .update({ status, last_checked: new Date().toISOString().slice(0, 10) })
      .eq("id", device.id);
    if (err) setError(err.message);
    else await refresh();
  }

  async function handleResolveIssue(issue: IssueRow) {
    const { error: err } = await supabase
      .from("device_issues")
      .update({ status: "resolved", updated_at: new Date().toISOString() })
      .eq("id", issue.id);
    if (err) setError(err.message);
    else await refresh();
  }

  async function handleToggleRoutineCheck(period: string, itemKey: string, completed: boolean) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const { error: err } = await supabase.from("device_routine_checks").upsert(
      {
        routine_period: period,
        item_key: itemKey,
        completed_on: todayStr,
        completed,
        completed_by: userId,
      },
      { onConflict: "routine_period,item_key,completed_on" },
    );
    if (err) setError(err.message);
    else await refresh();
  }

  async function handleSaveSettings(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!schoolId) return;
    const { error: err } = await supabase
      .from("school_settings")
      .update({
        school_name: school.trim(),
        academic_year: academicYear.trim(),
        data_retention_months: retention,
        break_reminder_minutes: breakReminderMin,
        max_session_minutes: maxSessionMin,
      })
      .eq("id", schoolId);
    if (err) setError(err.message);
    else setNotice("School settings saved.");
  }

  async function handleDeleteOldSessions() {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - retention);
    const { error: err } = await supabase
      .from("sessions")
      .delete()
      .lt("started_at", cutoff.toISOString());
    if (err) setError(err.message);
    else {
      setNotice(`Removed sessions older than ${retention} months.`);
      await refresh();
    }
  }

  function handleDownloadCsv() {
    const header = ["Session ID", "Class", "Activity", "Language", "Mode", "Started", "Completed"];
    const rows = sessions.map((s) => [
      s.id,
      classes.find((c) => c.id === s.class_id)?.name ?? s.class_id,
      games.find((g) => g.id === s.game_id)?.title_en ?? s.game_id,
      s.language,
      s.mode,
      s.started_at,
      s.completed ? "Yes" : "No",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "centennial-school-reports.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadJsonBackup() {
    const payload = {
      exported_at: new Date().toISOString(),
      school: { school, academicYear, retention, breakReminderMin, maxSessionMin },
      classes,
      students,
      games,
      sessions,
      observations,
      devices,
      announcements,
      trainingItems,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "centennial-school-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCreateAnnouncement(
    title: string,
    body: string,
    pinned: boolean,
    targetTeacherId?: string,
  ) {
    const targetTeacher = targetTeacherId
      ? teachers.find((tc) => tc.id === targetTeacherId)
      : undefined;
    const storedTitle = targetTeacher ? `[To: ${targetTeacher.display_name}] ${title}` : title;

    let { error: err } = await supabase
      .from("announcements")
      .insert({ author_id: userId, title: storedTitle, body, pinned });
    // Support branch schemas that use `created_by` instead of `author_id`.
    if (err && /author_id/i.test(err.message)) {
      const retry = await supabase
        .from("announcements")
        .insert({ title: storedTitle, body, pinned } as unknown as {
          author_id: string;
          title: string;
          body: string;
          pinned: boolean;
        });
      err = retry.error;
    }
    if (err) {
      setError(err.message);
      return;
    }

    // Send real notification to the targeted teacher (or all active teachers).
    const recipients = targetTeacher
      ? [targetTeacher.id]
      : teachers.filter((tc) => tc.is_active).map((tc) => tc.id);
    if (recipients.length > 0) {
      try {
        await supabase.from("notifications").insert(
          recipients.map((uid) => ({
            user_id: uid,
            type: targetTeacher ? "message" : "announcement",
            title: storedTitle,
            body,
          })),
        );
      } catch {
        // Non-blocking if notifications table is missing on this branch DB.
      }
    }

    setNotice(
      targetTeacher
        ? `Message sent to ${targetTeacher.display_name}.`
        : `Announcement posted to ${recipients.length || "all"} teacher(s).`,
    );
    await refresh();
  }

  async function handleToggleAnnouncementPin(id: string, pinned: boolean) {
    await supabase.from("announcements").update({ pinned }).eq("id", id);
    await refresh();
  }

  async function handleDeleteAnnouncement(id: string) {
    await supabase.from("announcements").delete().eq("id", id);
    await refresh();
  }

  async function handleMarkAnnouncementRead(announcementId: string) {
    await supabase
      .from("announcement_reads")
      .upsert({ announcement_id: announcementId, user_id: userId }, { onConflict: "announcement_id,user_id" });
    await refresh();
  }

  async function handleMarkNotificationRead(id: string) {
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
    await refresh();
  }

  async function handleMarkAllNotificationsRead() {
    await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .is("read_at", null);
    await refresh();
  }

  async function handleAddTrainingItem(teacherId: string, topic: string, dueDate: string) {
    const { error: err } = await supabase
      .from("training_items")
      .insert({ teacher_id: teacherId, topic, due_date: dueDate || null });
    if (err) setError(err.message);
    else {
      setNotice("Training item assigned.");
      await refresh();
    }
  }

  async function handleToggleTrainingItem(id: string, completed: boolean) {
    await supabase
      .from("training_items")
      .update({
        status: completed ? "completed" : "pending",
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq("id", id);
    await refresh();
  }

  async function handleDeleteTrainingItem(id: string) {
    await supabase.from("training_items").delete().eq("id", id);
    await refresh();
  }

  async function handlePromoteClass(fromClassId: string, toClassId: string) {
    const { error: err } = await supabase
      .from("students")
      .update({ class_id: toClassId })
      .eq("class_id", fromClassId)
      .eq("active", true);
    if (err) setError(err.message);
    else {
      setNotice("Active students promoted to the next class.");
      await refresh();
    }
  }

  async function handleCreateStudentGroup(classId: string, name: string, studentIds: Array<string>) {
    const { error: err } = await supabase
      .from("student_groups")
      .insert({ class_id: classId, name, student_ids: studentIds, created_by: userId });
    if (err) setError(err.message);
    else {
      setNotice(`Group "${name}" saved.`);
      await refresh();
    }
  }

  async function handleDeleteStudentGroup(id: string) {
    await supabase.from("student_groups").delete().eq("id", id);
    await refresh();
  }

  async function handleStartSession(input: {
    classId: string;
    gameId: string;
    language: Language;
    mode: PlayMode;
    studentIds: Array<string>;
    level: number | "auto";
    rounds: number;
    character: string;
  }) {
    const cls = classes.find((c) => c.id === input.classId);
    const game = mergeCatalogGames(games).find((g) => g.id === input.gameId);
    if (!cls || !game) return;
    const isCatalogVirtual = game.id.startsWith("catalog-");
    const startedAt = new Date().toISOString();
    const sessionId = crypto.randomUUID();
    const ageGroup = cls.age_group === "2-3" ? "2-3" : cls.age_group === "3-4" ? "3-4" : "4-6";

    const snapshot = createPlaySessionSnapshot({
      id: sessionId,
      classId: cls.id,
      gameId: isCatalogVirtual ? (games[0]?.id ?? game.id) : game.id,
      gameSlug: game.slug,
      gameConfig: JSON.parse(JSON.stringify({...(resolveExpandedConfig(game.config) ?? (typeof game.config === "object" && game.config !== null ? game.config : {})),__play:{level:input.level,rounds:input.rounds,...(input.character ? {character:input.character}: {})}})),
      ageGroup,
      language: input.language,
      mode: input.mode,
      focusStudentId: input.studentIds[0] ?? null,
      studentIds: input.studentIds,
      teacherId: userId,
      startedAt,
    });

    if (navigator.onLine) {
      const saved = await upsertSessionRecord({
        id: sessionId,
        class_id: cls.id,
        teacher_id: userId,
        game_id: snapshot.game_id,
        game_slug: game.slug,
        language: input.language,
        mode: input.mode,
        started_at: startedAt,
        status: "live",
        completed: false,
        student_ids: input.studentIds,
      });
      if (!saved.ok) {
        queuePlaySessionWrite(snapshot);
      } else {
        const finalSnapshot =
          saved.resolvedGameId && saved.resolvedGameId !== snapshot.game_id
            ? { ...snapshot, game_id: saved.resolvedGameId }
            : snapshot;
        saveActivePlaySession(finalSnapshot);
      }
    } else {
      queuePlaySessionWrite(snapshot);
    }
    sessionStorage.removeItem("wonder-world-preview");
    sessionStorage.setItem("wonder-world-offline-capable", game.offline_capable ? "1" : "0");
    sessionStorage.setItem("wonder-world-break-min", String(breakReminderMin));
    await navigate({ to: "/play" });
  }

  async function handleLaunchClassroomMode(input: {
    classId: string;
    lessonId?: string | undefined;
    gameSlug?: string | undefined;
    lang?: Language | undefined;
  }) {
    const cls = classes.find((c) => c.id === input.classId) ?? classes[0];
    const targetSlug = input.gameSlug || "color-match-sort";
    const mergedList = mergeCatalogGames(games);
    const game = mergedList.find((g) => g.slug === targetSlug) ?? mergedList[0];
    if (!cls || !game) {
      await navigate({ to: "/play?classroom=1" });
      return;
    }
    const isCatalogVirtual = game.id.startsWith("catalog-");
    const startedAt = new Date().toISOString();
    const sessionId = crypto.randomUUID();
    const ageGroup = cls.age_group === "2-3" ? "2-3" : cls.age_group === "3-4" ? "3-4" : "4-6";
    const chosenLang = input.lang ?? language;
    const classStudentIds = students.filter((s) => s.class_id === cls.id && s.active).map((s) => s.id);

    const snapshot = createPlaySessionSnapshot({
      id: sessionId,
      classId: cls.id,
      gameId: isCatalogVirtual ? (games[0]?.id ?? game.id) : game.id,
      gameSlug: game.slug,
      gameConfig: JSON.parse(JSON.stringify(resolveExpandedConfig(game.config) ?? { catalogKey: game.slug })),
      ageGroup,
      language: chosenLang,
      mode: "teacher_led",
      focusStudentId: classStudentIds[0] ?? null,
      studentIds: classStudentIds,
      teacherId: userId,
      startedAt,
    });
    saveActivePlaySession(snapshot);
    sessionStorage.removeItem("wonder-world-preview");
    sessionStorage.setItem("wonder-world-offline-capable", "1");
    sessionStorage.setItem("wonder-world-break-min", String(breakReminderMin));

    if (navigator.onLine) {
      const saved = await upsertSessionRecord({
        id: sessionId,
        class_id: cls.id,
        teacher_id: userId,
        game_id: snapshot.game_id,
        game_slug: game.slug,
        language: chosenLang,
        mode: "teacher_led",
        started_at: startedAt,
        status: "live",
        completed: false,
        student_ids: classStudentIds,
      });
      if (!saved.ok) {
        queuePlaySessionWrite(snapshot);
      } else if (saved.resolvedGameId && saved.resolvedGameId !== snapshot.game_id) {
        saveActivePlaySession({ ...snapshot, game_id: saved.resolvedGameId });
      }
    } else {
      queuePlaySessionWrite(snapshot);
    }

    const q = input.lessonId ? `?lesson=${encodeURIComponent(input.lessonId)}` : "?classroom=1";
    await navigate({ to: `/play${q}` });
  }

  async function handleResumeSession(sessionRow: SessionRow) {
    const cls = classes.find((c) => c.id === sessionRow.class_id) ?? classes[0];
    const mergedList = mergeCatalogGames(games);
    const game = mergedList.find((g) => g.id === sessionRow.game_id) ?? mergedList[0];
    if (!cls || !game) return;
    const isCatalogVirtual = game.id.startsWith("catalog-");
    const ageGroup = cls.age_group === "2-3" ? "2-3" : cls.age_group === "3-4" ? "3-4" : "4-6";
    const sIds = sessionStudents
      .filter((ss) => ss.session_id === sessionRow.id)
      .map((ss) => ss.student_id);
    const snapshot = createPlaySessionSnapshot({
      id: sessionRow.id,
      classId: cls.id,
      gameId: isCatalogVirtual ? (games[0]?.id ?? game.id) : game.id,
      gameSlug: game.slug,
      gameConfig: JSON.parse(
        JSON.stringify(resolveExpandedConfig(game.config) ?? { catalogKey: game.slug }),
      ),
      ageGroup,
      language: sessionRow.language === "hi" ? "hi" : "en",
      mode:
        sessionRow.mode === "pairs" || sessionRow.mode === "solo"
          ? sessionRow.mode
          : "teacher_led",
      focusStudentId: sIds[0] ?? null,
      studentIds: sIds,
      teacherId: userId,
      startedAt: sessionRow.started_at,
    });
    saveActivePlaySession(snapshot);
    sessionStorage.removeItem("wonder-world-preview");
    sessionStorage.setItem("wonder-world-offline-capable", game.offline_capable ? "1" : "0");
    sessionStorage.setItem("wonder-world-break-min", String(breakReminderMin));
    await navigate({ to: "/play?classroom=1" });
  }

  async function handleSaveTeacherObservation(input: {
    classId: string;
    sessionId?: string | undefined;
    studentId: string | null;
    outcome: "needs_opportunities" | "practising" | "demonstrated";
    lessonTitle: string;
    note: string;
  }) {
    if (!userId) return;
    const cleanNote = input.note.trim() || `${input.lessonTitle} — ${input.outcome.replace("_", " ")}`;
    const insertPayload = {
      session_id: input.sessionId ?? null,
      class_id: input.classId || null,
      student_id: input.studentId,
      teacher_id: userId,
      note: cleanNote,
      status: input.outcome,
      observation_scope: input.studentId ? ("child" as const) : ("class" as const),
      outcome_code: input.lessonTitle.slice(0, 48),
    };
    const { error: err } = await supabase.from("observations").insert(insertPayload);
    if (err && input.sessionId) {
      const legacy = await supabase.from("observations").insert({
        session_id: input.sessionId,
        student_id: input.studentId,
        teacher_id: userId,
        note: `[${input.outcome}] ${cleanNote}`,
      });
      if (legacy.error) {
        setError(legacy.error.message);
        return;
      }
    } else if (err) {
      setError(err.message);
      return;
    }
    setNotice("Classroom observation saved.");
    await refresh();
  }

  async function handleReportDeviceIssue(deviceId: string, description: string) {
    const { error: err } = await supabase.from("device_issues").insert({
      device_id: deviceId,
      reported_by: userId,
      description: description.trim(),
    });
    if (err) setError(err.message);
    else {
      setNotice("Device issue reported to the school owner.");
      await refresh();
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        Loading your learning lab…
      </main>
    );
  }

  if (accessDenied) {
    return (
      <main className="ww-page flex min-h-screen items-center justify-center px-5 py-10">
        <section className="ww-panel max-w-lg overflow-hidden bg-white shadow-xl">
          <div className="ww-ribbon-bar h-2 w-full" />
          <div className="space-y-4 p-7 text-center">
            <OwlMark className="mx-auto h-14 w-14" />
            <h1 className="ww-display text-2xl font-bold text-[#1E325C]">
              Branch {mode === "owner" ? "Owner" : "Teacher"} Access Required
            </h1>
            <p className="text-sm text-slate-600">
              Each branch keeps its own isolated database and user logins. Your current session does
              not have the <strong>{mode}</strong> role inside this branch&apos;s Supabase project.
            </p>
            <p className="rounded-lg bg-sky-50 p-3 text-xs text-[#1E325C]">
              To open this branch from Central Admin, invite or add your email with the{" "}
              <strong>{mode}</strong> role inside this branch&apos;s Supabase DB (or sign in with
              that branch&apos;s {mode} login).
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Button asChild variant="default">
                <a href="/admin">Back to Central Admin</a>
              </Button>
              <Button asChild variant="outline">
                <a href="/">Sign In with Branch Account</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="ww-page min-h-screen pb-20 text-foreground sm:pb-0">
      <header className="ww-no-print sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-3 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="ww-brand-mark flex h-11 w-11 shrink-0 items-center justify-center rounded-lg p-0.5">
              <OwlMark className="h-10 w-10" />
            </span>
            <div className="hidden min-w-0 sm:block">
              <h1 className="ww-display truncate text-lg font-bold leading-tight text-primary sm:text-xl">
                {school}
              </h1>
              <p className="truncate text-[10px] font-semibold tracking-wide text-muted-foreground">
                Shriram Centennial Education Foundation
              </p>
              <p className="truncate text-[11px] font-bold text-secondary-foreground">
                Centennial Discovery and Play Hub
              </p>
            </div>
          </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {mode === "owner" && (
                <a
                  href="/admin"
                  className="hidden items-center gap-1.5 rounded-md border border-[#1E325C]/25 bg-[#1E325C]/5 px-2.5 py-1.5 text-xs font-bold text-[#1E325C] hover:bg-[#1E325C]/10 sm:inline-flex"
                >
                  All Schools
                </a>
              )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchOpen(true)}
              aria-label="Global search"
              className="gap-1.5"
            >
              <Search className="h-4 w-4" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground lg:inline">
                ⌘K
              </kbd>
            </Button>
            {mode === "teacher" && devices.length > 0 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setQuickIssueOpen(true)}
                aria-label="Report device issue"
                title="Report a device issue"
              >
                <Wrench className="h-4 w-4" />
              </Button>
            )}
            <NotificationsBell
              notifications={notifications}
              onMarkRead={handleMarkNotificationRead}
              onMarkAllRead={handleMarkAllNotificationsRead}
              onNavigate={(target) => setSection(target)}
            />
            <span
              className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex ${
                isOnline
                  ? "bg-accent text-accent-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {isOnline ? t.online : t.offline}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle light or dark mode"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
            >
              {t.languageToggle}
            </Button>
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{t.logout}</span>
            </Button>
          </div>
        </div>
      </header>

      <div
        className={`mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${
          sidebarCollapsed ? "sm:grid-cols-[64px_1fr]" : "sm:grid-cols-[64px_1fr] lg:grid-cols-[230px_1fr]"
        }`}
      >
        <aside className="ww-no-print hidden space-y-1 sm:block">
          <div className="mb-2 hidden justify-end lg:flex">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>
          </div>
          {navItems.map((item) => (
            <Button
              key={item}
              variant={section === item ? "default" : "ghost"}
              title={navLabel(item, language)}
              className={`min-h-11 w-full gap-2.5 ${
                sidebarCollapsed ? "justify-center px-2" : "justify-center px-2 lg:justify-start lg:px-3"
              }`}
              onClick={() => {
                setError("");
                setNotice("");
                setSection(item);
              }}
            >
              {navIcon(item)}
              {!sidebarCollapsed && (
                <span className="hidden truncate lg:inline">{navLabel(item, language)}</span>
              )}
            </Button>
          ))}
        </aside>

        <section className="min-w-0">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-primary">
                {mode === "owner" ? t.ownerPanel : t.teacherPanel}
              </p>
              <h2 className="ww-display mt-1 text-3xl sm:text-4xl">{navLabel(section, language)}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isRefreshing}
                onClick={() => {
                  setIsRefreshing(true);
                  void refresh().finally(() => setIsRefreshing(false));
                }}
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                {language === "hi" ? "ताज़ा करें" : "Refresh"}
              </Button>
              {mode === "teacher" && section !== "Lessons & Games" && (
                <Button
                  onClick={() => {
                    if (classes[0]) {
                      void handleLaunchClassroomMode({ classId: classes[0].id, lang: language });
                    } else {
                      setSection("Lessons & Games");
                    }
                  }}
                >
                  <MonitorPlay className="h-4 w-4" />{" "}
                  {language === "hi" ? "क्लासरूम मोड शुरू करें" : "Start Classroom Mode"}
                </Button>
              )}
            </div>
          </div>

          {error !== "" && (
            <p role="alert" className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          {isAdminPreview && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1E325C]/20 bg-sky-50 px-4 py-2.5 text-xs text-[#1E325C]">
              <span>
                <strong>Central Admin Preview Mode:</strong> Viewing{" "}
                <strong>{school}</strong> layout &amp; master games. Private student records remain
                isolated inside this branch&apos;s own Supabase database.
              </span>
              <div className="flex items-center gap-2">
                <a href="/admin" className="font-bold underline hover:text-[#9B1C26]">
                  ← Central Admin
                </a>
                <a href="/" className="font-semibold underline hover:text-[#9B1C26]">
                  Branch Sign In
                </a>
              </div>
            </div>
          )}
          {notice !== "" && (
            <p role="status" className="mb-4 rounded-md bg-accent p-3 text-sm text-accent-foreground">
              {notice}
            </p>
          )}

          {mode === "owner" ? (
            <OwnerViews
              section={section}
              setSection={setSection}
              language={language}
              userName={userName}
              ownerScopeKey={schoolId || userId}
              school={school}
              setSchool={setSchool}
              academicYear={academicYear}
              setAcademicYear={setAcademicYear}
              retention={retention}
              setRetention={setRetention}
              breakReminderMin={breakReminderMin}
              setBreakReminderMin={setBreakReminderMin}
              maxSessionMin={maxSessionMin}
              setMaxSessionMin={setMaxSessionMin}
              classes={classes}
              students={students}
              games={games}
              devices={devices}
              deviceIssues={deviceIssues}
              routineChecks={routineChecks}
              assignments={assignments}
              sessions={sessions}
              teachers={teachers}
              classTeachers={classTeachers}
              activities={activities}
              observations={observations}
              portfolioCount={portfolioCount}
              announcements={announcements}
              announcementReads={announcementReads}
              trainingItems={trainingItems}
              onAddClass={handleAddClass}
              onAddStudent={handleAddStudent}
              onBulkImportStudents={handleBulkImport}
              onToggleStudentActive={handleToggleStudentActive}
              onPromoteClass={handlePromoteClass}
              onCreateTeacher={handleCreateTeacher}
              onResetTeacherAccess={handleResetTeacherAccess}
              onToggleTeacherActive={handleToggleTeacherActive}
              onAssignTeacher={handleAssignTeacher}
              onUnassignTeacher={handleUnassignTeacher}
              onGamesChanged={() => void refresh()}
              onTogglePublishGame={handleTogglePublish}
              onPreviewGame={handlePreviewGame}
              onAddAssignment={handleAddAssignment}
              onDeleteAssignment={handleDeleteAssignment}
              onAddDevice={handleAddDevice}
              onUpdateDeviceStatus={handleUpdateDeviceStatus}
              onResolveIssue={handleResolveIssue}
              onToggleRoutineCheck={handleToggleRoutineCheck}
              onSaveSettings={handleSaveSettings}
              onDeleteOldSessions={handleDeleteOldSessions}
              onDownloadCsv={handleDownloadCsv}
              onDownloadJsonBackup={handleDownloadJsonBackup}
              onCreateAnnouncement={handleCreateAnnouncement}
              onToggleAnnouncementPin={handleToggleAnnouncementPin}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onAddTrainingItem={handleAddTrainingItem}
              onToggleTrainingItem={handleToggleTrainingItem}
              onDeleteTrainingItem={handleDeleteTrainingItem}
            />
          ) : (
            <TeacherViews
              section={section}
              setSection={setSection}
              language={language}
              setLanguage={setLanguage}
              userId={userId}
              userName={userName}
              classes={classes}
              students={students}
              games={games}
              assignments={assignments}
              sessions={sessions}
              sessionStudents={sessionStudents}
              observations={observations}
              devices={devices}
              deviceIssues={deviceIssues}
              announcements={announcements}
              announcementReads={announcementReads}
              stickers={stickers}
              studentGroups={studentGroups}
              onPreviewGame={handlePreviewGame}
              onStartSession={handleStartSession}
              onResumeSession={handleResumeSession}
              onCompleteSession={handleCompleteSession}
              onSaveObservation={handleSaveTeacherObservation}
              onSignOut={signOut}
              onLaunchClassroomMode={handleLaunchClassroomMode}
              onReportDeviceIssue={handleReportDeviceIssue}
              onMarkAnnouncementRead={handleMarkAnnouncementRead}
              onCreateStudentGroup={handleCreateStudentGroup}
              onDeleteStudentGroup={handleDeleteStudentGroup}
            />
          )}
        </section>
      </div>

      <MobileBottomNav
        mode={mode}
        language={language}
        section={section}
        allItems={navItems}
        onSelect={(item) => {
          setError("");
          setNotice("");
          setSection(item);
        }}
      />

      <GlobalSearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        mode={mode}
        language={language}
        teachers={teachers}
        students={students}
        classes={classes}
        games={games}
        onSelectSection={(target) => setSection(target)}
      />

      {mode === "teacher" && (
        <QuickIssueModal
          open={quickIssueOpen}
          onClose={() => setQuickIssueOpen(false)}
          devices={devices}
          onSubmit={handleReportDeviceIssue}
        />
      )}
    </main>
  );
}