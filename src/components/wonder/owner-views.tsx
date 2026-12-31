"use client";

import { useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  KeyRound,
  Mail,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameLibrary } from "@/components/games/game-library";
import { DomainReports } from "@/components/games/domain-reports";
import {
  CurriculumPlannerPanel,
  EvidencePipelinePanel,
} from "@/components/games/child-portfolio";
import { VoiceSettings } from "@/components/games/voice-settings";
import { getTimeGreeting, uiCopy } from "@/lib/i18n";
import type { Language } from "@/lib/i18n";
import { mergeCatalogGames } from "@/lib/game-library";
import {
  GAME_ICONS,
  ROUTINE_ITEMS,
  type ActivityRow,
  type AnnouncementReadRow,
  type AnnouncementRow,
  type AssignmentRow,
  type ClassRow,
  type ClassTeacherRow,
  type DeviceRow,
  type GameRow,
  type IssueRow,
  type ObservationRow,
  type ProfileRow,
  type RoutineCheckRow,
  type SessionRow,
  type StudentRow,
  type TrainingItemRow,
} from "@/components/wonder/shared";
import {
  OwnerAnnouncementsSection,
  OwnerChartsPanel,
  YearRolloverCard,
} from "@/components/wonder/owner-v2-extras";
import {
  OwnerFinancePanel,
  OwnerIntroductionPanel,
  OwnerSetupPlanPanel,
  PRESCHOOL_STAGES,
} from "@/components/wonder/owner-hub-panels";

export type OwnerViewsProps = {
  section: string;
  setSection: (section: string) => void;
  language: Language;
  userName: string;
  ownerScopeKey?: string | undefined;
  school: string;
  setSchool: (value: string) => void;
  academicYear: string;
  setAcademicYear: (value: string) => void;
  retention: number;
  setRetention: (value: number) => void;
  breakReminderMin: number;
  setBreakReminderMin: (value: number) => void;
  maxSessionMin: number;
  setMaxSessionMin: (value: number) => void;
  classes: Array<ClassRow>;
  students: Array<StudentRow>;
  games: Array<GameRow>;
  devices: Array<DeviceRow>;
  deviceIssues: Array<IssueRow>;
  routineChecks: Array<RoutineCheckRow>;
  assignments: Array<AssignmentRow>;
  sessions: Array<SessionRow>;
  teachers: Array<ProfileRow>;
  classTeachers: Array<ClassTeacherRow>;
  activities: Array<ActivityRow>;
  observations?: Array<ObservationRow>;
  portfolioCount?: number;
  announcements: Array<AnnouncementRow>;
  announcementReads: Array<AnnouncementReadRow>;
  trainingItems: Array<TrainingItemRow>;
  onAddClass: (
    name: string,
    ageGroup: "2-3" | "3-4" | "4-6",
    section: string,
    curriculumLevel?: "Preschool-I" | "Preschool-II",
  ) => Promise<void>;
  onAddStudent: (name: string, classId: string) => Promise<void>;
  onBulkImportStudents: (lines: string, classId: string) => Promise<void>;
  onToggleStudentActive: (student: StudentRow) => Promise<void>;
  onPromoteClass: (fromClassId: string, toClassId: string) => Promise<void>;
  onCreateTeacher: (
    name: string,
    email: string,
    password: string,
  ) => Promise<{ ok?: boolean; message?: string; actionLink?: string } | void>;
  onResetTeacherAccess?: (
    teacher: ProfileRow,
    password?: string,
  ) => Promise<{ ok: boolean; message: string; actionLink?: string }>;
  onToggleTeacherActive: (teacher: ProfileRow) => Promise<void>;
  onAssignTeacher: (teacherId: string, classId: string) => Promise<void>;
  onUnassignTeacher: (teacherId: string, classId: string) => Promise<void>;
  onGamesChanged: () => void;
  onTogglePublishGame: (game: GameRow) => Promise<void>;
  onPreviewGame: (game: GameRow) => Promise<void>;
  onAddAssignment: (gameId: string, classId: string, weekStart: string) => Promise<void>;
  onDeleteAssignment: (id: string) => Promise<void>;
  onAddDevice: (label: string, deviceType: string) => Promise<void>;
  onUpdateDeviceStatus: (device: DeviceRow, status: "available" | "in_use" | "needs_attention") => Promise<void>;
  onResolveIssue: (issue: IssueRow) => Promise<void>;
  onToggleRoutineCheck: (period: string, itemKey: string, completed: boolean) => Promise<void>;
  onSaveSettings: (event: SyntheticEvent<HTMLFormElement>) => Promise<void>;
  onDeleteOldSessions: () => Promise<void>;
  onDownloadCsv: () => void;
  onDownloadJsonBackup: () => void;
  onCreateAnnouncement: (
    title: string,
    body: string,
    pinned: boolean,
    targetTeacherId?: string,
  ) => Promise<void>;
  onToggleAnnouncementPin: (id: string, pinned: boolean) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
  onAddTrainingItem: (teacherId: string, topic: string, dueDate: string) => Promise<void>;
  onToggleTrainingItem: (id: string, completed: boolean) => Promise<void>;
  onDeleteTrainingItem: (id: string) => Promise<void>;
};

export function OwnerViews(props: OwnerViewsProps): ReactElement | null {
  const {
    section,
    setSection,
    language,
    classes,
    students,
    games,
    devices,
    deviceIssues,
    routineChecks,
    assignments,
    sessions,
    teachers,
    classTeachers,
    activities,
  } = props;
  const t = uiCopy[language];

  // Local form & filter state
  const [chartAgeFilter, setChartAgeFilter] = useState("all");
  const [chartTopicFilter, setChartTopicFilter] = useState("all");
  const [reportDays, setReportDays] = useState<"7" | "30" | "all">("30");
  const [gameTopicFilter, setGameTopicFilter] = useState("all");
  const [gameAgeFilter, setGameAgeFilter] = useState("all");
  const [gameLangFilter, setGameLangFilter] = useState("all");
  const [teacherName, setTeacherName] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [teacherInviteMode, setTeacherInviteMode] = useState<"email_invite" | "set_password">("email_invite");
  const [teacherInviteBusy, setTeacherInviteBusy] = useState(false);
  const [teacherInviteResult, setTeacherInviteResult] = useState<{
    ok: boolean;
    message: string;
    actionLink?: string;
  } | null>(null);
  const [copiedTeacherLink, setCopiedTeacherLink] = useState(false);
  const [resetTeacherId, setResetTeacherId] = useState<string | null>(null);
  const [resetTeacherPassword, setResetTeacherPassword] = useState("");
  const [resetTeacherBusy, setResetTeacherBusy] = useState(false);
  const [resetTeacherResult, setResetTeacherResult] = useState<{
    teacherId: string;
    ok: boolean;
    message: string;
    actionLink?: string;
  } | null>(null);
  const [copiedResetLink, setCopiedResetLink] = useState(false);
  const [childName, setChildName] = useState("");
  const [childClassId, setChildClassId] = useState(classes[0]?.id ?? "");
  const [bulkLines, setBulkLines] = useState("");
  const [bulkClassId, setBulkClassId] = useState(classes[0]?.id ?? "");
  const [newClassName, setNewClassName] = useState("");
  const [newClassAge, setNewClassAge] = useState<"2-3" | "3-4" | "4-6">("3-4");
  const [newClassLevel, setNewClassLevel] = useState<"Preschool-I" | "Preschool-II">("Preschool-I");
  const [newClassSection, setNewClassSection] = useState("A");
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>("all");
  const [ownerGamesTab, setOwnerGamesTab] = useState<"library" | "curriculum">("library");
  const [assignGameId, setAssignGameId] = useState("");
  const [assignClassId, setAssignClassId] = useState(classes[0]?.id ?? "");
  const [assignWeek, setAssignWeek] = useState(() => new Date().toISOString().slice(0, 10));
  const [newDeviceLabel, setNewDeviceLabel] = useState("");
  const [newDeviceType, setNewDeviceType] = useState("tablet");
  const [confirmPurge, setConfirmPurge] = useState(false);

  const weekAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const sessionsThisWeek = sessions.filter((s) => new Date(s.started_at).getTime() >= weekAgoMs).length;
  const activeTeachers = teachers.filter((item) => item.is_active).length;
  const topics = useMemo(() => Array.from(new Set(games.map((g) => g.topic))).sort(), [games]);
  const allGames = useMemo(() => mergeCatalogGames(games), [games]);

  const findGameForSession = (s: SessionRow): GameRow | undefined => {
    const ext = s as SessionRow & {
      game_slug?: string | null;
      summary?: { game_slug?: string | null } | null;
    };
    const slugHint = ext.game_slug ?? ext.summary?.game_slug ?? null;
    if (slugHint) {
      const bySlug = allGames.find((g) => g.slug === slugHint);
      if (bySlug) return bySlug;
    }
    if (s.game_id) {
      const byId = allGames.find((g) => g.id === s.game_id);
      if (byId) return byId;
    }
    return undefined;
  };

  const popularChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of sessions) {
      const game = findGameForSession(s);
      const cls = classes.find((c) => c.id === s.class_id);
      if (!game) continue;
      if (chartAgeFilter !== "all" && cls?.age_group !== chartAgeFilter) continue;
      if (chartTopicFilter !== "all" && game.topic !== chartTopicFilter) continue;
      const label = language === "hi" ? game.title_hi : game.title_en;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, sessions: count }))
      .sort((a, b) => b.sessions - a.sessions)
      .slice(0, 6);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessions, allGames, classes, chartAgeFilter, chartTopicFilter, language]);

  const filteredReportSessions = useMemo(() => {
    if (reportDays === "all") return sessions;
    const cutoff = Date.now() - Number(reportDays) * 24 * 60 * 60 * 1000;
    return sessions.filter((s) => new Date(s.started_at).getTime() >= cutoff);
  }, [sessions, reportDays]);

  if (section === "Dashboard") {
    const today = new Date().toISOString().slice(0, 10);
    const prevWeekStart = Date.now() - 14 * 24 * 60 * 60 * 1000;
    const prevWeekSessions = sessions.filter((s) => {
      const ts = new Date(s.started_at).getTime();
      return ts >= prevWeekStart && ts < weekAgoMs;
    }).length;
    const sessionTrend = sessionsThisWeek - prevWeekSessions;
    const pendingGames = games.filter((g) => g.status !== "published");
    const openFaults = deviceIssues.filter((i) => i.status !== "resolved");
    const overdueTraining = props.trainingItems.filter(
      (ti) => ti.status !== "completed" && ti.due_date !== null && ti.due_date < today,
    );
    const quietClasses = classes.filter(
      (c) => !sessions.some((s) => s.class_id === c.id && new Date(s.started_at).getTime() >= weekAgoMs),
    );
    const inactiveTeachers = teachers.filter(
      (tc) =>
        tc.is_active &&
        !sessions.some((s) => s.teacher_id === tc.id && new Date(s.started_at).getTime() >= prevWeekStart),
    );

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div className="ww-panel overflow-hidden">
          <div className="ww-ribbon-bar h-2 w-full" />
          <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#1E325C]/[0.04] via-amber-50/60 to-emerald-50/50 p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9B1C26]">
                {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
              </p>
              <h3 className="ww-display mt-1 text-2xl text-[#1E325C]" suppressHydrationWarning>
                {getTimeGreeting(language)}, {props.userName.split(" ")[0]}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2 pb-1">
              <Button size="sm" variant="secondary" onClick={() => setSection("Introduction")}>
                Introduction
              </Button>
              <Button size="sm" onClick={() => setSection("Classes & Students")}>
                <Plus /> Classes &amp; Students
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSection("Finance")} className="bg-white">
                ₹ Finance
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSection("Setup Plan")} className="bg-white">
                School Setup &amp; Readiness
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSection("Teachers")} className="bg-white">
                <Plus /> Add teacher
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSection("Games")} className="bg-white">
                Syllabus &amp; Games
              </Button>
            </div>
          </div>
        </div>

        <div className="flex snap-x gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-5">
          {[
            ["Students", students.filter((s) => s.active).length, "🧒", "Active roster", "border-t-4 border-t-[#1E325C] bg-sky-50/80"],
            ["Active teachers", activeTeachers, "👩‍🏫", `${teachers.length} total`, "border-t-4 border-t-emerald-600 bg-emerald-50/80"],
            ["Classes", classes.length, "🏫", props.academicYear, "border-t-4 border-t-amber-500 bg-amber-50/85"],
            ["Syllabus activities", games.filter((g) => g.status === "published").length, "📚", "Preschool-I & II ready", "border-t-4 border-t-violet-600 bg-violet-50/80"],
            [
              "Sessions this week",
              sessionsThisWeek,
              "📅",
              `${sessionTrend >= 0 ? "+" : ""}${sessionTrend} vs last week`,
              "border-t-4 border-t-[#9B1C26] bg-rose-50/80",
            ],
          ].map(([label, value, icon, sub, cls], idx) => (
            <motion.div
              key={String(label)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              whileHover={{ y: -4, scale: 1.015 }}
              className={`ww-panel min-w-[200px] snap-start p-5 sm:min-w-0 ${String(cls)}`}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-2xl shadow-xs">
                  {icon}
                </span>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {sub}
                </span>
              </div>
              <p className="mt-3 text-sm font-bold text-slate-700">{label}</p>
              <p className="ww-display mt-1 text-3xl font-bold text-[#1E325C]">{value}</p>
            </motion.div>
          ))}
        </div>

        {(pendingGames.length > 0 ||
          openFaults.length > 0 ||
          quietClasses.length > 0 ||
          inactiveTeachers.length > 0) && (
          <section className="ww-panel border-secondary-foreground/20 p-5">
            <h3 className="ww-display flex items-center gap-2 text-lg">
              <AlertTriangle className="h-4 w-4 text-secondary-foreground" /> Needs your attention
            </h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {pendingGames.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSection("Games")}
                  className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 p-3 text-left text-sm transition-colors hover:bg-secondary/70"
                >
                  <span>
                    <strong>{pendingGames.length}</strong> activities waiting for approval
                  </span>
                  <span className="text-xs font-semibold text-primary">Review →</span>
                </button>
              )}
              {openFaults.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSection("Devices")}
                  className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 p-3 text-left text-sm transition-colors hover:bg-secondary/70"
                >
                  <span>
                    <strong>{openFaults.length}</strong> open device fault(s)
                  </span>
                  <span className="text-xs font-semibold text-primary">Fix →</span>
                </button>
              )}
              {quietClasses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSection("Classes & Students")}
                  className="flex items-center justify-between rounded-lg border border-border bg-accent/60 p-3 text-left text-sm transition-colors hover:bg-accent"
                >
                  <span>
                    <strong>{quietClasses.length}</strong> class(es) with no session this week
                  </span>
                  <span className="text-xs font-semibold text-primary">View →</span>
                </button>
              )}
              {inactiveTeachers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSection("Teachers")}
                  className="flex items-center justify-between rounded-lg border border-border bg-accent/60 p-3 text-left text-sm transition-colors hover:bg-accent"
                >
                  <span>
                    <strong>{inactiveTeachers.length}</strong> teacher(s) with no session in 14d
                  </span>
                  <span className="text-xs font-semibold text-primary">Follow up →</span>
                </button>
              )}
            </div>
          </section>
        )}

        <OwnerChartsPanel sessions={sessions} games={games} classes={classes} devices={devices} />

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="ww-panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">Popular activities</h3>
              <div className="flex gap-2">
                <select
                  className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                  value={chartAgeFilter}
                  onChange={(e) => setChartAgeFilter(e.target.value)}
                  aria-label="Filter popular activities by age group"
                >
                  <option value="all">All ages</option>
                  <option value="2-3">2–3 yrs</option>
                  <option value="3-4">3–4 yrs</option>
                  <option value="4-6">4–6 yrs</option>
                </select>
                <select
                  className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                  value={chartTopicFilter}
                  onChange={(e) => setChartTopicFilter(e.target.value)}
                  aria-label="Filter popular activities by topic"
                >
                  <option value="all">All topics</option>
                  {topics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 h-60 w-full">
              {popularChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={popularChartData} margin={{ top: 8, right: 8, left: -16, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="sessions" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No matching sessions yet.</p>
              )}
            </div>
          </section>

          <section className="ww-panel p-6">
            <h3 className="text-lg font-semibold">Class activity</h3>
            <div className="mt-4 divide-y divide-border">
              {classes.map((cls) => {
                const classSessions = sessions.filter((s) => s.class_id === cls.id);
                const latest = classSessions[0];
                const distinctGames = new Set(
                  classSessions.map((s) => findGameForSession(s)?.slug ?? s.game_id),
                ).size;
                return (
                  <div key={cls.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{cls.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Age {cls.age_group} · {students.filter((s) => s.class_id === cls.id && s.active).length} children ·{" "}
                        {distinctGames} activities used
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {latest ? `Last: ${new Date(latest.started_at).toLocaleDateString()}` : "No sessions yet"}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="ww-panel p-6">
            <h3 className="text-lg font-semibold">Teacher activity</h3>
            <div className="mt-4 space-y-3">
              {teachers.map((teacher) => {
                const count = sessions.filter((s) => s.teacher_id === teacher.id).length;
                const managed = classTeachers
                  .filter((ct) => ct.user_id === teacher.id)
                  .map((ct) => classes.find((c) => c.id === ct.class_id)?.name)
                  .filter(Boolean)
                  .join(", ");
                return (
                  <div key={teacher.id} className="rounded-md bg-muted/50 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{teacher.display_name}</span>
                      <span className="text-xs font-semibold text-primary">{count} sessions</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{managed || "No class assigned"}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="ww-panel p-6">
            <h3 className="text-lg font-semibold">Device status</h3>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-md bg-muted/50 p-3">
                <p className="text-2xl font-bold">{devices.length}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
              <div className="rounded-md bg-accent/70 p-3">
                <p className="text-2xl font-bold">{devices.filter((d) => d.status === "available").length}</p>
                <p className="text-xs text-muted-foreground">Available</p>
              </div>
              <div className="rounded-md bg-destructive/10 p-3">
                <p className="text-2xl font-bold text-destructive">
                  {devices.filter((d) => d.status === "needs_attention").length}
                </p>
                <p className="text-xs text-destructive">Attention</p>
              </div>
            </div>
          </section>

          <section className="ww-panel p-6">
            <h3 className="text-lg font-semibold">Recent activity</h3>
            <div className="mt-4 space-y-2 text-xs">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-center justify-between gap-2 border-b border-border/60 pb-2 last:border-0">
                  <span className="font-medium">{act.action.replaceAll("_", " ")}</span>
                  <span className="text-muted-foreground">{new Date(act.created_at).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="ww-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
            <div>
              <h3 className="text-lg font-semibold">Recent Teacher Sessions</h3>
              <p className="text-xs text-muted-foreground">
                Live record of games and classroom sessions run by your teachers.
              </p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {sessions.length} total
            </span>
          </div>
          {sessions.length > 0 ? (
            <div className="divide-y divide-border">
              {sessions.slice(0, 10).map((s) => {
                const game = findGameForSession(s);
                const cls = classes.find((c) => c.id === s.class_id);
                const teacher = teachers.find((tc) => tc.id === s.teacher_id);
                const gameLabel = game
                  ? language === "hi"
                    ? game.title_hi
                    : game.title_en
                  : (s as SessionRow & { game_slug?: string | null }).game_slug?.replaceAll("-", " ") ??
                    "Classroom Activity";
                return (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{gameLabel}</p>
                      <p className="text-xs text-muted-foreground">
                        {teacher?.display_name ?? "Teacher"} · {cls?.name ?? "Class"} ·{" "}
                        {new Date(s.started_at).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        s.completed
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {s.completed ? "Completed" : "In Progress"}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
              No teacher sessions recorded yet.
            </p>
          )}
        </section>
      </motion.div>
    );
  }

  if (section === "Introduction") {
    return (
      <OwnerIntroductionPanel
        school={props.school}
        language={language}
        onNavigate={setSection}
      />
    );
  }

  if (section === "Finance") {
    return (
      <OwnerFinancePanel
        activeStudentCount={students.filter((s) => s.active).length}
        ownerScopeKey={props.ownerScopeKey}
      />
    );
  }

  if (section === "Setup Plan") {
    return <OwnerSetupPlanPanel ownerScopeKey={props.ownerScopeKey} />;
  }

  if (section === "Teachers") {
    return (
      <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
        <form
          className="ww-panel h-fit space-y-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            setTeacherInviteBusy(true);
            setTeacherInviteResult(null);
            setCopiedTeacherLink(false);
            const pwd = teacherInviteMode === "set_password" ? teacherPassword : "";
            void props
              .onCreateTeacher(teacherName, teacherEmail, pwd)
              .then((res) => {
                if (res && typeof res === "object") {
                  const ok = res.ok !== false;
                  const message =
                    res.message ||
                    (ok
                      ? `Teacher added for ${teacherName} (${teacherEmail}).`
                      : "Could not invite teacher.");
                  setTeacherInviteResult(
                    res.actionLink ? { ok, message, actionLink: res.actionLink } : { ok, message },
                  );
                  if (ok) {
                    setTeacherName("");
                    setTeacherEmail("");
                    setTeacherPassword("");
                  }
                } else {
                  setTeacherName("");
                  setTeacherEmail("");
                  setTeacherPassword("");
                }
              })
              .catch((err: unknown) => {
                setTeacherInviteResult({
                  ok: false,
                  message: err instanceof Error ? err.message : "Could not invite teacher.",
                });
              })
              .finally(() => {
                setTeacherInviteBusy(false);
              });
          }}
        >
          <div className="space-y-1">
            <h3 className="font-semibold">Invite / Add Teacher</h3>
            <p className="text-xs text-muted-foreground">
              Send an email setup link (plus a one-time link to copy) or set an initial password right away.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => {
                setTeacherInviteMode("email_invite");
                setTeacherPassword("");
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition ${
                teacherInviteMode === "email_invite"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Email Setup Link
            </button>
            <button
              type="button"
              onClick={() => setTeacherInviteMode("set_password")}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition ${
                teacherInviteMode === "set_password"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              Set Password Now
            </button>
          </div>
          <input
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            placeholder="Teacher's name"
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            required
          />
          <input
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            type="email"
            placeholder="Email address"
            value={teacherEmail}
            onChange={(e) => setTeacherEmail(e.target.value)}
            required
          />
          {teacherInviteMode === "set_password" ? (
            <input
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              type="password"
              minLength={8}
              placeholder="Initial password (min 8 chars)"
              value={teacherPassword}
              onChange={(e) => setTeacherPassword(e.target.value)}
              required
            />
          ) : null}
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {teacherInviteMode === "email_invite"
              ? "Teachers invited by link must open the setup link first to create a password before signing in."
              : "Share the email and password you set — the teacher can sign in right away."}
          </p>
          <Button className="w-full" disabled={teacherInviteBusy}>
            {teacherInviteMode === "email_invite" ? <Mail className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {teacherInviteBusy
              ? "Working..."
              : teacherInviteMode === "email_invite"
                ? "Send Invite & Get Setup Link"
                : "Create Teacher Account"}
          </Button>
          {teacherInviteResult ? (
            <div
              className={`space-y-2 rounded-lg border p-3 text-xs ${
                teacherInviteResult.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              <p className="leading-relaxed">{teacherInviteResult.message}</p>
              {teacherInviteResult.actionLink ? (
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={teacherInviteResult.actionLink}
                    className="h-8 min-w-0 flex-1 rounded border border-emerald-300 bg-white px-2 text-[11px] text-slate-700"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 shrink-0 gap-1 px-2.5 text-xs"
                    onClick={() => {
                      if (teacherInviteResult.actionLink) {
                        void navigator.clipboard.writeText(teacherInviteResult.actionLink).then(() => {
                          setCopiedTeacherLink(true);
                          window.setTimeout(() => setCopiedTeacherLink(false), 2500);
                        });
                      }
                    }}
                  >
                    {copiedTeacherLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedTeacherLink ? "Copied" : "Copy"}
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </form>

        <div className="ww-panel divide-y divide-border">
          {teachers.map((teacher) => {
            const assignedIds = classTeachers
              .filter((ct) => ct.user_id === teacher.id)
              .map((ct) => ct.class_id);
            return (
              <div key={teacher.id} className="space-y-3 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{teacher.display_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {teacher.is_active ? "Active account" : "Disabled — cannot sign in"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {props.onResetTeacherAccess ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setResetTeacherId(resetTeacherId === teacher.id ? null : teacher.id);
                          setResetTeacherPassword("");
                          setCopiedResetLink(false);
                        }}
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        Reset Access
                      </Button>
                    ) : null}
                    <Button
                      variant={teacher.is_active ? "outline" : "secondary"}
                      size="sm"
                      onClick={() => void props.onToggleTeacherActive(teacher)}
                    >
                      {teacher.is_active ? "Disable" : "Reactivate"}
                    </Button>
                  </div>
                </div>
                {resetTeacherId === teacher.id && props.onResetTeacherAccess ? (
                  <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        className="h-8 min-w-[180px] flex-1 rounded border border-input bg-white px-2.5 text-xs"
                        type="password"
                        minLength={8}
                        placeholder="New password (min 8 chars, optional)"
                        value={resetTeacherPassword}
                        onChange={(e) => setResetTeacherPassword(e.target.value)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={resetTeacherBusy || resetTeacherPassword.length < 8}
                        onClick={() => {
                          setResetTeacherBusy(true);
                          setCopiedResetLink(false);
                          void props
                            .onResetTeacherAccess?.(teacher, resetTeacherPassword)
                            .then((res) => {
                              if (res) {
                                setResetTeacherResult({ teacherId: teacher.id, ...res });
                                if (res.ok) setResetTeacherPassword("");
                              }
                            })
                            .finally(() => setResetTeacherBusy(false));
                        }}
                      >
                        Set Password
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={resetTeacherBusy}
                        onClick={() => {
                          setResetTeacherBusy(true);
                          setCopiedResetLink(false);
                          void props
                            .onResetTeacherAccess?.(teacher)
                            .then((res) => {
                              if (res) setResetTeacherResult({ teacherId: teacher.id, ...res });
                            })
                            .finally(() => setResetTeacherBusy(false));
                        }}
                      >
                        Get Setup Link
                      </Button>
                    </div>
                    {resetTeacherResult?.teacherId === teacher.id ? (
                      <div
                        className={`space-y-2 rounded border p-2 ${
                          resetTeacherResult.ok
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-rose-200 bg-rose-50 text-rose-900"
                        }`}
                      >
                        <p>{resetTeacherResult.message}</p>
                        {resetTeacherResult.actionLink ? (
                          <div className="flex items-center gap-2">
                            <input
                              readOnly
                              value={resetTeacherResult.actionLink}
                              className="h-7 min-w-0 flex-1 rounded border border-emerald-300 bg-white px-2 text-[11px] text-slate-700"
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-7 shrink-0 gap-1 px-2 text-[11px]"
                              onClick={() => {
                                if (resetTeacherResult.actionLink) {
                                  void navigator.clipboard
                                    .writeText(resetTeacherResult.actionLink)
                                    .then(() => {
                                      setCopiedResetLink(true);
                                      window.setTimeout(() => setCopiedResetLink(false), 2500);
                                    });
                                }
                              }}
                            >
                              {copiedResetLink ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                              {copiedResetLink ? "Copied" : "Copy"}
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  {assignedIds.map((cid) => {
                    const cls = classes.find((c) => c.id === cid);
                    return (
                      <span
                        key={cid}
                        className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
                      >
                        {cls?.name ?? "Class"}
                        <button
                          type="button"
                          className="ml-1 text-muted-foreground hover:text-foreground"
                          aria-label={`Remove ${cls?.name ?? "class"}`}
                          onClick={() => void props.onUnassignTeacher(teacher.id, cid)}
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                  <select
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                    value=""
                    onChange={(e) => {
                      if (e.target.value) void props.onAssignTeacher(teacher.id, e.target.value);
                    }}
                  >
                    <option value="">+ Assign class</option>
                    {classes
                      .filter((c) => !assignedIds.includes(c.id))
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (section === "Classes & Students" || section === "Students" || section === "Classes") {
    const visibleStudents =
      selectedClassFilter === "all"
        ? students
        : students.filter((s) => s.class_id === selectedClassFilter);

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {/* 5 Preschool Stage Presets */}
        <section className="ww-panel border-2 border-white bg-gradient-to-r from-sky-50 via-amber-50 to-violet-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="ww-display text-xl text-slate-900">
                Classes, Divisions &amp; Students
              </h3>
              <p className="text-xs text-slate-600">
                Tap a stage preset to quickly prepare a new class with division (A, B, C, D).
              </p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-primary shadow-xs">
              {classes.length} class(es) · {students.filter((s) => s.active).length} active child(ren)
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PRESCHOOL_STAGES.map((stage) => (
              <motion.button
                key={stage.id}
                type="button"
                whileHover={{ y: -3, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  const div = newClassSection.trim() || "A";
                  setNewClassName(`${stage.label} ${div}`);
                  setNewClassAge(stage.ageGroup);
                  setNewClassLevel(stage.curriculumLevel);
                  setNewClassSection(div);
                }}
                className={`rounded-2xl border-2 bg-gradient-to-br p-3 text-left shadow-xs ${stage.bg} ${stage.border}`}
              >
                <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${stage.badge}`}>
                  {stage.ages}
                </span>
                <p className="ww-display mt-1.5 text-base font-bold text-slate-900">{stage.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-600">+ Use preset</p>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Class Creation + Active Classes & Divisions */}
        <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
          <form
            className="ww-panel h-fit space-y-3.5 p-6"
            onSubmit={(e) => {
              e.preventDefault();
              void props
                .onAddClass(newClassName, newClassAge, newClassSection, newClassLevel)
                .then(() => {
                  setNewClassName("");
                  setNewClassSection("A");
                });
            }}
          >
            <h3 className="ww-display text-lg text-slate-900">Create Class / Division</h3>
            <input
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
              placeholder="Class name (e.g. Toddler A, Pre School 1 Rose)"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                value={newClassLevel}
                onChange={(e) => {
                  const lvl = e.target.value as "Preschool-I" | "Preschool-II";
                  setNewClassLevel(lvl);
                  setNewClassAge(lvl === "Preschool-II" ? "4-6" : "3-4");
                }}
              >
                <option value="Preschool-I">Preschool-I</option>
                <option value="Preschool-II">Preschool-II</option>
              </select>
              <select
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                value={newClassAge}
                onChange={(e) => setNewClassAge(e.target.value as "2-3" | "3-4" | "4-6")}
              >
                <option value="2-3">Age 1.5–3 (Toddler / Play Group)</option>
                <option value="3-4">Age 3–4 (Pre School 1)</option>
                <option value="4-6">Age 4–6 (Pre School 2 / Pre Primary)</option>
              </select>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Division / Section</p>
              <div className="flex flex-wrap gap-1.5">
                {["A", "B", "C", "D"].map((div) => (
                  <button
                    key={div}
                    type="button"
                    onClick={() => setNewClassSection(div)}
                    className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
                      newClassSection === div
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-accent"
                    }`}
                  >
                    Div {div}
                  </button>
                ))}
                <input
                  className="h-8 w-28 rounded-full border border-input bg-background px-3 text-xs"
                  placeholder="Custom..."
                  value={newClassSection}
                  onChange={(e) => setNewClassSection(e.target.value)}
                />
              </div>
            </div>
            <Button className="w-full rounded-xl">
              <Plus /> Create Class &amp; Division
            </Button>
          </form>

          <div className="ww-panel divide-y divide-border overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/30 px-5 py-3">
              <h3 className="ww-display text-base text-slate-900">All Classes &amp; Divisions</h3>
              {selectedClassFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedClassFilter("all")}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Show all students
                </button>
              )}
            </div>
            {classes.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">
                No classes yet. Pick a preset above to create your first class!
              </p>
            ) : (
              classes.map((cls) => {
                const levelLabel =
                  cls.curriculum_level ?? (cls.age_group === "4-6" ? "Preschool-II" : "Preschool-I");
                const activeCount = students.filter((s) => s.class_id === cls.id && s.active).length;
                const isSelected = selectedClassFilter === cls.id;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => setSelectedClassFilter(isSelected ? "all" : cls.id)}
                    className={`flex w-full items-center justify-between px-5 py-4 text-left transition-colors ${
                      isSelected ? "bg-sky-50" : "hover:bg-muted/30"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {cls.name}
                        {cls.section ? (
                          <span className="ml-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                            Div {cls.section}
                          </span>
                        ) : null}
                        <span className="ml-1.5 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
                          {levelLabel}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Age {cls.age_group} · {activeCount} active children · AY{" "}
                        {cls.academic_year ?? props.academicYear}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-primary">
                      {classTeachers.filter((ct) => ct.class_id === cls.id).length} teacher(s)
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <YearRolloverCard
          classes={classes}
          students={students}
          onPromoteClass={props.onPromoteClass}
        />

        {/* Students Roster & Add / Bulk Import */}
        <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
          <div className="space-y-6">
            <form
              className="ww-panel space-y-4 p-6"
              onSubmit={(e) => {
                e.preventDefault();
                const targetClass = childClassId || classes[0]?.id || "";
                if (!targetClass) return;
                void props.onAddStudent(childName, targetClass).then(() => setChildName(""));
              }}
            >
              <h3 className="ww-display text-lg text-slate-900">Add Child (minimal data only)</h3>
              <input
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                placeholder="Display name (e.g. Aarav)"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                required
              />
              <select
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                value={childClassId || classes[0]?.id || ""}
                onChange={(e) => setChildClassId(e.target.value)}
                required
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.section ? `(Div ${c.section})` : ""} ({c.age_group})
                  </option>
                ))}
              </select>
              <Button className="w-full rounded-xl">
                <Plus /> {t.save}
              </Button>
            </form>

            <form
              className="ww-panel space-y-4 p-6"
              onSubmit={(e) => {
                e.preventDefault();
                const targetClass = bulkClassId || classes[0]?.id || "";
                if (!targetClass || !bulkLines.trim()) return;
                void props.onBulkImportStudents(bulkLines, targetClass).then(() => setBulkLines(""));
              }}
            >
              <h3 className="ww-display text-lg text-slate-900">Bulk Import Children</h3>
              <p className="text-xs text-muted-foreground">
                Paste one child display name per line or CSV column. Codes like W-121 are generated
                automatically.
              </p>
              <textarea
                className="min-h-24 w-full rounded-xl border border-input bg-background p-3 text-sm"
                placeholder={"Ananya\nKabir\nDiya"}
                value={bulkLines}
                onChange={(e) => setBulkLines(e.target.value)}
                required
              />
              <select
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                value={bulkClassId || classes[0]?.id || ""}
                onChange={(e) => setBulkClassId(e.target.value)}
                required
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.section ? `(Div ${c.section})` : ""}
                  </option>
                ))}
              </select>
              <Button variant="secondary" className="w-full rounded-xl">
                Import list
              </Button>
            </form>
          </div>

          <div className="ww-panel divide-y divide-border overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/30 px-5 py-3">
              <h3 className="ww-display text-base text-slate-900">
                Students ({visibleStudents.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedClassFilter("all")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    selectedClassFilter === "all"
                      ? "bg-primary text-primary-foreground"
                      : "bg-white text-slate-700"
                  }`}
                >
                  All
                </button>
                {classes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedClassFilter(c.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedClassFilter === c.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-white text-slate-700"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            {visibleStudents.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">
                No students in this selection yet.
              </p>
            ) : (
              visibleStudents.map((student) => {
                const cls = classes.find((c) => c.id === student.class_id);
                return (
                  <div key={student.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div>
                      <p className="font-medium text-slate-900">{student.display_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {student.code} · {cls?.name ?? "Class"}
                        {cls?.section ? ` (Div ${cls.section})` : ""}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={student.active ? "ghost" : "outline"}
                      onClick={() => void props.onToggleStudentActive(student)}
                    >
                      {student.active ? "Archive" : "Restore"}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  if (section === "Games") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={ownerGamesTab === "library" ? "secondary" : "outline"}
              onClick={() => setOwnerGamesTab("library")}
            >
              Game Library (Game Lab Activities)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={ownerGamesTab === "curriculum" ? "secondary" : "outline"}
              onClick={() => setOwnerGamesTab("curriculum")}
            >
              Preschool Source Curriculum & Lesson Plans
            </Button>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
            Principal / Franchisee View (Read-Only): Review syllabus coverage &amp; preview activities.
          </span>
        </div>
        {ownerGamesTab === "library" ? (
          <GameLibrary games={games} language={language} readOnly onPreview={props.onPreviewGame}/>
        ) : (
          <CurriculumPlannerPanel curriculumLevel="Preschool-I" teacherId="owner" language={language} />
        )}
      </div>
    );
  }

  if (section === "Assignments") {
    const publishedGames = games.filter((g) => g.status === "published");
    return (
      <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
        <form
          className="ww-panel h-fit space-y-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            const gid = assignGameId || publishedGames[0]?.id || "";
            const cid = assignClassId || classes[0]?.id || "";
            if (!gid || !cid) return;
            void props.onAddAssignment(gid, cid, assignWeek);
          }}
        >
          <h3 className="font-semibold">Assign activity to a class</h3>
          <select
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={assignClassId || classes[0]?.id || ""}
            onChange={(e) => setAssignClassId(e.target.value)}
          >
            {classes.map((c) => {
              const assignedNames = classTeachers
                .filter((ct) => ct.class_id === c.id)
                .map((ct) => teachers.find((tc) => tc.id === ct.user_id)?.display_name)
                .filter(Boolean)
                .join(", ");
              return (
                <option key={c.id} value={c.id}>
                  {c.name}{assignedNames ? ` — ${assignedNames}` : " (no teacher assigned)"}
                </option>
              );
            })}
          </select>
          <select
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={assignGameId || publishedGames[0]?.id || ""}
            onChange={(e) => setAssignGameId(e.target.value)}
          >
            {publishedGames.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title_en} ({g.topic})
              </option>
            ))}
          </select>
          <label className="block text-xs text-muted-foreground">
            Week starting
            <input
              type="date"
              className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              value={assignWeek}
              onChange={(e) => setAssignWeek(e.target.value)}
              required
            />
          </label>
          <Button className="w-full">
            <Plus /> Assign for week
          </Button>
        </form>

        <div className="ww-panel divide-y divide-border">
          {assignments.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No weekly assignments yet. Assign a published activity to a class and its teacher will
              see it immediately on Teacher Home.
            </div>
          ) : (
            assignments.map((item) => {
              const game = games.find((g) => g.id === item.game_id);
              const cls = classes.find((c) => c.id === item.class_id);
              const assignedNames = classTeachers
                .filter((ct) => ct.class_id === item.class_id)
                .map((ct) => teachers.find((tc) => tc.id === ct.user_id)?.display_name)
                .filter(Boolean)
                .join(", ");
              return (
                <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="font-medium">
                      {game?.title_en ?? "Activity"} → {cls?.name ?? "Class"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Week of {item.week_start}
                      {assignedNames ? ` · Sent to ${assignedNames}` : " · No teacher assigned yet"}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => void props.onDeleteAssignment(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (section === "Devices") {
    const todayStr = new Date().toISOString().slice(0, 10);
    return (
      <div className="space-y-6">
        <form
          className="ww-panel flex flex-wrap gap-3 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void props.onAddDevice(newDeviceLabel, newDeviceType).then(() => setNewDeviceLabel(""));
          }}
        >
          <input
            className="h-11 min-w-48 flex-1 rounded-md border border-input bg-background px-3 text-sm"
            placeholder="Device label (e.g. Tablet 08)"
            value={newDeviceLabel}
            onChange={(e) => setNewDeviceLabel(e.target.value)}
            required
          />
          <select
            className="h-11 rounded-md border border-input bg-background px-3 text-sm"
            value={newDeviceType}
            onChange={(e) => setNewDeviceType(e.target.value)}
          >
            <option value="tablet">Tablet</option>
            <option value="smart_board">Smart board</option>
          </select>
          <Button>
            <Plus /> Add device
          </Button>
        </form>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
          <div className="ww-panel divide-y divide-border">
            {devices.map((device) => (
              <div key={device.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="font-medium">{device.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {device.issue_notes ?? device.device_type}
                  </p>
                </div>
                <select
                  className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                  value={device.status}
                  onChange={(e) =>
                    void props.onUpdateDeviceStatus(
                      device,
                      e.target.value as "available" | "in_use" | "needs_attention",
                    )
                  }
                >
                  <option value="available">Available</option>
                  <option value="in_use">In use</option>
                  <option value="needs_attention">Needs attention</option>
                </select>
              </div>
            ))}
          </div>

          <div className="ww-panel p-5">
            <h3 className="font-semibold">Device routine checklist ({todayStr})</h3>
            <div className="mt-4 space-y-3">
              {ROUTINE_ITEMS.map((item) => {
                const checked = routineChecks.some(
                  (rc) =>
                    rc.routine_period === item.period &&
                    rc.item_key === item.key &&
                    rc.completed_on === todayStr &&
                    rc.completed,
                );
                return (
                  <label
                    key={`${item.period}-${item.key}`}
                    className="flex cursor-pointer items-start gap-3 rounded-md bg-muted/40 p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-primary"
                      checked={checked}
                      onChange={(e) =>
                        void props.onToggleRoutineCheck(item.period, item.key, e.target.checked)
                      }
                    />
                    <span>
                      <strong className="text-xs uppercase text-primary">{item.periodLabel}:</strong>{" "}
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {deviceIssues.length > 0 && (
          <div className="ww-panel divide-y divide-border">
            {deviceIssues.map((issue) => (
              <div key={issue.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-medium">
                    {devices.find((d) => d.id === issue.device_id)?.label ?? "Device"}
                  </p>
                  <p className="text-sm text-muted-foreground">{issue.description}</p>
                </div>
                {issue.status !== "resolved" ? (
                  <Button size="sm" variant="outline" onClick={() => void props.onResolveIssue(issue)}>
                    <CheckCircle2 className="h-4 w-4" /> Mark resolved
                  </Button>
                ) : (
                  <span className="text-xs font-medium text-primary">Resolved</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === "Reports") {
    const byClassData = classes.map((c) => ({
      name: c.name,
      sessions: filteredReportSessions.filter((s) => s.class_id === c.id).length,
    }));
    const byTopicMap = new Map<string, number>();
    for (const s of filteredReportSessions) {
      const g = findGameForSession(s);
      if (g) byTopicMap.set(g.topic, (byTopicMap.get(g.topic) ?? 0) + 1);
    }
    const topicData = Array.from(byTopicMap.entries()).map(([topic, count]) => ({ topic, sessions: count }));
    const teachersNeedingTraining = teachers.filter(
      (teacher) => teacher.is_active && !filteredReportSessions.some((s) => s.teacher_id === teacher.id),
    );
    return (
      <div className="space-y-6">
        <div className="ww-panel flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <BookOpen className="mt-0.5 text-primary" />
            <div>
              <p className="font-semibold">{t.reportDisclaimer}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {filteredReportSessions.length} sessions in selected period
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["7", "30", "all"] as const).map((range) => (
              <Button
                key={range}
                size="sm"
                variant={reportDays === range ? "secondary" : "outline"}
                onClick={() => setReportDays(range)}
              >
                {range === "all" ? "All time" : `Last ${range} days`}
              </Button>
            ))}
            <Button size="sm" onClick={props.onDownloadCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button size="sm" variant="outline" className="ww-no-print" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print PDF
            </Button>
          </div>
        </div>

        <EvidencePipelinePanel
          games={games}
          sessions={filteredReportSessions}
          observations={props.observations ?? []}
          portfolioCount={props.portfolioCount ?? 0}
          language={language}
        />

        {(props.observations?.length ?? 0) > 0 && (
          <section className="ww-panel p-6">
            <h3 className="font-semibold">Recent teacher observations</h3>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {(props.observations ?? []).slice(0, 6).map((obs) => (
                <div key={obs.id} className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
                  <p className="font-medium text-slate-900">{obs.note}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {obs.outcome_code ?? obs.competency_code ?? "Observation"} · {obs.observation_scope ?? "child"} ·{" "}
                    {new Date(obs.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <DomainReports games={games} sessions={filteredReportSessions} classes={classes} language={language}/>
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="ww-panel p-6">
            <h3 className="font-semibold">Sessions by class</h3>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byClassData} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="sessions" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="ww-panel p-6">
            <h3 className="font-semibold">Topic coverage</h3>
            <div className="mt-4 h-60 w-full">
              {topicData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topicData} margin={{ top: 8, right: 8, left: -16, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="topic" tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="sessions" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No sessions in this range.</p>
              )}
            </div>
          </section>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="ww-panel p-5">
            <h3 className="font-semibold">Training follow-up</h3>
            <p className="mt-1 text-xs text-muted-foreground">Active teachers with no sessions in this period:</p>
            {teachersNeedingTraining.length === 0 ? (
              <p className="mt-3 text-sm text-primary">All active teachers have run sessions.</p>
            ) : (
              <ul className="mt-3 space-y-1 text-sm">
                {teachersNeedingTraining.map((teacher) => (
                  <li key={teacher.id}>• {teacher.display_name}</li>
                ))}
              </ul>
            )}
          </section>
          <section className="ww-panel p-5">
            <h3 className="font-semibold">Device faults</h3>
            <p className="mt-1 text-xs text-muted-foreground">Devices currently needing attention:</p>
            <ul className="mt-3 space-y-1 text-sm">
              {devices
                .filter((d) => d.status === "needs_attention")
                .map((d) => (
                  <li key={d.id}>
                    • <strong>{d.label}</strong>: {d.issue_notes ?? "Needs check"}
                  </li>
                ))}
            </ul>
          </section>
        </div>
      </div>
    );
  }

  if (section === "Announcements") {
    return (
      <OwnerAnnouncementsSection
        announcements={props.announcements}
        reads={props.announcementReads}
        teachers={teachers}
        teacherCount={activeTeachers}
        onCreate={props.onCreateAnnouncement}
        onTogglePin={props.onToggleAnnouncementPin}
        onDelete={props.onDeleteAnnouncement}
      />
    );
  }

  if (section === "Settings") {
    return (
      <div className="ww-panel max-w-2xl space-y-5 p-7">
        <form onSubmit={(e) => void props.onSaveSettings(e)} className="space-y-4">
          <h3 className="font-semibold">School profile</h3>
          <label className="block text-sm">
            School name
            <input
              className="mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3"
              value={props.school}
              onChange={(e) => props.setSchool(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm">
            Academic year
            <input
              className="mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3"
              value={props.academicYear}
              onChange={(e) => props.setAcademicYear(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm">
            Data retention period (months)
            <input
              className="mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3"
              type="number"
              min={1}
              max={120}
              value={props.retention}
              onChange={(e) => props.setRetention(Number(e.target.value))}
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              Break reminder (minutes)
              <input
                className="mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3"
                type="number"
                min={3}
                max={30}
                value={props.breakReminderMin}
                onChange={(e) => props.setBreakReminderMin(Number(e.target.value))}
                required
              />
            </label>
            <label className="block text-sm">
              Max session length (minutes)
              <input
                className="mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3"
                type="number"
                min={5}
                max={45}
                value={props.maxSessionMin}
                onChange={(e) => props.setMaxSessionMin(Number(e.target.value))}
                required
              />
            </label>
          </div>
          <Button>Save settings</Button>
        </form>
        <VoiceSettings/>

        <div className="flex flex-wrap gap-3 border-t border-border pt-4">
          <Button variant="outline" onClick={props.onDownloadCsv}>
            <Download className="h-4 w-4" /> Export reports CSV
          </Button>
          <Button variant="outline" onClick={props.onDownloadJsonBackup}>
            <Download className="h-4 w-4" /> Full JSON backup
          </Button>
          {!confirmPurge ? (
            <Button variant="outline" onClick={() => setConfirmPurge(true)}>
              Delete records older than retention
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setConfirmPurge(false);
                  void props.onDeleteOldSessions();
                }}
              >
                Confirm delete
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmPurge(false)}>
                Cancel
              </Button>
            </div>
          )}
        </div>

        <p className="rounded-md bg-muted p-4 text-sm leading-6 text-muted-foreground">
          {t.privacyFooter}
        </p>
      </div>
    );
  }

  return null;
}