"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { BookOpen, CheckCircle2, Megaphone, MonitorPlay, Pin, Play, Printer, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameLibrary } from "@/components/games/game-library";
import { DomainReports } from "@/components/games/domain-reports";
import { ChildEvidenceProgress } from "@/components/games/child-evidence-progress";
import {
  ChildPortfolioPanel,
  CurriculumPlannerPanel,
} from "@/components/games/child-portfolio";
import {
  getLessonRecommendationsForClass,
  type CurriculumLevel,
} from "@/lib/curriculum-data";
import { inferCurriculumForGame } from "@/lib/curriculum-preschool-1";
import { resolveExpandedConfig, TRACE_ALPHABETS } from "@/lib/expanded-games";
import { SKILL_DOMAINS } from "@/lib/game-categories";
import { mergeCatalogGames } from "@/lib/game-library";
import { uiCopy } from "@/lib/i18n";
import type { Language } from "@/lib/i18n";
import type { PlayMode } from "@/lib/play-session";
import {
  GAME_ICONS,
  STICKER_CATALOG,
  WEEKLY_PLAN,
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
  onLaunchClassroomMode?: (input: {
    classId: string;
    lessonId?: string;
    gameSlug?: string;
    lang?: Language;
  }) => Promise<void>;
  onReportDeviceIssue: (deviceId: string, description: string) => Promise<void>;
  onMarkAnnouncementRead: (announcementId: string) => Promise<void>;
  onCreateStudentGroup: (classId: string, name: string, studentIds: Array<string>) => Promise<void>;
  onDeleteStudentGroup: (id: string) => Promise<void>;
};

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
  const [level, setLevel] = useState<number | "auto">("auto");
  const [rounds, setRounds] = useState(3);
  const [character, setCharacter] = useState("");
  const [playMode, setPlayMode] = useState<PlayMode>("teacher_led");
  const [selectedStudentIds, setSelectedStudentIds] = useState<Array<string>>([]);
  const [checkActivity, setCheckActivity] = useState(false);
  const [checkDevice, setCheckDevice] = useState(false);
  const [topicFilter, setTopicFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [maxMinutes, setMaxMinutes] = useState("all");
  const [progressStudentId, setProgressStudentId] = useState(students[0]?.id ?? "");
  const [issueDeviceId, setIssueDeviceId] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [groupName, setGroupName] = useState("");
  const [groupClassId, setGroupClassId] = useState(classes[0]?.id ?? "");
  const [groupMemberIds, setGroupMemberIds] = useState<Array<string>>([]);

  const activeClassId = selectedClassId || classes[0]?.id || "";
  const activeClassObj = classes.find((c) => c.id === activeClassId) ?? classes[0];
  const activeClassLevel: CurriculumLevel =
    activeClassObj?.curriculum_level === "Preschool-II" || activeClassObj?.age_group === "4-6"
      ? "Preschool-II"
      : "Preschool-I";
  const classStudents = students.filter((s) => s.class_id === activeClassId && s.active);
  const todayIdx = Math.min(Math.max(new Date().getDay() - 1, 0), 4);
  const todayPlan = WEEKLY_PLAN[todayIdx] ?? WEEKLY_PLAN[0];
  const recommendedLessons = useMemo(
    () => getLessonRecommendationsForClass({ curriculumLevel: activeClassLevel }).slice(0, 3),
    [activeClassLevel],
  );

  function toggleParticipant(id: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  if (section === "Home") {
    const sessionsMissingNotes = sessions
      .slice(0, 8)
      .filter((s) => !observations.some((o) => o.session_id === s.id));
    const devicesNeedingCheck = devices.filter((d) => d.status === "needs_attention");

    return (
      <div className="space-y-6">
        <div className="ww-child-surface flex flex-wrap items-center justify-between gap-4 rounded-xl p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Hello, {props.userName.split(" ")[0]}! · What should I teach today? ({activeClassObj?.name ?? activeClassLevel})
            </p>
            <h3 className="ww-display mt-1 text-2xl">
              {language === "hi" ? todayPlan.onScreenHi : todayPlan.onScreen}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Away from screen: {language === "hi" ? todayPlan.offScreenHi : todayPlan.offScreen}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {classes.length > 0 && (
              <select
                aria-label="Active classroom class"
                value={activeClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="h-11 rounded-lg border border-input bg-white px-3 text-sm font-semibold"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.curriculum_level ?? (c.age_group === "4-6" ? "Preschool-II" : "Preschool-I")})
                  </option>
                ))}
              </select>
            )}
            <Button
              size="lg"
              onClick={() =>
                void props.onLaunchClassroomMode?.({
                  classId: activeClassId,
                  lang: language,
                })
              }
            >
              <MonitorPlay className="h-4 w-4" /> Start Smart-Board Mode
            </Button>
            <Button size="lg" variant="outline" onClick={() => setSection("Start Session")}>
              <Play /> {t.startSession}
            </Button>
          </div>
        </div>

        {/* Curriculum-Driven Lesson Recommendations (objective-matched, never title-only) */}
        <section className="ww-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="ww-display text-lg">
                {language === "hi"
                  ? `${activeClassLevel} के लिए अनुशंसित पाठ्यक्रम पाठ`
                  : `Today's Recommended Curriculum Lessons (${activeClassLevel})`}
              </h3>
              <p className="text-xs text-muted-foreground">
                Matched by class level, competency, and learning objective — includes hands-on off-screen prompts.
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setSection("Weekly Plan")}>
              Open Full 42-Week Planner
            </Button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {recommendedLessons.map(({ lesson, reasonEn, reasonHi }) => (
              <article key={lesson.id} className="flex flex-col justify-between rounded-xl border border-border bg-white p-4">
                <div>
                  <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                    {lesson.isSourcePrescribed ? `SCERT ${lesson.sourcePage}` : "Game Lab Lesson"} · {lesson.outcomeCode}
                  </span>
                  <h4 className="mt-2 font-bold text-slate-900">
                    {language === "hi" ? lesson.titleHi : lesson.titleEn}
                  </h4>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {language === "hi" ? reasonHi : reasonEn}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-[11px] font-medium text-slate-500">
                    {lesson.durationMin} min · {lesson.interactionMode}
                  </span>
                  <Button
                    size="sm"
                    onClick={() =>
                      void props.onLaunchClassroomMode?.({
                        classId: activeClassId,
                        lessonId: lesson.id,
                        gameSlug: lesson.gameSlug,
                        lang: language,
                      })
                    }
                  >
                    <MonitorPlay className="mr-1 h-3.5 w-3.5" /> Teach on Board
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {WEEKLY_PLAN.map((item, idx) => (
            <div
              key={item.day}
              className={`min-w-[120px] flex-1 rounded-lg border px-3 py-2 text-xs ${
                idx === todayIdx
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground"
              }`}
            >
              <p className="font-bold">{language === "hi" ? item.dayHi : item.day}</p>
              <p className={idx === todayIdx ? "opacity-90" : "text-muted-foreground"}>
                {language === "hi" ? item.themeHi : item.theme}
              </p>
            </div>
          ))}
        </div>

        {(props.announcements.length > 0 || sessionsMissingNotes.length > 0 || devicesNeedingCheck.length > 0) && (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="ww-panel p-5">
              <h3 className="ww-display flex items-center gap-2 text-lg">
                <Megaphone className="h-4 w-4 text-primary" /> Announcements from Owner
              </h3>
              <div className="mt-3 space-y-2">
                {props.announcements.slice(0, 3).map((a) => {
                  const isRead = props.announcementReads.some(
                    (r) => r.announcement_id === a.id && r.user_id === props.userId,
                  );
                  return (
                    <div key={a.id} className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">
                            {a.pinned && <Pin className="mr-1 inline h-3.5 w-3.5 text-secondary-foreground" />}
                            {a.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{a.body}</p>
                        </div>
                        {!isRead ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void props.onMarkAnnouncementRead(a.id)}
                          >
                            Mark read
                          </Button>
                        ) : (
                          <span className="text-xs font-medium text-primary">Read ✓</span>
                        )}
                      </div>
                    </div>
                  );
                })}
                {props.announcements.length === 0 && (
                  <p className="text-sm text-muted-foreground">No school announcements right now.</p>
                )}
              </div>
            </section>

            <section className="ww-panel p-5">
              <h3 className="ww-display text-lg">Pending to-dos & devices</h3>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between rounded-lg bg-accent/50 px-3 py-2">
                  <span>Sessions without an observation note</span>
                  <strong>{sessionsMissingNotes.length}</strong>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-secondary/40 px-3 py-2">
                  <span>Tablets needing attention</span>
                  <strong>{devicesNeedingCheck.length}</strong>
                </div>
                <p className="pt-1 text-xs text-muted-foreground">
                  Next-step reminder: {t.teachingReminder}
                </p>
              </div>
            </section>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="ww-panel p-6">
            <h3 className="text-lg font-semibold">My assigned classes</h3>
            <div className="mt-4 divide-y divide-border">
              {classes.map((cls) => (
                <div key={cls.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{cls.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Age {cls.age_group} · {students.filter((s) => s.class_id === cls.id && s.active).length} children
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedClassId(cls.id);
                      setSection("Start Session");
                    }}
                  >
                    Prepare session
                  </Button>
                </div>
              ))}
              {classes.length === 0 && (
                <p className="py-4 text-sm text-muted-foreground">
                  No classes assigned yet. Ask the school owner to assign your class.
                </p>
              )}
            </div>
          </section>

          <section className="ww-panel p-6">
            <h3 className="text-lg font-semibold">Recent sessions</h3>
            <div className="mt-4 divide-y divide-border">
              {sessions.slice(0, 5).map((s) => {
                const game = games.find((g) => g.id === s.game_id);
                const cls = classes.find((c) => c.id === s.class_id);
                return (
                  <div key={s.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-medium">
                        {language === "hi" ? game?.title_hi : game?.title_en}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {cls?.name} · {s.mode.replace("_", " ")} · {s.language.toUpperCase()}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(s.started_at).toLocaleDateString()}
                    </span>
                  </div>
                );
              })}
              {sessions.length === 0 && (
                <p className="py-4 text-sm text-muted-foreground">{t.noSessions}</p>
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (section === "My Classes") {
    const builderClassId = groupClassId || classes[0]?.id || "";
    const builderStudents = students.filter((s) => s.class_id === builderClassId && s.active);

    return (
      <div className="space-y-6">
        <div className="ww-no-print flex justify-end">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print class summary
          </Button>
        </div>
        {classes.map((cls) => {
          const roster = students.filter((s) => s.class_id === cls.id && s.active);
          const history = sessions.filter((s) => s.class_id === cls.id);
          const classGroups = props.studentGroups.filter((g) => g.class_id === cls.id);
          return (
            <section key={cls.id} className="ww-panel p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">{cls.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    Age {cls.age_group} · {roster.length} children · {history.length} past sessions
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedClassId(cls.id);
                    setSection("Start Session");
                  }}
                >
                  <Play /> Start session
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {roster.map((student) => (
                  <span
                    key={student.id}
                    className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs"
                  >
                    {student.avatar_emoji} {student.code} · {student.display_name}
                  </span>
                ))}
              </div>
              {classGroups.length > 0 && (
                <div className="mt-4 border-t border-border pt-3">
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">Small groups</p>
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
            </section>
          );
        })}

        <section className="ww-panel ww-no-print p-6">
          <h3 className="ww-display flex items-center gap-2 text-lg">
            <Users className="h-4 w-4 text-primary" /> Group builder (for pairs or turns)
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
              placeholder="Group name (e.g., Sunflowers Pair)"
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
            Save small group
          </Button>
        </section>
      </div>
    );
  }

  if (section === "Students") {
    return (
      <div className="ww-panel divide-y divide-border">
        {students
          .filter((s) => s.active)
          .map((student) => (
            <div key={student.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-medium">{student.display_name}</p>
                <p className="text-xs text-muted-foreground">
                  {student.code} · {classes.find((c) => c.id === student.class_id)?.name}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setProgressStudentId(student.id);
                    setSection("Progress");
                  }}
                >
                  Timeline
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedClassId(student.class_id);
                    setSelectedStudentIds([student.id]);
                    setPlayMode("solo");
                    setSection("Start Session");
                  }}
                >
                  Start solo
                </Button>
              </div>
            </div>
          ))}
      </div>
    );
  }

  if (section === "Game Library") {
    return <GameLibrary games={games} language={language} onPreview={props.onPreviewGame} onUse={game=>{setSelectedGameId(game.id);setCharacter("");setSection("Start Session");}}/>;
  }

  if (section === "Start Session") {
    const gid = selectedGameId || publishedGames[0]?.id || "";
    return (
      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <form
          className="ww-panel space-y-5 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (!activeClassId || !gid) return;
            void props.onStartSession({
              classId: activeClassId,
              gameId: gid,
              language,
              mode: playMode,
              studentIds: selectedStudentIds,
              level, rounds, character,
            });
          }}
        >
          <label className="block text-sm font-medium">
            Class
            <select
              className="mt-1.5 h-12 w-full rounded-md border border-input bg-background px-3"
              value={activeClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value);
                setSelectedStudentIds([]);
              }}
              required
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Age {c.age_group})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium">
            Published activity
            <select
              className="mt-1.5 h-12 w-full rounded-md border border-input bg-background px-3"
              value={gid}
              onChange={(e) => setSelectedGameId(e.target.value)}
              required
            >
              {publishedGames.map((g) => (
                <option key={g.id} value={g.id}>
                  {language === "hi" ? g.title_hi : g.title_en} · {g.est_minutes} min
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label>Difficulty<select className="game-field" value={level} onChange={e=>setLevel(e.target.value==="auto"?"auto":Number(e.target.value))}><option value="auto">Auto-gentle</option><option value="1">1 · Guided</option><option value="2">2 · Growing</option><option value="3">3 · Independent</option></select></label>
            <label>Rounds<select className="game-field" value={rounds} onChange={e=>setRounds(Number(e.target.value))}>{[3,5,8].map(n=><option key={n} value={n}>{n} rounds</option>)}</select></label>
            {TRACE_ALPHABETS[games.find(g=>g.id===gid)?.slug??""]&&<label>Character or pattern<select className="game-field" value={character} onChange={e=>setCharacter(e.target.value)}><option value="">A little of each</option>{(TRACE_ALPHABETS[games.find(g=>g.id===gid)?.slug??""]??[]).map(c=><option key={c}>{c}</option>)}</select></label>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium">Session mode</p>
              <div className="mt-2 flex gap-2">
                {(
                  [
                    ["teacher_led", "Shared Classroom Display (Teacher-led)"],
                    ["pairs", "Pairs"],
                    ["solo", "Solo"],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    type="button"
                    size="sm"
                    variant={playMode === value ? "secondary" : "outline"}
                    onClick={() => setPlayMode(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Activity language</p>
              <div className="mt-2 flex gap-2">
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
          </div>

          <div>
            <p className="text-sm font-medium">Select child or group (optional)</p>
            <div className="mt-2 flex max-h-32 flex-wrap gap-2 overflow-y-auto">
              {classStudents.map((s) => {
                const picked = selectedStudentIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleParticipant(s.id)}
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
          </div>

          <div className="space-y-2 rounded-lg bg-muted/50 p-4 text-sm">
            <p className="font-semibold">Pre-session checklist</p>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={checkActivity}
                onChange={(e) => setCheckActivity(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Choose class and activity
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={checkDevice}
                onChange={(e) => setCheckDevice(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Check tablet battery and gentle volume
            </label>
          </div>

          <Button className="h-12 w-full text-base">
            <Play /> Launch Child Learning Zone
          </Button>
        </form>

        <aside className="ww-panel h-fit space-y-4 p-6">
          <h3 className="font-semibold">Learning goal</h3>
          <p className="text-sm">{resolveExpandedConfig(games.find(g=>g.id===gid)?.config)?.tasks[0]?.prompt[language]}</p>
          {(() => {
            const g = publishedGames.find((x) => x.id === gid);
            if (!g) return null;
            const curr = inferCurriculumForGame({ slug: g.slug, category: g.category });
            return (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-900">
                <strong>Preschool-I Alignment: {curr.curricularGoal} · {curr.competencyCode}</strong>
                <p className="mt-0.5">{language === "hi" ? curr.learningObjectiveHi : curr.learningObjectiveEn}</p>
              </div>
            );
          })()}
          <p className="text-xs text-muted-foreground">{resolveExpandedConfig(games.find(g=>g.id===gid)?.config)?.followUp[language]}</p>
          <h3 className="font-semibold">Teaching-flow guide</h3>
          <ol className="space-y-2 text-sm text-muted-foreground">
            <li>
              <strong className="text-foreground">1. Before:</strong> Check battery, volume, and seating.
            </li>
            <li>
              <strong className="text-foreground">2. Introduce:</strong> Name today&apos;s picture or sound aloud.
            </li>
            <li>
              <strong className="text-foreground">3. Play:</strong> Stay beside the child for ~5–15 minutes.
            </li>
            <li>
              <strong className="text-foreground">4. Talk:</strong> Connect the activity to real objects.
            </li>
            <li>
              <strong className="text-foreground">5. Record:</strong> Add one kind observation note at the end.
            </li>
          </ol>
          <div className="rounded-lg bg-accent p-4 text-sm font-medium text-accent-foreground">
            <CheckCircle2 className="mb-1 h-4 w-4 text-primary" />
            {t.teachingReminder}
          </div>
        </aside>
      </div>
    );
  }

  if (section === "Progress") {
    const activeStudentId = progressStudentId || students[0]?.id || "";
    const studentSessions = sessions.filter((s) =>
      sessionStudents.some((ss) => ss.session_id === s.id && ss.student_id === activeStudentId),
    );
    const studentNotes = observations.filter((o) => o.student_id === activeStudentId);
    const studentStickers = props.stickers.filter((st) => st.student_id === activeStudentId);
    return (
      <div className="space-y-6">
        {studentStickers.length > 0 && (
          <section className="ww-panel p-5">
            <h3 className="text-sm font-semibold">Sticker book collection (calm celebration, no rankings)</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {studentStickers.map((st) => {
                const meta = STICKER_CATALOG.find((c) => c.key === st.sticker_key) ?? STICKER_CATALOG[0];
                return (
                  <span
                    key={st.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
                  >
                    <span className="text-base">{meta.emoji}</span>
                    {language === "hi" ? meta.hi : meta.en}
                  </span>
                );
              })}
            </div>
          </section>
        )}
        <div className="ww-panel flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <BookOpen className="mt-0.5 text-primary" />
            <p className="max-w-2xl text-sm text-muted-foreground">{t.progressNote}</p>
          </div>
          <select
            className="h-11 rounded-md border border-input bg-background px-3 text-sm"
            value={activeStudentId}
            onChange={(e) => setProgressStudentId(e.target.value)}
            aria-label="Choose child"
          >
            {students
              .filter((s) => s.active)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} · {s.display_name}
                </option>
              ))}
          </select>
        </div>

        <ChildEvidenceProgress
          student={students.find((s) => s.id === activeStudentId)}
          games={publishedGames}
          sessions={studentSessions}
          observations={studentNotes}
          teacherId={props.userId}
          language={language}
        />

        <ChildPortfolioPanel
          student={students.find((s) => s.id === activeStudentId)}
          classId={students.find((s) => s.id === activeStudentId)?.class_id ?? activeClassId}
          teacherId={props.userId}
          language={language}
        />

        <DomainReports games={games} sessions={studentSessions} classes={[]} language={language}/>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="ww-panel p-6">
            <h3 className="font-semibold">Activity timeline</h3>
            <div className="mt-4 space-y-3">
              {studentSessions.map((s) => {
                const game = games.find((g) => g.id === s.game_id);
                return (
                  <div key={s.id} className="rounded-md bg-muted/50 p-3 text-sm">
                    <p className="font-medium">
                      {GAME_ICONS[game?.slug ?? ""] ?? "🧩"} {game?.title_en ?? "Activity"}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-1 text-xs">{game?.skill_domains.map(d=><span key={d}>{SKILL_DOMAINS.find(x=>x.id===d)?.icon} {SKILL_DOMAINS.find(x=>x.id===d)?.[language]}</span>)}</div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(s.started_at).toLocaleDateString()} · {s.completed ? "Completed" : "In progress"} ·{" "}
                      {s.language.toUpperCase()}
                    </p>
                  </div>
                );
              })}
              {studentSessions.length === 0 && (
                <p className="text-sm text-muted-foreground">No recorded sessions for this child yet.</p>
              )}
            </div>
          </section>

          <section className="ww-panel p-6">
            <h3 className="font-semibold">Teacher observations</h3>
            <div className="mt-4 space-y-3">
              {studentNotes.map((obs) => (
                <div key={obs.id} className="rounded-md bg-accent/50 p-3 text-sm">
                  <p>{obs.note}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(obs.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {studentNotes.length === 0 && (
                <p className="text-sm text-muted-foreground">No observation notes yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (section === "Weekly Plan") {
    return (
      <CurriculumPlannerPanel
        curriculumLevel={activeClassLevel}
        teacherId={props.userId}
        language={language}
        onLaunchOnBoard={(lessonId) =>
          void props.onLaunchClassroomMode?.({
            classId: activeClassId,
            lessonId,
            lang: language,
          })
        }
      />
    );
  }

  if (section === "Devices") {
    return (
      <div className="space-y-6">
        <form
          className="ww-panel flex flex-wrap gap-3 p-5"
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
            className="h-11 min-w-48 flex-1 rounded-md border border-input bg-background px-3 text-sm"
            value={issueDeviceId}
            onChange={(e) => setIssueDeviceId(e.target.value)}
            required
          >
            <option value="">Choose a device</option>
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <input
            className="h-11 min-w-48 flex-[2] rounded-md border border-input bg-background px-3 text-sm"
            placeholder="Describe the issue (e.g. Charging fault)"
            value={issueDescription}
            onChange={(e) => setIssueDescription(e.target.value)}
            required
          />
          <Button>Report issue</Button>
        </form>

        <div className="ww-panel divide-y divide-border">
          {devices.map((d) => (
            <div key={d.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <span>{d.label}</span>
              <span className={d.status === "needs_attention" ? "text-destructive" : "text-primary"}>
                {d.status.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>

        {deviceIssues.length > 0 && (
          <div className="ww-panel divide-y divide-border">
            {deviceIssues.map((issue) => (
              <div key={issue.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{issue.description}</span>
                <span className="text-xs text-muted-foreground">{issue.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
}