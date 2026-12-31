"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Globe,
  LogOut,
  Megaphone,
  MonitorPlay,
  Pin,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameLibrary } from "@/components/games/game-library";
import { DomainReports } from "@/components/games/domain-reports";
import { ChildEvidenceProgress } from "@/components/games/child-evidence-progress";
import {
  ChildPortfolioPanel,
  CurriculumPlannerPanel,
} from "@/components/games/child-portfolio";
import {
  DEFAULT_CURRICULUM_LESSONS,
  LESSON_STEP_META,
  getLessonRecommendationsForClass,
  type CurriculumLevel,
  type LessonPlanRecord,
} from "@/lib/curriculum-data";
import { inferCurriculumForGame } from "@/lib/curriculum-preschool-1";
import { resolveExpandedConfig, TRACE_ALPHABETS } from "@/lib/expanded-games";
import { SKILL_DOMAINS } from "@/lib/game-categories";
import { mergeCatalogGames } from "@/lib/game-library";
import { getThemeById } from "@/lib/theme-library";
import { getTimeGreeting, uiCopy } from "@/lib/i18n";
import type { Language } from "@/lib/i18n";
import type { PlayMode } from "@/lib/play-session";
import {
  GAME_ICONS,
  STICKER_CATALOG,
  type AnnouncementReadRow,
  type AnnouncementRow,
  type AssignmentRow,
  type ClassRow,
  type DeviceRow,
  type GameRow,
  type IssueRow,
  type ObservationRow,
  type SessionRow,
  type SessionStudentRow,
  type StickerRow,
  type StudentGroupRow,
  type StudentRow,
} from "@/components/wonder/shared";

export type TeacherObservationOutcome = "needs_opportunities" | "practising" | "demonstrated";

export type LessonTeachingStatus = "Not Started" | "In Progress" | "Completed";

export function getLessonTeachingStatus(params: {
  lesson: LessonPlanRecord;
  classId: string;
  sessions: readonly SessionRow[];
  games: readonly GameRow[];
}): LessonTeachingStatus {
  const { lesson, classId, sessions, games } = params;
  const matchingGameIds = new Set(
    games.filter((g) => g.slug === lesson.gameSlug).map((g) => g.id),
  );
  const matchingSessions = sessions.filter(
    (s) =>
      (!classId || s.class_id === classId) &&
      (matchingGameIds.has(s.game_id) || s.game_id === `catalog-${lesson.gameSlug}`),
  );
  if (matchingSessions.some((s) => s.completed)) return "Completed";
  if (matchingSessions.length > 0) return "In Progress";
  return "Not Started";
}

export type TeacherViewsProps = {
  section: string;
  setSection: (section: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  userId: string;
  userName: string;
  classes: Array<ClassRow>;
  students: Array<StudentRow>;
  games: Array<GameRow>;
  assignments: Array<AssignmentRow>;
  sessions: Array<SessionRow>;
  sessionStudents: Array<SessionStudentRow>;
  observations: Array<ObservationRow>;
  devices: Array<DeviceRow>;
  deviceIssues: Array<IssueRow>;
  announcements: Array<AnnouncementRow>;
  announcementReads: Array<AnnouncementReadRow>;
  stickers: Array<StickerRow>;
  studentGroups: Array<StudentGroupRow>;
  onPreviewGame: (game: GameRow) => Promise<void>;
  onStartSession: (input: {
    classId: string;
    gameId: string;
    language: Language;
    mode: PlayMode;
    studentIds: Array<string>;
    level: number | "auto";
    rounds: number;
    character: string;
  }) => Promise<void>;
  onResumeSession?: (session: SessionRow) => Promise<void>;
  onCompleteSession?: (sessionId: string) => Promise<void>;
  onSaveObservation?: (input: {
    classId: string;
    sessionId?: string | undefined;
    studentId: string | null;
    outcome: TeacherObservationOutcome;
    lessonTitle: string;
    note: string;
  }) => Promise<void>;
  onSignOut?: () => Promise<void>;
  onLaunchClassroomMode?: (input: {
    classId: string;
    lessonId?: string | undefined;
    gameSlug?: string | undefined;
    lang?: Language | undefined;
  }) => Promise<void>;
  onReportDeviceIssue: (deviceId: string, description: string) => Promise<void>;
  onMarkAnnouncementRead: (announcementId: string) => Promise<void>;
  onCreateStudentGroup: (classId: string, name: string, studentIds: Array<string>) => Promise<void>;
  onDeleteStudentGroup: (id: string) => Promise<void>;
};

const OUTCOME_PILLS: Array<{
  id: TeacherObservationOutcome;
  en: string;
  hi: string;
  cls: string;
}> = [
  {
    id: "needs_opportunities",
    en: "Needs Support",
    hi: "सहयोग आवश्यक",
    cls: "border-amber-300 bg-amber-50 text-amber-900",
  },
  {
    id: "practising",
    en: "Developing",
    hi: "अभ्यास जारी",
    cls: "border-sky-300 bg-sky-50 text-sky-900",
  },
  {
    id: "demonstrated",
    en: "Achieved",
    hi: "सफल अभ्यास",
    cls: "border-emerald-300 bg-emerald-50 text-emerald-900",
  },
];

export function TeacherViews(props: TeacherViewsProps): ReactElement | null {
  const {
    section,
    setSection,
    language,
    setLanguage,
    classes,
    students,
    games,
    sessions,
    sessionStudents,
    observations,
    devices,
    deviceIssues,
  } = props;
  const t = uiCopy[language];

  const publishedGames = useMemo(
    () => mergeCatalogGames(games).filter((g) => g.status === "published"),
    [games],
  );

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? "");
  const [selectedGameId, setSelectedGameId] = useState(publishedGames[0]?.id ?? "");
  const [prepLesson, setPrepLesson] = useState<LessonPlanRecord | null>(null);
  const [level, setLevel] = useState<number | "auto">("auto");
  const [rounds, setRounds] = useState(3);
  const [character, setCharacter] = useState("");
  const [playMode, setPlayMode] = useState<PlayMode>("teacher_led");
  const [selectedStudentIds, setSelectedStudentIds] = useState<Array<string>>([]);

  // Library sub-view inside Lessons & Games (Activities vs Weekly Curriculum Plan)
  const [libraryMode, setLibraryMode] = useState<"games" | "lessons">("games");
  const [quoteIdx, setQuoteIdx] = useState(0);

  // My Classes child drill-down & groups
  const [inspectStudentId, setInspectStudentId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("");
  const [groupClassId, setGroupClassId] = useState(classes[0]?.id ?? "");
  const [groupMemberIds, setGroupMemberIds] = useState<Array<string>>([]);

  // My Sessions review filter & expansion
  const [sessionFilter, setSessionFilter] = useState<"all" | "in_progress" | "completed">("all");
  const [reviewSessionId, setReviewSessionId] = useState<string | null>(null);

  // Quick 10–20s Observation modal (whole class or child, from Home / My Classes / My Sessions)
  const [obsOpen, setObsOpen] = useState(false);
  const [obsClassId, setObsClassId] = useState(classes[0]?.id ?? "");
  const [obsSessionId, setObsSessionId] = useState<string | undefined>(undefined);
  const [obsLessonTitle, setObsLessonTitle] = useState("Classroom Activity");
  const [obsStudentId, setObsStudentId] = useState<string>("");
  const [obsOutcome, setObsOutcome] = useState<TeacherObservationOutcome>("practising");
  const [obsNote, setObsNote] = useState("");
  const [obsSaving, setObsSaving] = useState(false);

  // Optional device issue form inside Profile
  const [issueDeviceId, setIssueDeviceId] = useState("");
  const [issueDescription, setIssueDescription] = useState("");

  const activeClassId = selectedClassId || classes[0]?.id || "";
  const activeClassObj = classes.find((c) => c.id === activeClassId) ?? classes[0];
  const activeClassLevel: CurriculumLevel =
    activeClassObj?.curriculum_level === "Preschool-II" || activeClassObj?.age_group === "4-6"
      ? "Preschool-II"
      : "Preschool-I";
  const classStudents = students.filter((s) => s.class_id === activeClassId && s.active);

  const recommendedLessons = useMemo(
    () => getLessonRecommendationsForClass({ curriculumLevel: activeClassLevel }).slice(0, 3),
    [activeClassLevel],
  );

  const todayFormatted = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(new Date());
    } catch {
      return new Date().toDateString();
    }
  }, [language]);

  function openQuickObs(opts?: {
    classId?: string | undefined;
    sessionId?: string | undefined;
    lessonTitle?: string | undefined;
    studentId?: string | undefined;
  }) {
    setObsClassId(opts?.classId || activeClassId || classes[0]?.id || "");
    setObsSessionId(opts?.sessionId);
    setObsLessonTitle(opts?.lessonTitle || "Classroom Lesson");
    setObsStudentId(opts?.studentId || "");
    setObsOutcome("practising");
    setObsNote("");
    setObsOpen(true);
  }

  async function submitQuickObs() {
    if (!props.onSaveObservation) return;
    setObsSaving(true);
    try {
      await props.onSaveObservation({
        classId: obsClassId || activeClassId,
        sessionId: obsSessionId,
        studentId: obsStudentId || null,
        outcome: obsOutcome,
        lessonTitle: obsLessonTitle,
        note: obsNote,
      });
      setObsOpen(false);
    } finally {
      setObsSaving(false);
    }
  }

  function openLessonPreparation(lesson: LessonPlanRecord) {
    const matched = publishedGames.find((g) => g.slug === lesson.gameSlug);
    if (matched) setSelectedGameId(matched.id);
    setPrepLesson(lesson);
  }

  function renderQuickObsModal(): ReactElement | null {
    if (!obsOpen) return null;
    const modalRoster = students.filter(
      (s) => s.active && (!obsClassId || s.class_id === obsClassId),
    );
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Quick Classroom Observation"
        onClick={() => setObsOpen(false)}
      >
        <div
          className="ww-panel w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="ww-display text-xl text-slate-900">
                {language === "hi" ? "त्वरित कक्षा अवलोकन" : "Quick Classroom Observation"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {language === "hi"
                  ? "पूरी कक्षा या किसी एक बच्चे के लिए सहेजें।"
                  : "Record for the whole class or pick one child (10–20 seconds)."}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setObsOpen(false)}>
              Close
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-600">
              {language === "hi" ? "कक्षा" : "Class"}
              <select
                aria-label="Observation class"
                value={obsClassId}
                onChange={(e) => {
                  setObsClassId(e.target.value);
                  setObsStudentId("");
                }}
                className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-600">
              {language === "hi" ? "बच्चा (वैकल्पिक)" : "Child (optional · defaults to Whole Class)"}
              <select
                aria-label="Observation child"
                value={obsStudentId}
                onChange={(e) => setObsStudentId(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
              >
                <option value="">Whole Class Observation</option>
                {modalRoster.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.display_name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-600">
            {language === "hi" ? "पाठ या गतिविधि" : "Lesson / Activity"}
            <input
              value={obsLessonTitle}
              onChange={(e) => setObsLessonTitle(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
            />
          </label>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">
              {language === "hi" ? "अवलोकन परिणाम" : "Outcome"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {OUTCOME_PILLS.map((pill) => {
                const active = obsOutcome === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setObsOutcome(pill.id)}
                    className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      active
                        ? `${pill.cls} ring-2 ring-slate-900/20`
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {language === "hi" ? pill.hi : pill.en}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block text-xs font-semibold text-slate-600">
            {language === "hi" ? "संक्षिप्त टिप्पणी (वैकल्पिक)" : "Short note (optional)"}
            <textarea
              rows={2}
              value={obsNote}
              onChange={(e) => setObsNote(e.target.value)}
              placeholder="e.g., Children named primary colours aloud and sorted blocks together."
              className="mt-1 w-full rounded-lg border border-input bg-white p-2.5 text-sm text-slate-900"
            />
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => setObsOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={obsSaving}
              onClick={() => void submitQuickObs()}
            >
              <ClipboardCheck className="h-4 w-4" />
              {obsSaving ? "Saving…" : "Save Observation"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Dedicated Lesson Preparation Screen (Step in Daily Flow: Today's Plan -> Open Lesson -> Start Classroom Mode)
  if (prepLesson || section === "Start Session") {
    const activeGame =
      publishedGames.find((g) => g.slug === prepLesson?.gameSlug) ??
      publishedGames.find((g) => g.id === selectedGameId) ??
      publishedGames[0];
    const gid = activeGame?.id ?? "";
    const activeConfig = resolveExpandedConfig(activeGame?.config);
    const curr = activeGame ? inferCurriculumForGame({ slug: activeGame.slug, category: activeGame.category }) : null;

    return (
      <>
        {renderQuickObsModal()}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPrepLesson(null);
                if (section === "Start Session") setSection("Home");
              }}
            >
              <ArrowLeft className="h-4 w-4" /> Back to Today&apos;s Plan
            </Button>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
              {prepLesson
                ? `${prepLesson.curriculumLevel} · ${prepLesson.weekRange}`
                : `${activeClassLevel} · Lesson Prep`}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
            <section className="ww-panel space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {language === "hi" ? "पाठ की तैयारी" : "Lesson Preparation"} · {activeClassObj?.name ?? activeClassLevel}
                </p>
                <h3 className="ww-display mt-1 text-2xl text-slate-900">
                  {prepLesson
                    ? language === "hi"
                      ? prepLesson.titleHi
                      : prepLesson.titleEn
                    : language === "hi"
                      ? activeGame?.title_hi ?? "कक्षा गतिविधि"
                      : activeGame?.title_en ?? "Classroom Activity"}
                </h3>
                <p className="mt-2 text-sm text-slate-700">
                  {prepLesson
                    ? language === "hi"
                      ? prepLesson.learningObjectiveHi
                      : prepLesson.learningObjectiveEn
                    : activeConfig?.tasks[0]?.prompt[language]}
                </p>
              </div>

              {prepLesson && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-sky-50/80 p-4 text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-900">
                      {language === "hi" ? "शिक्षक मार्गदर्शन" : "Teacher Guidance & Materials"}
                    </p>
                    <p className="mt-1 text-slate-800">{prepLesson.teacherPrepEn}</p>
                    <p className="mt-2 text-xs text-sky-900">
                      <strong>Materials:</strong>{" "}
                      {language === "hi" ? prepLesson.handsOnActivityHi : prepLesson.handsOnActivityEn}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/80 p-4 text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                      {language === "hi" ? "कक्षा के चरण" : "Ordered Classroom Steps"}
                    </p>
                    <ol className="mt-1.5 space-y-1 text-xs text-slate-800">
                      {prepLesson.enabledSteps.map((stepKey, idx) => (
                        <li key={stepKey}>
                          <strong>{idx + 1}.</strong>{" "}
                          {language === "hi" ? LESSON_STEP_META[stepKey].hi : LESSON_STEP_META[stepKey].en}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Class
                  <select
                    className="mt-1 h-11 w-full rounded-lg border border-input bg-white px-3 text-sm"
                    value={activeClassId}
                    onChange={(e) => {
                      setSelectedClassId(e.target.value);
                      setSelectedStudentIds([]);
                    }}
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.curriculum_level ?? `Age ${c.age_group}`})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium">
                  Interactive Game
                  <select
                    className="mt-1 h-11 w-full rounded-lg border border-input bg-white px-3 text-sm"
                    value={gid}
                    onChange={(e) => setSelectedGameId(e.target.value)}
                  >
                    {publishedGames.map((g) => (
                      <option key={g.id} value={g.id}>
                        {language === "hi" ? g.title_hi : g.title_en} · {g.est_minutes} min
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block text-xs font-semibold text-slate-600">
                  Classroom Interaction
                  <select
                    className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
                    value={playMode}
                    onChange={(e) => setPlayMode(e.target.value as PlayMode)}
                  >
                    <option value="teacher_led">Whole-Class (Teacher-led)</option>
                    <option value="pairs">Turn-Taking (Pairs)</option>
                    <option value="solo">Individual Turn</option>
                  </select>
                </label>

                <label className="block text-xs font-semibold text-slate-600">
                  Difficulty Level
                  <select
                    className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
                    value={level}
                    onChange={(e) => setLevel(e.target.value === "auto" ? "auto" : Number(e.target.value))}
                  >
                    <option value="auto">Auto-gentle</option>
                    <option value="1">Level 1 · Guided</option>
                    <option value="2">Level 2 · Growing</option>
                    <option value="3">Level 3 · Independent</option>
                  </select>
                </label>

                <label className="block text-xs font-semibold text-slate-600">
                  Rounds
                  <select
                    className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
                    value={rounds}
                    onChange={(e) => setRounds(Number(e.target.value))}
                  >
                    {[3, 5, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} rounds
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {TRACE_ALPHABETS[activeGame?.slug ?? ""] && (
                <label className="block text-xs font-semibold text-slate-600">
                  Letter or pattern focus
                  <select
                    className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900"
                    value={character}
                    onChange={(e) => setCharacter(e.target.value)}
                  >
                    <option value="">Mixed guided letters</option>
                    {(TRACE_ALPHABETS[activeGame?.slug ?? ""] ?? []).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {prepLesson && props.onLaunchClassroomMode && (
                  <Button
                    type="button"
                    size="lg"
                    className="min-h-12 flex-1 bg-emerald-600 text-base text-white hover:bg-emerald-700"
                    onClick={() =>
                      void props.onLaunchClassroomMode?.({
                        classId: activeClassId,
                        lessonId: prepLesson.id,
                        gameSlug: activeGame?.slug ?? prepLesson.gameSlug,
                        lang: language,
                      })
                    }
                  >
                    <MonitorPlay className="h-5 w-5" />
                    {language === "hi" ? "स्मार्ट-बोर्ड क्लासरूम मोड शुरू करें" : "Start Classroom Mode"}
                  </Button>
                )}

                <Button
                  type="button"
                  size="lg"
                  variant={prepLesson ? "outline" : "default"}
                  className="min-h-12 flex-1 text-base"
                  onClick={() => {
                    if (!activeClassId || !gid) return;
                    void props.onStartSession({
                      classId: activeClassId,
                      gameId: gid,
                      language,
                      mode: playMode,
                      studentIds: selectedStudentIds,
                      level,
                      rounds,
                      character,
                    });
                  }}
                >
                  <Play className="h-5 w-5" />
                  {language === "hi" ? "सीधे खेल शुरू करें" : "Launch Game Directly"}
                </Button>
              </div>
            </section>

            <aside className="ww-panel h-fit space-y-4 p-6">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-slate-900">Curriculum Link</h4>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={language === "en" ? "secondary" : "outline"}
                    onClick={() => setLanguage("en")}
                  >
                    English
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={language === "hi" ? "secondary" : "outline"}
                    onClick={() => setLanguage("hi")}
                  >
                    हिन्दी
                  </Button>
                </div>
              </div>

              {curr && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-900">
                  <strong>
                    {curr.curricularGoal} · {curr.competencyCode}
                  </strong>
                  <p className="mt-1">{language === "hi" ? curr.learningObjectiveHi : curr.learningObjectiveEn}</p>
                </div>
              )}

              {activeConfig?.followUp && (
                <div className="rounded-xl bg-amber-50/80 p-3.5 text-xs text-amber-950">
                  <p className="font-bold uppercase tracking-wider">Away-from-screen activity</p>
                  <p className="mt-1">{activeConfig.followUp[language]}</p>
                </div>
              )}

              <div className="rounded-xl border border-border bg-muted/30 p-3.5 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">Whole-Class Teaching Flow</p>
                <p className="mt-1">
                  Open on the smart board, invite children to answer aloud or take turns tapping,
                  then tap <strong>Log Observation</strong> in 10 seconds before finishing.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </>
    );
  }

  // 1. HOME — Today's Plan + Scheduled Lessons + Prominent Start/Continue + Quick Actions
  if (section === "Home") {
    const firstName = (props.userName || "Teacher").split(" ")[0];
    const heroRecommendation = recommendedLessons[0];
    const heroStatus = heroRecommendation
      ? getLessonTeachingStatus({
          lesson: heroRecommendation.lesson,
          classId: activeClassId,
          sessions,
          games,
        })
      : "Not Started";
    const unfinishedSession = sessions.find((s) => !s.completed);

    const TEACHER_QUOTES = [
      {
        titleEn: "Play with purpose. Learning with wonder. Learn for life.",
        titleHi: "उद्देश्य के साथ खेल। आश्चर्य के साथ सीखना। जीवन भर की सीख।",
        subEn: "Every joyful classroom moment plants the seed of curiosity, kindness, and lifelong confidence.",
        subHi: "कक्षा का हर खुशनुमा पल जिज्ञासा, दया और जीवन भर के आत्मविश्वास का बीज बोता है।",
      },
      {
        titleEn: "Little hands, big curiosity — teach with warmth, listen with wonder.",
        titleHi: "नन्हे हाथ, बड़ी जिज्ञासा — प्यार से सिखाएँ, आश्चर्य के साथ सुनें।",
        subEn: "Children remember how a teacher made them feel long after they learn every colour and number.",
        subHi: "बच्चे रंगों और संख्याओं से भी ज़्यादा यह याद रखते हैं कि शिक्षक ने उन्हें कितना अपनापन दिया।",
      },
    ] as const;
    const activeQuote = TEACHER_QUOTES[quoteIdx % TEACHER_QUOTES.length] ?? TEACHER_QUOTES[0];

    return (
      <>
        {renderQuickObsModal()}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          {/* Today's 4-Step Daily Learning Flow */}
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "1",
                title: language === "hi" ? "स्वागत और बातचीत" : "Warm-Up & Circle Time",
                desc:
                  language === "hi"
                    ? "आज की थीम से बच्चों की बात शुरू करें।"
                    : "Greet children, sing a rhyme, and introduce today's theme aloud.",
                action: language === "hi" ? "पाठ योजना देखें" : "Open Lesson Plan",
                onClick: () => {
                  setLibraryMode("lessons");
                  setSection("Lessons & Games");
                },
                cls: "border-t-4 border-t-[#1E325C]",
              },
              {
                step: "2",
                title: language === "hi" ? "गतिविधि शुरू करें" : "Launch Activity",
                desc:
                  language === "hi"
                    ? "उम्र के अनुसार उपयुक्त स्मार्ट-बोर्ड गेम चुनें।"
                    : `Pick a ${activeClassLevel} activity aligned with today's learning goal.`,
                action: language === "hi" ? "गेम लाइब्रेरी" : "Browse Activities",
                onClick: () => {
                  setLibraryMode("games");
                  setSection("Lessons & Games");
                },
                cls: "border-t-4 border-t-teal-600",
              },
              {
                step: "3",
                title: language === "hi" ? "साथ मिलकर खेलें" : "Whole-Class Play",
                desc:
                  language === "hi"
                    ? "बारी-बारी से छूकर, गिनकर और बोलकर सीखें।"
                    : "Guide turns on the board while classmates count, speak, and cheer.",
                action: language === "hi" ? "क्लासरूम शुरू करें" : "Start Classroom",
                onClick: () => {
                  if (heroRecommendation) openLessonPreparation(heroRecommendation.lesson);
                  else setSection("Lessons & Games");
                },
                cls: "border-t-4 border-t-emerald-600",
              },
              {
                step: "4",
                title: language === "hi" ? "10 सेकंड का अवलोकन" : "Quick Observation",
                desc:
                  language === "hi"
                    ? "पूरी कक्षा या किसी बच्चे की प्रगति दर्ज करें।"
                    : "Note Needs Support, Developing, or Achieved in 10 seconds.",
                action: language === "hi" ? "अवलोकन लिखें" : "Log Observation",
                onClick: () => openQuickObs({ classId: activeClassId, lessonTitle: "Daily Learning" }),
                cls: "border-t-4 border-t-amber-500",
              },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={item.onClick}
                className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md ${item.cls}`}
              >
                <div>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-[#1E325C]">
                    {item.step}
                  </span>
                  <h4 className="mt-2.5 text-sm font-bold text-[#1E325C] group-hover:text-teal-700">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                  {item.action} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </section>

          {/* Today's Hero Greeting & Primary Teaching Action */}
          <section className="overflow-hidden rounded-2xl border border-[#1E325C]/15 bg-[#1E325C] text-white shadow-lg">
            <div className="ww-ribbon-bar h-2 w-full" />
            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-200">
                    <span suppressHydrationWarning>{getTimeGreeting(language)}, {firstName}!</span>
                    <span>·</span>
                    <span>{todayFormatted}</span>
                    <button
                      type="button"
                      onClick={() => setQuoteIdx((prev) => (prev + 1) % TEACHER_QUOTES.length)}
                      className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold normal-case text-amber-200 transition-colors hover:bg-white/25"
                    >
                      <Sparkles className="h-3 w-3" /> {language === "hi" ? "अगला विचार" : "Next quote"}
                    </button>
                  </div>
                  <motion.h3
                    key={`q-${quoteIdx}-${language}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="ww-display max-w-2xl text-2xl text-white sm:text-3xl"
                  >
                    “{language === "hi" ? activeQuote.titleHi : activeQuote.titleEn}”
                  </motion.h3>
                  <p className="max-w-2xl text-sm text-sky-100/90">
                    {language === "hi" ? activeQuote.subHi : activeQuote.subEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {classes.length > 0 && (
                    <select
                      aria-label="Active classroom class"
                      value={activeClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="h-11 rounded-xl border border-white/25 bg-white/95 px-3 text-sm font-semibold text-[#1E325C]"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.curriculum_level ?? (c.age_group === "4-6" ? "Preschool-II" : "Preschool-I")})
                        </option>
                      ))}
                    </select>
                  )}

                  {heroRecommendation ? (
                    <Button
                      size="lg"
                      className="h-11 bg-white font-bold text-[#1E325C] hover:bg-sky-50"
                      onClick={() => openLessonPreparation(heroRecommendation.lesson)}
                    >
                      <MonitorPlay className="h-4 w-4" />
                      {heroStatus === "In Progress"
                        ? language === "hi"
                          ? "पाठ जारी रखें"
                          : "Continue Lesson"
                        : language === "hi"
                          ? "पाठ शुरू करें"
                          : "Start Lesson"}
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      className="h-11 bg-white font-bold text-[#1E325C] hover:bg-sky-50"
                      onClick={() => setSection("Lessons & Games")}
                    >
                      <BookOpen className="h-4 w-4" /> Choose a Lesson
                    </Button>
                  )}

                  {unfinishedSession && props.onResumeSession && (
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-11 border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      onClick={() => void props.onResumeSession?.(unfinishedSession)}
                    >
                      <RotateCcw className="h-4 w-4" /> Resume Session
                    </Button>
                  )}
                </div>
              </div>

              {/* Clean Quick Access Strip */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/15 pt-4">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  onClick={() =>
                    void props.onLaunchClassroomMode?.({
                      classId: activeClassId,
                      lessonId: heroRecommendation?.lesson.id,
                      gameSlug: heroRecommendation?.lesson.gameSlug,
                      lang: language,
                    })
                  }
                >
                  <MonitorPlay className="h-3.5 w-3.5" /> Start Smart-Board Mode
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={() => setSection("Lessons & Games")}
              >
                <BookOpen className="h-3.5 w-3.5" /> Lessons & Games
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={() =>
                  openQuickObs({
                    classId: activeClassId,
                    lessonTitle: heroRecommendation?.lesson.titleEn ?? "Today's Lesson",
                  })
                }
              >
                <ClipboardCheck className="h-3.5 w-3.5" /> Quick Observation
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={() => setSection("My Sessions")}
              >
                <CalendarDays className="h-3.5 w-3.5" /> My Sessions
              </Button>
            </div>
            </div>
          </section>

          {/* Today's Scheduled Curriculum Lessons with real statuses */}
          <section className="ww-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="ww-display text-lg">
                  {language === "hi"
                    ? `${activeClassLevel} के लिए अनुशंसित पाठ्यक्रम पाठ`
                    : `Today's Recommended Curriculum Lessons (${activeClassLevel})`}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {activeClassObj
                    ? `${activeClassObj.name} · ${classStudents.length} learners · Matched to documented objectives`
                    : "Matched by class level, competency, and learning objective."}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setLibraryMode("lessons");
                  setSection("Lessons & Games");
                }}
              >
                Browse All Lessons
              </Button>
            </div>

            {recommendedLessons.length > 0 ? (
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {recommendedLessons.map(({ lesson, reasonEn, reasonHi }, idx) => {
                  const status = getLessonTeachingStatus({
                    lesson,
                    classId: activeClassId,
                    sessions,
                    games,
                  });
                  const theme = getThemeById(lesson.themeId);
                  const statusBadge =
                    status === "Completed"
                      ? "bg-emerald-100 text-emerald-800"
                      : status === "In Progress"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-slate-100 text-slate-700";
                  const cardAccents = [
                    "border-t-4 border-t-sky-500 bg-sky-50/40",
                    "border-t-4 border-t-emerald-500 bg-emerald-50/40",
                    "border-t-4 border-t-amber-500 bg-amber-50/40",
                  ] as const;

                  return (
                    <motion.article
                      key={lesson.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06, duration: 0.3 }}
                      whileHover={{ y: -4 }}
                      className={`flex flex-col justify-between rounded-2xl border border-border p-4 shadow-xs transition-shadow hover:shadow-md ${cardAccents[idx % cardAccents.length]}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                            {lesson.isSourcePrescribed ? `Syllabus ${lesson.sourcePage}` : "Game Lab"} · {lesson.outcomeCode}
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge}`}>
                            {status}
                          </span>
                        </div>
                        <h4 className="mt-2.5 font-bold text-slate-900">
                          {language === "hi" ? lesson.titleHi : lesson.titleEn}
                        </h4>
                        <p className="mt-0.5 text-xs font-medium text-indigo-700">
                          {activeClassLevel} · {language === "hi" ? (theme?.hi ?? lesson.themeId) : (theme?.en ?? lesson.themeId)}
                        </p>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          {language === "hi" ? reasonHi : reasonEn}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <Clock className="h-3 w-3" /> {lesson.durationMin} min · {lesson.interactionMode}
                        </span>
                        <Button size="sm" onClick={() => openLessonPreparation(lesson)}>
                          {status === "In Progress" ? "Continue Lesson" : "Open Lesson"}
                        </Button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">No lesson scheduled yet for today.</p>
                <Button className="mt-3" onClick={() => setSection("Lessons & Games")}>
                  Choose a Lesson
                </Button>
              </div>
            )}
          </section>

          {/* Weekly Assigned Activities from Principal / Owner */}
          {props.assignments.length > 0 && (
            <section className="ww-panel border-t-4 border-t-teal-600 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="ww-display flex items-center gap-2 text-lg text-[#1E325C]">
                  <CalendarDays className="h-4 w-4 text-teal-700" />
                  {language === "hi" ? "इस सप्ताह के कार्य" : "Assigned This Week"}
                </h3>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                  {props.assignments.length} {language === "hi" ? "गतिविधि" : "assigned"}
                </span>
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {props.assignments.slice(0, 4).map((item) => {
                  const game = games.find((g) => g.id === item.game_id);
                  const cls = classes.find((c) => c.id === item.class_id);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#1E325C]">
                          {language === "hi" ? game?.title_hi ?? game?.title_en : game?.title_en ?? "Activity"}
                        </p>
                        <p className="text-xs text-slate-600">
                          {cls?.name ?? "Class"} · Week of {item.week_start}
                        </p>
                      </div>
                      {game && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedClassId(item.class_id);
                            setSelectedGameId(game.id);
                            setSection("Start Session");
                          }}
                        >
                          <Play className="h-3.5 w-3.5" /> {language === "hi" ? "शुरू करें" : "Start"}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Optional Owner Announcements & Direct Messages */}
          {props.announcements.length > 0 && (
            <section className="ww-panel p-5">
              <h3 className="ww-display flex items-center gap-2 text-lg">
                <Megaphone className="h-4 w-4 text-primary" /> School Notices &amp; Messages
              </h3>
              <div className="mt-3 space-y-2">
                {props.announcements.slice(0, 4).map((a) => {
                  const isRead = props.announcementReads.some(
                    (r) => r.announcement_id === a.id && r.user_id === props.userId,
                  );
                  const isDirect = a.title.startsWith("[To: ");
                  return (
                    <div key={a.id} className="flex items-start justify-between gap-2 rounded-lg border border-border bg-muted/25 p-3 text-sm">
                      <div>
                        <p className="font-semibold">
                          {a.pinned && <Pin className="mr-1 inline h-3.5 w-3.5 text-amber-600" />}
                          {isDirect && (
                            <span className="mr-1.5 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                              Direct
                            </span>
                          )}
                          {a.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{a.body}</p>
                      </div>
                      {!isRead && (
                        <Button size="sm" variant="outline" onClick={() => void props.onMarkAnnouncementRead(a.id)}>
                          Mark read
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </motion.div>
      </>
    );
  }

  // 2. LESSONS & GAMES — Searchable library + Curriculum Lesson Planner
  if (section === "Lessons & Games" || section === "Game Library" || section === "Weekly Plan") {
    const activeTab = section === "Weekly Plan" ? "lessons" : libraryMode;
    return (
      <>
        {renderQuickObsModal()}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-border bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setLibraryMode("games")}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  activeTab === "games" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {language === "hi" ? "खेल और गतिविधियाँ" : "Interactive Games"}
              </button>
              <button
                type="button"
                onClick={() => setLibraryMode("lessons")}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  activeTab === "lessons" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {language === "hi" ? "साप्ताहिक पाठ्यक्रम पाठ" : "Curriculum Lesson Plans"}
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => openQuickObs({ classId: activeClassId, lessonTitle: "Classroom Activity" })}
            >
              <ClipboardCheck className="h-4 w-4" /> Quick Observation
            </Button>
          </div>

          {activeTab === "lessons" ? (
            <CurriculumPlannerPanel
              curriculumLevel={activeClassLevel}
              teacherId={props.userId}
              language={language}
              onLaunchOnBoard={(lessonId) => {
                const found = DEFAULT_CURRICULUM_LESSONS.find((l) => l.id === lessonId);
                if (found) {
                  openLessonPreparation(found);
                } else {
                  void props.onLaunchClassroomMode?.({
                    classId: activeClassId,
                    lessonId,
                    lang: language,
                  });
                }
              }}
            />
          ) : (
            <GameLibrary
              games={games}
              language={language}
              onPreview={props.onPreviewGame}
              onUse={(game) => {
                setSelectedGameId(game.id);
                setCharacter("");
                const linkedLesson = DEFAULT_CURRICULUM_LESSONS.find((l) => l.gameSlug === game.slug);
                if (linkedLesson) {
                  setPrepLesson(linkedLesson);
                } else {
                  setSection("Start Session");
                }
              }}
            />
          )}
        </div>
      </>
    );
  }

  // 3. MY CLASSES — Assigned Classes, Child Cards + Calm Inline Portfolio/Observations, Small Groups
  if (section === "My Classes" || section === "Students" || section === "Progress") {
    const inspectedStudent = inspectStudentId
      ? students.find((s) => s.id === inspectStudentId)
      : undefined;

    if (inspectedStudent) {
      const studentSessions = sessions.filter((s) =>
        sessionStudents.some((ss) => ss.session_id === s.id && ss.student_id === inspectedStudent.id),
      );
      const studentNotes = observations.filter((o) => o.student_id === inspectedStudent.id);
      const studentStickers = props.stickers.filter((st) => st.student_id === inspectedStudent.id);

      return (
        <>
          {renderQuickObsModal()}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button variant="outline" onClick={() => setInspectStudentId(null)}>
                <ArrowLeft className="h-4 w-4" /> Back to My Classes
              </Button>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    openQuickObs({
                      classId: inspectedStudent.class_id,
                      studentId: inspectedStudent.id,
                      lessonTitle: `${inspectedStudent.display_name} Check-in`,
                    })
                  }
                >
                  <ClipboardCheck className="h-4 w-4" /> Record Observation
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedClassId(inspectedStudent.class_id);
                    setSelectedStudentIds([inspectedStudent.id]);
                    setPlayMode("solo");
                    setSection("Start Session");
                  }}
                >
                  <Play className="h-4 w-4" /> Start Activity
                </Button>
              </div>
            </div>

            <div className="ww-panel flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h3 className="ww-display text-xl">
                  {inspectedStudent.avatar_emoji} {inspectedStudent.display_name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {inspectedStudent.code} · {classes.find((c) => c.id === inspectedStudent.class_id)?.name}
                </p>
              </div>
              <p className="max-w-xl text-xs text-muted-foreground">{t.progressNote}</p>
            </div>

            {studentStickers.length > 0 && (
              <section className="ww-panel p-5">
                <h4 className="text-sm font-semibold">Stickers earned</h4>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {studentStickers.map((st) => {
                    const meta = STICKER_CATALOG.find((c) => c.key === st.sticker_key) ?? STICKER_CATALOG[0];
                    return (
                      <span
                        key={st.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium"
                      >
                        <span>{meta.emoji}</span>
                        {language === "hi" ? meta.hi : meta.en}
                      </span>
                    );
                  })}
                </div>
              </section>
            )}

            <ChildEvidenceProgress
              student={inspectedStudent}
              games={publishedGames}
              sessions={studentSessions}
              observations={studentNotes}
              teacherId={props.userId}
              language={language}
            />

            <ChildPortfolioPanel
              student={inspectedStudent}
              classId={inspectedStudent.class_id}
              teacherId={props.userId}
              language={language}
            />

            <DomainReports games={games} sessions={studentSessions} classes={[]} language={language} />

            <section className="ww-panel p-6">
              <h4 className="font-semibold">Teacher observations</h4>
              <div className="mt-3 space-y-2.5">
                {studentNotes.map((obs) => (
                  <div key={obs.id} className="rounded-lg bg-accent/50 p-3 text-sm">
                    <p>{obs.note}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(obs.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
                {studentNotes.length === 0 && (
                  <p className="text-sm text-muted-foreground">No observation notes yet for this child.</p>
                )}
              </div>
            </section>
          </div>
        </>
      );
    }

    const builderClassId = groupClassId || classes[0]?.id || "";
    const builderStudents = students.filter((s) => s.class_id === builderClassId && s.active);

    return (
      <>
        {renderQuickObsModal()}
        <div className="space-y-6">
          <div className="ww-no-print flex flex-wrap items-center justify-between gap-2">
            <Button
              size="sm"
              onClick={() => openQuickObs({ classId: activeClassId, lessonTitle: "Whole-Class Observation" })}
            >
              <ClipboardCheck className="h-4 w-4" /> Quick Class Observation
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print class summary
            </Button>
          </div>

          {classes.map((cls) => {
            const roster = students.filter((s) => s.class_id === cls.id && s.active);
            const history = sessions.filter((s) => s.class_id === cls.id);
            const completedCount = history.filter((s) => s.completed).length;
            const classObsCount = observations.filter((o) => o.class_id === cls.id).length;
            const latestSession = history[0];
            const classGroups = props.studentGroups.filter((g) => g.class_id === cls.id);
            const levelLabel = cls.curriculum_level ?? (cls.age_group === "4-6" ? "Preschool-II" : "Preschool-I");
            return (
              <section key={cls.id} className="ww-panel overflow-hidden border-t-4 border-t-[#1E325C]">
                <div className="bg-slate-50/70 p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="ww-display text-xl font-bold text-[#1E325C]">{cls.name}</h3>
                        <span className="rounded-full bg-[#1E325C]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1E325C]">
                          {levelLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {latestSession
                          ? `Last taught: ${new Date(latestSession.started_at).toLocaleDateString()}`
                          : "No sessions recorded yet — launch Classroom Mode to begin."}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white"
                        onClick={() => openQuickObs({ classId: cls.id, lessonTitle: `${cls.name} Check-in` })}
                      >
                        <ClipboardCheck className="h-3.5 w-3.5" /> Observe
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white"
                        onClick={() => {
                          setSelectedClassId(cls.id);
                          setSection("Start Session");
                        }}
                      >
                        <Play className="h-3.5 w-3.5" /> Start Lesson
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          void props.onLaunchClassroomMode?.({
                            classId: cls.id,
                            lang: language,
                          })
                        }
                      >
                        <MonitorPlay className="h-3.5 w-3.5" /> Classroom Mode
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2.5 sm:max-w-md">
                    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                      <p className="text-lg font-bold text-[#1E325C]">{roster.length}</p>
                      <p className="text-[10px] font-semibold uppercase text-slate-500">Children</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                      <p className="text-lg font-bold text-teal-700">{completedCount}/{history.length}</p>
                      <p className="text-[10px] font-semibold uppercase text-slate-500">Sessions Done</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                      <p className="text-lg font-bold text-amber-700">{classObsCount}</p>
                      <p className="text-[10px] font-semibold uppercase text-slate-500">Observations</p>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Class Roster (tap a child for progress &amp; portfolio)
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {roster.map((student) => (
                      <button
                        key={student.id}
                        type="button"
                        onClick={() => setInspectStudentId(student.id)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-teal-600 hover:bg-teal-50/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {student.avatar_emoji} {student.display_name}
                          </p>
                          <p className="font-mono text-[11px] font-semibold text-teal-700">
                            {student.code}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                  {roster.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-muted-foreground">
                      No children currently listed in this class.
                    </p>
                  )}

                  {classGroups.length > 0 && (
                    <div className="mt-4 border-t border-border pt-3">
                      <p className="mb-2 text-xs font-semibold text-muted-foreground">Turn-taking groups</p>
                      <div className="flex flex-wrap gap-2">
                        {classGroups.map((grp) => (
                          <div
                            key={grp.id}
                            className="inline-flex items-center gap-2 rounded-lg border border-border bg-accent/50 px-3 py-1.5 text-xs"
                          >
                            <span className="font-semibold">{grp.name}</span>
                            <span className="text-muted-foreground">({grp.student_ids.length})</span>
                            <button
                              type="button"
                              className="font-medium text-primary underline"
                              onClick={() => {
                                setSelectedClassId(cls.id);
                                setSelectedStudentIds(grp.student_ids);
                                setPlayMode("pairs");
                                setSection("Start Session");
                              }}
                            >
                              Use
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${grp.name}`}
                              onClick={() => void props.onDeleteStudentGroup(grp.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}

          {classes.length === 0 && (
            <div className="ww-panel p-8 text-center text-sm text-muted-foreground">
              No classes assigned yet. Ask the school owner to assign your class.
            </div>
          )}

          {classes.length > 0 && (
            <section className="ww-panel ww-no-print p-6">
              <h3 className="ww-display flex items-center gap-2 text-lg">
                <Users className="h-4 w-4 text-primary" /> Turn-taking group helper
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <select
                  value={builderClassId}
                  onChange={(e) => {
                    setGroupClassId(e.target.value);
                    setGroupMemberIds([]);
                  }}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Group name (e.g., Table 1 Turn-Taking)"
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {builderStudents.map((s) => {
                  const picked = groupMemberIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setGroupMemberIds((prev) =>
                          prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id],
                        )
                      }
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        picked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground"
                      }`}
                    >
                      {s.code} · {s.display_name}
                    </button>
                  );
                })}
              </div>
              <Button
                className="mt-4"
                size="sm"
                disabled={!builderClassId || !groupName.trim() || groupMemberIds.length === 0}
                onClick={async () => {
                  await props.onCreateStudentGroup(builderClassId, groupName.trim(), groupMemberIds);
                  setGroupName("");
                  setGroupMemberIds([]);
                }}
              >
                Save group
              </Button>
            </section>
          )}
        </div>
      </>
    );
  }

  // 4. MY SESSIONS — Recent, In Progress, Completed + Continue / Mark Completed / Review
  if (section === "My Sessions") {
    const completedTotal = sessions.filter((s) => s.completed).length;
    const inProgressTotal = sessions.length - completedTotal;
    const filteredSessions = sessions.filter((s) => {
      if (sessionFilter === "completed") return s.completed;
      if (sessionFilter === "in_progress") return !s.completed;
      return true;
    });

    return (
      <>
        {renderQuickObsModal()}
        <div className="space-y-5">
          {/* Calm Learning Flow & Session KPI Strip */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="ww-panel border-t-4 border-t-[#1E325C] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Sessions</p>
              <p className="mt-1 text-2xl font-bold text-[#1E325C]">{sessions.length}</p>
            </div>
            <div className="ww-panel border-t-4 border-t-emerald-600 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Completed</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{completedTotal}</p>
            </div>
            <div className="ww-panel border-t-4 border-t-amber-500 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">In Progress / Observations</p>
              <p className="mt-1 text-2xl font-bold text-amber-700">
                {inProgressTotal} <span className="text-sm font-medium text-slate-500">· {observations.length} notes</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-border bg-white p-1 shadow-xs">
              {(
                [
                  ["all", language === "hi" ? "सभी सत्र" : "All Sessions"],
                  ["in_progress", language === "hi" ? "जारी" : "In Progress"],
                  ["completed", language === "hi" ? "पूर्ण" : "Completed"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSessionFilter(key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    sessionFilter === key ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => openQuickObs({ classId: activeClassId, lessonTitle: "Session Reflection" })}
            >
              <ClipboardCheck className="h-4 w-4" /> Record Observation
            </Button>
          </div>

          <div className="ww-panel divide-y divide-border">
            {filteredSessions.map((s) => {
              const game = games.find((g) => g.id === s.game_id);
              const cls = classes.find((c) => c.id === s.class_id);
              const sessionObs = observations.filter((o) => o.session_id === s.id);
              const isExpanded = reviewSessionId === s.id;
              const title = (language === "hi" ? game?.title_hi : game?.title_en) ?? "Classroom Lesson";

              return (
                <div key={s.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-lg">{GAME_ICONS[game?.slug ?? ""] ?? "🧩"}</span>
                        <p className="font-semibold text-slate-900">{title}</p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            s.completed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {s.completed ? "Completed" : "In Progress"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {cls?.name ?? "Class"} · {new Date(s.started_at).toLocaleDateString()} ·{" "}
                        {s.mode.replace("_", " ")} · {s.language.toUpperCase()} ·{" "}
                        {sessionObs.length} {sessionObs.length === 1 ? "observation" : "observations"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!s.completed && props.onResumeSession && (
                        <Button
                          size="sm"
                          onClick={() => void props.onResumeSession?.(s)}
                        >
                          <Play className="h-3.5 w-3.5" /> Continue
                        </Button>
                      )}
                      {!s.completed && props.onCompleteSession && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => void props.onCompleteSession?.(s.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openQuickObs({
                            classId: s.class_id,
                            sessionId: s.id,
                            lessonTitle: title,
                          })
                        }
                      >
                        <ClipboardCheck className="h-3.5 w-3.5" /> Observe
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setReviewSessionId(isExpanded ? null : s.id)}
                      >
                        {isExpanded ? "Hide" : "Review"}
                      </Button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 rounded-xl bg-muted/35 p-4 text-xs">
                      <p className="font-semibold text-slate-800">Saved session observations</p>
                      {sessionObs.length > 0 ? (
                        <ul className="mt-2 space-y-1.5">
                          {sessionObs.map((obs) => (
                            <li key={obs.id} className="rounded-lg bg-white p-2.5 text-slate-700 shadow-2xs">
                              <span>{obs.note}</span>
                              <span className="ml-2 text-[11px] text-muted-foreground">
                                ({new Date(obs.created_at).toLocaleDateString()})
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-muted-foreground">
                          No observations saved for this session yet. Use &ldquo;Observe&rdquo; to add one.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {filteredSessions.length === 0 && (
              <div className="p-8 text-center text-sm text-muted-foreground">
                {t.noSessions}
                <div className="mt-3">
                  <Button size="sm" onClick={() => setSection("Lessons & Games")}>
                    Choose a Lesson
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // 5. PROFILE — Basic teacher details, language, device report helper, Sign Out
  if (section === "Profile" || section === "Devices") {
    return (
      <>
        {renderQuickObsModal()}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="ww-panel space-y-4 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-800">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h3 className="ww-display text-xl text-slate-900">{props.userName || "Teacher"}</h3>
                <p className="text-xs text-muted-foreground">
                  Preschool Educator · {classes.length} assigned {classes.length === 1 ? "class" : "classes"}
                </p>
              </div>
            </div>

            <div className="grid gap-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between py-1">
                <span className="text-muted-foreground">Display Language</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                >
                  <Globe className="h-3.5 w-3.5" /> {language === "en" ? "Switch to हिन्दी" : "Switch to English"}
                </Button>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-muted-foreground">Sessions Recorded</span>
                <span className="font-semibold">{sessions.length}</span>
              </div>
            </div>

            {props.onSignOut && (
              <div className="border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => void props.onSignOut?.()}
                >
                  <LogOut className="h-4 w-4" /> {t.logout}
                </Button>
              </div>
            )}
          </section>

          {devices.length > 0 && (
            <section className="ww-panel space-y-4 p-6">
              <h3 className="flex items-center gap-2 text-base font-semibold">
                <Wrench className="h-4 w-4 text-muted-foreground" /> Classroom Smart-Board / Tablet Support
              </h3>
              <form
                className="flex flex-col gap-2.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!issueDeviceId || !issueDescription.trim()) return;
                  void props.onReportDeviceIssue(issueDeviceId, issueDescription).then(() => {
                    setIssueDeviceId("");
                    setIssueDescription("");
                  });
                }}
              >
                <select
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={issueDeviceId}
                  onChange={(e) => setIssueDeviceId(e.target.value)}
                  required
                >
                  <option value="">Choose a classroom device</option>
                  {devices.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <input
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  placeholder="Describe any issue (optional)"
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  required
                />
                <Button size="sm" variant="outline">
                  Report device issue
                </Button>
              </form>
              {deviceIssues.length > 0 && (
                <div className="divide-y divide-border rounded-lg border border-border">
                  {deviceIssues.slice(0, 4).map((issue) => (
                    <div key={issue.id} className="flex items-center justify-between px-3 py-2 text-xs">
                      <span>{issue.description}</span>
                      <span className="text-muted-foreground">{issue.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </>
    );
  }

  return null;
}
