"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement } from "react";
import {
  BookOpen,
  Calendar,
  FileImage,
  FolderOpen,
  Layers,
  MonitorPlay,
  Plus,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import type {
  GameRow,
  ObservationRow,
  PortfolioRow,
  SessionRow,
  StudentRow,
} from "@/components/wonder/shared";
import {
  ANNUAL_ACTIVITY_PLANNER,
  computeEvidencePipelineStages,
  DEFAULT_CURRICULUM_LESSONS,
  NIPUN_DEVELOPMENTAL_GOALS,
  PRESCHOOL_1_DAILY_SCHEDULE,
  PRESCHOOL_1_OUTCOMES,
  PRESCHOOL_LEVEL_DIFFS,
  type CurriculumLevel,
  type InteractionMode,
  type LessonPlanRecord,
} from "@/lib/curriculum-data";
import { CURRICULUM_THEMES } from "@/lib/theme-library";
import type { Language } from "@/lib/i18n";

export function EvidencePipelinePanel({
  games,
  sessions,
  observations,
  portfolioCount,
  lessonPlans = DEFAULT_CURRICULUM_LESSONS,
  language,
}: {
  games: readonly GameRow[];
  sessions: readonly SessionRow[];
  observations: readonly ObservationRow[];
  portfolioCount: number;
  lessonPlans?: readonly LessonPlanRecord[];
  language: Language;
}): ReactElement {
  const mappedOutcomes = new Set(PRESCHOOL_1_OUTCOMES.map((o) => o.code)).size;
  const stages = computeEvidencePipelineStages({
    mappedOutcomeCount: mappedOutcomes,
    lessonPlans,
    sessions: sessions.map((s) => ({
      completed: s.completed,
      gameSlug: games.find((g) => g.id === s.game_id)?.slug ?? "",
      accuracyPct: s.completed ? 85 : 40,
    })),
    observations: observations.map((o) => ({
      status: o.status as
        | "introduced"
        | "practising"
        | "demonstrated"
        | "needs_opportunities"
        | "not_observed"
        | undefined,
      rating: o.rating ?? undefined,
      note: o.note,
    })),
    portfolioCount,
  });

  const stageCards = [
    { step: "1", labelEn: "Outcomes Mapped", labelHi: "परिणाम मैप किए गए", value: stages.totalOutcomesMappedToGames, tone: "bg-slate-50 border-slate-200" },
    { step: "2", labelEn: "Planned in Lessons", labelHi: "पाठ योजना में शामिल", value: stages.outcomesPlannedInLessons, tone: "bg-sky-50 border-sky-200" },
    { step: "3", labelEn: "Presented in Class", labelHi: "कक्षा में प्रस्तुत सत्र", value: stages.lessonsPresentedInClassroom, tone: "bg-indigo-50 border-indigo-200" },
    { step: "4", labelEn: "Participation Recorded", labelHi: "सक्रिय सहभागिता", value: stages.sessionsWithParticipationRecorded, tone: "bg-amber-50 border-amber-200" },
    { step: "5", labelEn: "Teacher Evidence Logged", labelHi: "अवलोकन व पोर्टफोलियो", value: stages.observationsOrPortfoliosRecorded, tone: "bg-teal-50 border-teal-200" },
    { step: "6", labelEn: "Assessment Updated", labelHi: "शिक्षक मूल्यांकन अद्यतन", value: stages.outcomesDemonstratedByTeacher, tone: "bg-emerald-50 border-emerald-200" },
  ];

  return (
    <section className="ww-panel space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="ww-display flex items-center gap-2 text-xl">
            <Layers className="h-5 w-5 text-indigo-600" />
            {language === "hi"
              ? "साक्ष्य-आधारित 6-चरणीय प्रगति रिपोर्ट"
              : "6-Stage Evidence Pipeline (Never Score = Mastery)"}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {language === "hi"
              ? "खेल खेलना मात्र दक्षता नहीं है — शिक्षक अवलोकन और पोर्टफोलियो साक्ष्य अलग दर्ज होते हैं।"
              : "Distinguishes outcome mapping, lesson planning, classroom presentation, participation, teacher evidence, and assessment."}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["HW", "EC", "IL"] as const).map((g) => (
            <Badge key={g} variant="outline" className="text-xs">
              {NIPUN_DEVELOPMENTAL_GOALS[g].code}: {NIPUN_DEVELOPMENTAL_GOALS[g].goals.join(", ")}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {stageCards.map((c) => (
          <div key={c.step} className={`rounded-xl border p-3.5 ${c.tone}`}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Stage {c.step}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{c.value}</p>
            <p className="mt-0.5 text-xs font-medium text-slate-700">
              {language === "hi" ? c.labelHi : c.labelEn}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CurriculumPlannerPanel({
  curriculumLevel,
  teacherId,
  language,
  onLaunchOnBoard,
  allowCreateCustom = true,
}: {
  curriculumLevel: CurriculumLevel;
  teacherId: string;
  language: Language;
  onLaunchOnBoard?: (lessonId: string) => void;
  allowCreateCustom?: boolean;
}): ReactElement {
  const [quarterFilter, setQuarterFilter] = useState<"ALL" | "Q1" | "Q2" | "Q3">("ALL");
  const [viewTab, setViewTab] = useState<"planner" | "schedule" | "levels" | "custom">("planner");
  const [customLessons, setCustomLessons] = useState<LessonPlanRecord[]>([]);
  const [newTitleEn, setNewTitleEn] = useState("");
  const [newTitleHi, setNewTitleHi] = useState("");
  const [newThemeId, setNewThemeId] = useState("colours");
  const [newOutcomeCode, setNewOutcomeCode] = useState("C-2.1(1)");
  const [newObjEn, setNewObjEn] = useState("");
  const [newHandsOn, setNewHandsOn] = useState("");
  const [newGameSlug, setNewGameSlug] = useState("color-match-sort");
  const [newMode, setNewMode] = useState<InteractionMode>("both");
  const [savingLesson, setSavingLesson] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const local = JSON.parse(localStorage.getItem("wonder-custom-lesson-plans") ?? "[]") as LessonPlanRecord[];
        if (active && Array.isArray(local)) setCustomLessons(local);
      } catch {
        // Ignore storage error
      }
      if (!navigator.onLine) return;
      const { data } = await supabase
        .from("curriculum_lesson_plans")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(40);
      if (active && data && data.length > 0) {
        setCustomLessons(
          data.map((r) => ({
            id: r.id,
            curriculumLevel: (r.curriculum_level === "Preschool-II" ? "Preschool-II" : "Preschool-I"),
            weekRange: r.week_range,
            sourceDoc: r.source_doc,
            sourcePage: r.source_page,
            isSourcePrescribed: r.is_source_prescribed,
            developmentalGoal: (r.developmental_goal === "HW" || r.developmental_goal === "EC" ? r.developmental_goal : "IL"),
            curricularGoal: r.curricular_goal as LessonPlanRecord["curricularGoal"],
            competencyCode: r.competency_code,
            outcomeCode: r.outcome_code,
            themeId: r.theme_id,
            titleEn: r.title_en,
            titleHi: r.title_hi,
            learningObjectiveEn: r.learning_objective_en,
            learningObjectiveHi: r.learning_objective_hi,
            materialsEn: r.materials,
            teacherPrepEn: r.teacher_prep,
            introPromptEn: r.intro_prompt_en,
            introPromptHi: r.intro_prompt_hi,
            handsOnActivityEn: r.hands_on_activity_en,
            handsOnActivityHi: r.hands_on_activity_hi,
            recapQuestionEn: r.recap_question_en,
            recapQuestionHi: r.recap_question_hi,
            observationGuidanceEn: r.observation_guidance_en,
            durationMin: r.duration_min,
            language: (r.language === "en" || r.language === "hi" ? r.language : "bilingual"),
            interactionMode: (r.interaction_mode === "teacher-led" || r.interaction_mode === "touchscreen" ? r.interaction_mode : "both"),
            gameSlug: r.game_slug,
            enabledSteps: DEFAULT_CURRICULUM_LESSONS[0]!.enabledSteps,
          })),
        );
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredPlanner = useMemo(
    () =>
      quarterFilter === "ALL"
        ? ANNUAL_ACTIVITY_PLANNER
        : ANNUAL_ACTIVITY_PLANNER.filter((b) => b.quarter === quarterFilter),
    [quarterFilter],
  );

  async function handleSaveCustomLesson() {
    if (!newTitleEn.trim() || !newObjEn.trim()) return;
    setSavingLesson(true);
    const outcome = PRESCHOOL_1_OUTCOMES.find((o) => o.code === newOutcomeCode) ?? PRESCHOOL_1_OUTCOMES[0]!;
    const newRecord: LessonPlanRecord = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `lesson-${Date.now()}`,
      curriculumLevel,
      weekRange: "School Custom Week",
      sourceDoc: "School Custom Plan (Adapted from SCERT Framework)",
      sourcePage: "Custom",
      isSourcePrescribed: false,
      developmentalGoal: outcome.nipunGoal,
      curricularGoal: outcome.goalCode,
      competencyCode: outcome.competencyCode,
      outcomeCode: outcome.code,
      themeId: newThemeId,
      titleEn: newTitleEn.trim(),
      titleHi: newTitleHi.trim() || newTitleEn.trim(),
      learningObjectiveEn: newObjEn.trim(),
      learningObjectiveHi: newObjEn.trim(),
      materialsEn: "Classroom objects + Smart Board",
      teacherPrepEn: "Prepare physical concrete objects before launching game.",
      introPromptEn: newObjEn.trim(),
      introPromptHi: newObjEn.trim(),
      handsOnActivityEn: newHandsOn.trim() || "Hands-on group circle recap with physical objects.",
      handsOnActivityHi: newHandsOn.trim() || "कक्षा की वस्तुओं से सामूहिक अभ्यास।",
      recapQuestionEn: "Let's name one thing we noticed today!",
      recapQuestionHi: "आज हमने क्या नया सीखा?",
      observationGuidanceEn: "Record whole-class participation and notable child strategies.",
      durationMin: 25,
      language: "bilingual",
      interactionMode: newMode,
      gameSlug: newGameSlug,
      enabledSteps: DEFAULT_CURRICULUM_LESSONS[0]!.enabledSteps,
    };

    try {
      if (navigator.onLine && teacherId) {
        await supabase.from("curriculum_lesson_plans").insert({
          curriculum_level: newRecord.curriculumLevel,
          week_range: newRecord.weekRange,
          source_doc: newRecord.sourceDoc,
          source_page: newRecord.sourcePage,
          is_source_prescribed: false,
          developmental_goal: newRecord.developmentalGoal,
          curricular_goal: newRecord.curricularGoal,
          competency_code: newRecord.competencyCode,
          outcome_code: newRecord.outcomeCode,
          theme_id: newRecord.themeId,
          title_en: newRecord.titleEn,
          title_hi: newRecord.titleHi,
          learning_objective_en: newRecord.learningObjectiveEn,
          learning_objective_hi: newRecord.learningObjectiveHi,
          materials: newRecord.materialsEn,
          teacher_prep: newRecord.teacherPrepEn,
          intro_prompt_en: newRecord.introPromptEn,
          intro_prompt_hi: newRecord.introPromptHi,
          hands_on_activity_en: newRecord.handsOnActivityEn,
          hands_on_activity_hi: newRecord.handsOnActivityHi,
          recap_question_en: newRecord.recapQuestionEn,
          recap_question_hi: newRecord.recapQuestionHi,
          observation_guidance_en: newRecord.observationGuidanceEn,
          duration_min: newRecord.durationMin,
          language: newRecord.language,
          interaction_mode: newRecord.interactionMode,
          game_slug: newRecord.gameSlug,
          created_by: teacherId,
        });
      }
      const next = [newRecord, ...customLessons];
      setCustomLessons(next);
      try {
        localStorage.setItem("wonder-custom-lesson-plans", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      setNewTitleEn("");
      setNewTitleHi("");
      setNewObjEn("");
      setNewHandsOn("");
      setViewTab("planner");
    } finally {
      setSavingLesson(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="ww-panel flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h3 className="ww-display flex items-center gap-2 text-xl">
            <Calendar className="h-5 w-5 text-emerald-600" />
            {language === "hi"
              ? "SCERT प्रीस्कूल-I वार्षिक योजना एवं कक्षीय पाठ निर्माता"
              : "Curriculum Annual Activity Planner & Smart-Board Lessons"}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {curriculumLevel} · Preserves verified SCERT Preschool-I source sequence (pp. 24–39) cleanly distinct from Game Lab activities.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["planner", "Annual Planner (W1–42)"],
              ["schedule", "Daily Routine (p. 39)"],
              ["levels", "Preschool-I vs II"],
              ...(allowCreateCustom ? ([["custom", "+ Create Custom Lesson"]] as const) : []),
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={viewTab === id ? "secondary" : "outline"}
              onClick={() => setViewTab(id)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {viewTab === "planner" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              {(["ALL", "Q1", "Q2", "Q3"] as const).map((q) => (
                <Button
                  key={q}
                  type="button"
                  size="sm"
                  variant={quarterFilter === q ? "default" : "outline"}
                  onClick={() => setQuarterFilter(q)}
                >
                  {q === "ALL" ? "All Quarters (42 Weeks)" : q}
                </Button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              Showing {filteredPlanner.length} official fortnight units + {customLessons.length} school custom lessons
            </span>
          </div>

          {customLessons.length > 0 && (
            <div className="grid gap-3 md:grid-cols-2">
              {customLessons.map((cl) => (
                <article key={cl.id} className="ww-panel border-indigo-200 bg-indigo-50/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge className="bg-indigo-100 text-indigo-900">School Custom Plan · {cl.curriculumLevel}</Badge>
                    <span className="text-xs font-semibold text-slate-500">{cl.outcomeCode}</span>
                  </div>
                  <h4 className="mt-2 font-bold text-slate-900">{language === "hi" ? cl.titleHi : cl.titleEn}</h4>
                  <p className="mt-1 text-xs text-slate-600">{cl.learningObjectiveEn}</p>
                </article>
              ))}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredPlanner.map((block) => {
              const matchingLesson = DEFAULT_CURRICULUM_LESSONS.find((l) =>
                block.recommendedGameSlugs.includes(l.gameSlug),
              );
              return (
                <article key={block.id} className="ww-panel flex flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        {block.weekRange} · {block.quarter}
                      </span>
                      <Badge variant="outline" className="text-[11px]">
                        SCERT {block.sourcePage}
                      </Badge>
                    </div>

                    <h4 className="mt-2 font-bold text-slate-900">
                      {language === "hi" ? block.numeracyFocusHi : block.numeracyFocusEn}
                    </h4>
                    <p className="mt-0.5 text-xs font-semibold text-indigo-700">
                      Swar Focus: {block.hindiSwarFocus}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      <strong>Source Activities:</strong> {language === "hi" ? block.sourceActivityHi : block.sourceActivityEn}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600">
                      <strong>Hands-On Classroom:</strong> {language === "hi" ? block.handsOnActivityHi : block.handsOnActivityEn}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="flex flex-wrap gap-1">
                      {block.competencies.map((c) => (
                        <Badge key={c} variant="secondary" className="text-[10px]">
                          {c}
                        </Badge>
                      ))}
                    </div>
                    {onLaunchOnBoard && matchingLesson && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => onLaunchOnBoard(matchingLesson.id)}
                      >
                        <MonitorPlay className="mr-1 h-3.5 w-3.5" />
                        Launch Lesson
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {viewTab === "schedule" && (
        <div className="ww-panel divide-y divide-border overflow-hidden">
          {PRESCHOOL_1_DAILY_SCHEDULE.map((slot) => (
            <div key={slot.slotEn} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-semibold text-slate-900">
                  {language === "hi" ? slot.slotHi : slot.slotEn}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === "hi" ? slot.purposeHi : slot.purposeEn}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {slot.goals.map((g) => (
                  <Badge key={g} variant="outline" className="text-xs">{g}</Badge>
                ))}
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                  {slot.durationMin} min
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewTab === "levels" && (
        <div className="ww-panel divide-y divide-border overflow-hidden">
          {PRESCHOOL_LEVEL_DIFFS.map((row) => (
            <div key={row.domainEn} className="grid gap-3 p-5 md:grid-cols-3">
              <div>
                <p className="font-bold text-slate-900">{language === "hi" ? row.domainHi : row.domainEn}</p>
                <p className="mt-1 text-xs text-muted-foreground">{row.provenanceNoteEn}</p>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3 text-xs">
                <p className="font-bold text-emerald-900">Preschool-I (Source SCERT, 3–4y)</p>
                <p className="mt-1 text-slate-700">{language === "hi" ? row.preschool1Hi : row.preschool1En}</p>
              </div>
              <div className="rounded-xl bg-amber-50/70 p-3 text-xs">
                <p className="font-bold text-amber-900">Preschool-II (Proposed Sequence, 4–6y)</p>
                <p className="mt-1 text-slate-700">{language === "hi" ? row.preschool2Hi : row.preschool2En}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewTab === "custom" && (
        <form
          className="ww-panel max-w-2xl space-y-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSaveCustomLesson();
          }}
        >
          <h4 className="font-bold text-slate-900">Create Custom Classroom Lesson Plan ({curriculumLevel})</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              placeholder="Lesson Title (English)"
              value={newTitleEn}
              onChange={(e) => setNewTitleEn(e.target.value)}
              required
            />
            <input
              className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              placeholder="पाठ शीर्षक (हिन्दी)"
              value={newTitleHi}
              onChange={(e) => setNewTitleHi(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              value={newThemeId}
              onChange={(e) => setNewThemeId(e.target.value)}
            >
              {CURRICULUM_THEMES.map((th) => (
                <option key={th.id} value={th.id}>{th.en}</option>
              ))}
            </select>
            <select
              className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              value={newOutcomeCode}
              onChange={(e) => setNewOutcomeCode(e.target.value)}
            >
              {PRESCHOOL_1_OUTCOMES.map((o) => (
                <option key={o.code} value={o.code}>{o.code} ({o.competencyCode})</option>
              ))}
            </select>
            <select
              className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              value={newMode}
              onChange={(e) => setNewMode(e.target.value as InteractionMode)}
            >
              <option value="both">Both Modes</option>
              <option value="teacher-led">Teacher-Led</option>
              <option value="touchscreen">Touchscreen</option>
            </select>
          </div>
          <input
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            placeholder="Linked Smart-Board Game slug (e.g. color-match-sort, numbo-jumbo)"
            value={newGameSlug}
            onChange={(e) => setNewGameSlug(e.target.value)}
          />
          <textarea
            rows={2}
            className="w-full rounded-md border border-input bg-background p-3 text-sm"
            placeholder="Specific Learning Objective (e.g. Child names 3 primary colours in classroom objects)"
            value={newObjEn}
            onChange={(e) => setNewObjEn(e.target.value)}
            required
          />
          <textarea
            rows={2}
            className="w-full rounded-md border border-input bg-background p-3 text-sm"
            placeholder="Hands-On Classroom Activity (away from screen)"
            value={newHandsOn}
            onChange={(e) => setNewHandsOn(e.target.value)}
          />
          <Button type="submit" disabled={savingLesson}>
            <Plus className="mr-1.5 h-4 w-4" />
            {savingLesson ? "Saving…" : "Save Custom Lesson"}
          </Button>
        </form>
      )}
    </div>
  );
}

export function ChildPortfolioPanel({
  student,
  classId,
  teacherId,
  language,
}: {
  student: StudentRow | undefined;
  classId: string;
  teacherId: string;
  language: Language;
}): ReactElement | null {
  const [entries, setEntries] = useState<PortfolioRow[]>([]);
  const [title, setTitle] = useState("");
  const [entryType, setEntryType] = useState<
    "artwork" | "drawing" | "photo" | "project" | "game_evidence" | "note"
  >("artwork");
  const [themeId, setThemeId] = useState("colours");
  const [outcomeCode, setOutcomeCode] = useState("C-12.1(1)");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!student) return;
    let active = true;
    void (async () => {
      try {
        const local = JSON.parse(localStorage.getItem(`wonder-portfolio-${student.id}`) ?? "[]") as PortfolioRow[];
        if (active && Array.isArray(local)) setEntries(local);
      } catch {
        // Ignore storage error
      }
      if (!navigator.onLine) return;
      const { data } = await supabase
        .from("child_portfolios")
        .select("*")
        .eq("student_id", student.id)
        .order("created_at", { ascending: false })
        .limit(40);
      if (active && data && data.length > 0) {
        setEntries(data);
      }
    })();
    return () => {
      active = false;
    };
  }, [student]);

  if (!student) return null;

  async function addPortfolioEntry() {
    if (!student || !title.trim()) return;
    setSaving(true);
    const localRow: PortfolioRow = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `pf-${Date.now()}`,
      class_id: classId || student.class_id,
      student_id: student.id,
      theme_id: themeId,
      outcome_code: outcomeCode,
      entry_type: entryType,
      title: title.trim(),
      note: note.trim(),
      media_url: null,
      session_id: null,
      recorded_by: teacherId,
      created_at: new Date().toISOString(),
    };
    try {
      if (navigator.onLine && teacherId) {
        const { data } = await supabase
          .from("child_portfolios")
          .insert({
            class_id: localRow.class_id,
            student_id: localRow.student_id,
            theme_id: localRow.theme_id,
            outcome_code: localRow.outcome_code,
            entry_type: localRow.entry_type,
            title: localRow.title,
            note: localRow.note,
            recorded_by: teacherId,
          })
          .select("*")
          .maybeSingle();
        if (data) {
          localRow.id = data.id;
        }
      }
      const next = [localRow, ...entries];
      setEntries(next);
      try {
        localStorage.setItem(`wonder-portfolio-${student.id}`, JSON.stringify(next));
      } catch {
        // Ignore storage unavailability
      }
      setTitle("");
      setNote("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="ww-panel space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="ww-display flex items-center gap-2 text-lg">
            <FolderOpen className="h-5 w-5 text-amber-600" />
            {language === "hi"
              ? `${student.display_name} का पोर्टफोलियो (कला, कार्य एवं साक्ष्य)`
              : `Child Portfolio — ${student.display_name}`}
          </h3>
          <p className="text-xs text-muted-foreground">
            Collects drawings, classroom projects, activity notes, and game evidence linked to outcomes (SCERT p. 14).
          </p>
        </div>
        <Badge variant="outline">{entries.length} artefacts</Badge>
      </div>

      <form
        className="grid gap-3 rounded-xl border border-border bg-muted/30 p-4 md:grid-cols-4"
        onSubmit={(e) => {
          e.preventDefault();
          void addPortfolioEntry();
        }}
      >
        <input
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          placeholder="Artefact title (e.g. Clay Diya / Colour Drawing)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={entryType}
          onChange={(e) => setEntryType(e.target.value as typeof entryType)}
        >
          <option value="artwork">Artwork / Craft</option>
          <option value="drawing">Drawing / Scribble</option>
          <option value="project">Classroom Project</option>
          <option value="photo">Authorised Photo Note</option>
          <option value="game_evidence">Smart-Board Evidence</option>
          <option value="note">Teacher Anecdote</option>
        </select>
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={themeId}
          onChange={(e) => setThemeId(e.target.value)}
        >
          {CURRICULUM_THEMES.map((th) => (
            <option key={th.id} value={th.id}>{th.en}</option>
          ))}
        </select>
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={outcomeCode}
          onChange={(e) => setOutcomeCode(e.target.value)}
        >
          {PRESCHOOL_1_OUTCOMES.map((o) => (
            <option key={o.code} value={o.code}>{o.code}</option>
          ))}
        </select>
        <input
          className="h-10 rounded-md border border-input bg-background px-3 text-sm md:col-span-3"
          placeholder="Teacher reflection on child's artefact or approach…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <Button type="submit" disabled={saving || !title.trim()}>
          <Sparkles className="mr-1.5 h-4 w-4" />
          {saving ? "Saving…" : "Add to Portfolio"}
        </Button>
      </form>

      <div className="space-y-2">
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            <FileImage className="mr-1.5 inline h-4 w-4" />
            No portfolio artefacts logged yet for {student.display_name}. Add a drawing or classroom project note above!
          </p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-white p-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {entry.title} <span className="ml-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] uppercase">{entry.entry_type}</span>
                </p>
                {entry.note && <p className="mt-0.5 text-xs text-slate-600">{entry.note}</p>}
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>{entry.outcome_code} · {entry.theme_id}</p>
                <p>{new Date(entry.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
