"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { useNavigate } from "@/hooks/use-navigate";
import {
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Search,
  Sun,
  Wifi,
  WifiOff,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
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
} from "@/lib/play-session";
import type { PlayMode } from "@/lib/play-session";
import { inviteTeacher, toggleTeacherActive } from "@/lib/teachers.functions";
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
  const [isOnline, setIsOnline] = useState(true);
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [school, setSchool] = useState("Wonder World Preschool");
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

  const t = uiCopy[language];
  const navItems = mode === "owner" ? t.navOwner : t.navTeacher;

  const refresh = useCallback(async () => {
    setError("");
    let user = navigator.onLine ? (await supabase.auth.getUser()).data.user : null;
    user ??= (await supabase.auth.getSession()).data.session?.user ?? null;
    if (user === null) {
      await navigate({ to: "/" });
      return;
    }
    if (navigator.onLine) {
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const hasAccess = roleRows?.some((row) => row.role === mode) === true;
      if (!hasAccess) {
        await navigate({ to: "/" });
        return;
      }
    }
    setUserId(user.id);
    const { data: myProfile } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle();
    setUserName(myProfile?.display_name ?? (mode === "owner" ? "School Owner" : "Teacher"));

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
      supabase.from("games").select("*").order("age_min"),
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
    setGames(gameRes.data ?? []);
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
      setSchool(schoolRes.data.school_name);
      setSchoolId(schoolRes.data.id);
      setAcademicYear(schoolRes.data.academic_year);
      setRetention(schoolRes.data.data_retention_months);
      setBreakReminderMin(schoolRes.data.break_reminder_minutes);
      setMaxSessionMin(schoolRes.data.max_session_minutes);
    }

    if (navigator.onLine && classRes.error === null && gameRes.error === null) {
      saveOfflinePlayCatalog(user.id, classRes.data ?? [], gameRes.data ?? []);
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
      if (navigator.onLine) void syncPendingPlayWrites();
    };
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    void refresh();
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, [refresh]);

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
    await supabase.auth.signOut();
    await navigate({ to: "/", replace: true });
  }

  function nextStudentCode(offset = 0): string {
    const maxNum = students.reduce((max, s) => {
      const num = Number(s.code.replace(/\D/g, ""));
      return Number.isFinite(num) ? Math.max(max, num) : max;
    }, 100);
    return `W-${maxNum + 1 + offset}`;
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

  async function handleCreateTeacher(name: string, email: string, password: string) {
    try {
      await createTeacherFn({ data: { displayName: name, email, password } });
      setNotice(`Teacher account created for ${name} (${email}).`);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create teacher.");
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
      .upsert({ class_id: cid, user_id: teacherId, assigned_by: userId }, { onConflict: "class_id,user_id" });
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
    const { error: err } = await supabase.from("assignments").upsert(
      { game_id: gameId, class_id: cid, week_start: weekStart, assigned_by: userId },
      { onConflict: "game_id,class_id,week_start" },
    );
    if (err) setError(err.message);
    else {
      setNotice("Weekly assignment saved.");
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
    a.download = "wonder-world-reports.csv";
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
    a.download = "wonder-world-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCreateAnnouncement(title: string, body: string, pinned: boolean) {
    const { error: err } = await supabase
      .from("announcements")
      .insert({ author_id: userId, title, body, pinned });
    if (err) setError(err.message);
    else {
      setNotice("Announcement posted to teachers.");
      await refresh();
    }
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
      const { error: createErr } = await supabase.from("sessions").upsert(
        {
          id: sessionId,
          class_id: cls.id,
          teacher_id: userId,
          game_id: game.id,
          language: input.language,
          mode: input.mode,
          started_at: startedAt,
        },
        { onConflict: "id" },
      );
      if (createErr) {
        queuePlaySessionWrite(snapshot);
      } else {
        if (input.studentIds.length > 0) {
          await supabase.from("session_students").upsert(
            input.studentIds.map((sid) => ({ session_id: sessionId, student_id: sid })),
            { onConflict: "session_id,student_id" },
          );
        }
        saveActivePlaySession(snapshot);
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
      void supabase.from("sessions").upsert(
        {
          id: sessionId,
          class_id: cls.id,
          teacher_id: userId,
          game_id: isCatalogVirtual ? (games[0]?.id ?? game.id) : game.id,
          language: chosenLang,
          mode: "teacher_led",
          started_at: startedAt,
        },
        { onConflict: "id" },
      );
    }

    const q = input.lessonId ? `?lesson=${encodeURIComponent(input.lessonId)}` : "?classroom=1";
    await navigate({ to: `/play${q}` });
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

  return (
    <main className="ww-page min-h-screen pb-20 text-foreground sm:pb-0">
      <header className="ww-no-print sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-3 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="ww-brand-mark flex h-11 w-11 shrink-0 items-center justify-center rounded-lg p-0.5">
              <OwlMark className="h-10 w-10" />
            </span>
            <div className="hidden min-w-0 sm:block">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                The Centennial Game Lab
              </p>
              <h1 className="ww-display truncate text-lg sm:text-xl">{school}</h1>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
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
              variant={section === item ? "secondary" : "ghost"}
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
            {mode === "teacher" && section !== "Start Session" && (
              <Button onClick={() => setSection("Start Session")}>
                <Play /> {t.startSession}
              </Button>
            )}
          </div>

          {error !== "" && (
            <p role="alert" className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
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