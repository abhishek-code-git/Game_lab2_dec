"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Globe,
  Hand,
  HelpCircle,
  Home,
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CATALOG_DATA, type CatalogEntry } from "@/lib/game-catalog-data";
import {
  DEFAULT_CURRICULUM_LESSONS,
  LESSON_STEP_META,
  OBSERVATION_STATUS_LABELS,
  type CurriculumLevel,
  type InteractionMode,
  type LessonPlanRecord,
  type LessonStepId,
  type ObservationStatus,
} from "@/lib/curriculum-data";
import type { Language } from "@/lib/i18n";
import { getThemeById } from "@/lib/theme-library";
import { speakPrompt } from "@/lib/sound";
import { WonderCharacter } from "@/components/games/visual-kit/characters";

export type ClassroomRosterStudent = {
  id: string;
  display_name: string;
};

export type QuickObservationPayload = {
  scope: "class" | "child";
  studentId: string | null;
  status: ObservationStatus;
  outcomeCode: string;
  themeId: string;
  note: string;
};

export function ClassroomHomeView({
  teacherName,
  classNameLabel,
  curriculumLevel,
  language,
  roster,
  lessons = DEFAULT_CURRICULUM_LESSONS,
  activeLessonId,
  onSelectLesson,
  onStartLesson,
  onBrowseThemesOrGames,
  onToggleLanguage,
  onOpenPinExit,
}: {
  teacherName: string;
  classNameLabel: string;
  curriculumLevel: CurriculumLevel;
  language: Language;
  roster: readonly ClassroomRosterStudent[];
  lessons?: readonly LessonPlanRecord[];
  activeLessonId: string | null;
  onSelectLesson: (lesson: LessonPlanRecord) => void;
  onStartLesson: (lesson: LessonPlanRecord, interactionMode: InteractionMode) => void;
  onBrowseThemesOrGames: () => void;
  onToggleLanguage: (lang: Language) => void;
  onOpenPinExit: () => void;
}): ReactElement {
  const [selectedMode, setSelectedMode] = useState<InteractionMode>("both");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const visibleLessons = lessons.filter(
    (l) => curriculumLevel === "Preschool-II" || l.curriculumLevel === "Preschool-I",
  );
  const selectedLesson =
    visibleLessons.find((l) => l.id === activeLessonId) ?? visibleLessons[0] ?? lessons[0]!;

  function toggleFullscreen() {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      void document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }

  return (
    <div className="min-h-dvh w-full overflow-y-auto bg-gradient-to-br from-sky-100 via-amber-50/70 to-emerald-50 p-4 pb-20 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* School & Game Lab Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border-4 border-white bg-white/95 px-6 py-4 shadow-lg">
          <div className="flex items-center gap-4">
            <img
              src="/school-crest-logo.png"
              alt="The Centennial School Crest"
              className="h-14 w-14 rounded-2xl border border-amber-200 bg-white object-contain p-1"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="ww-display text-2xl font-bold leading-tight text-primary sm:text-3xl">
                  The Centennial School
                </h1>
                <Badge className="rounded-full bg-indigo-100 text-indigo-900 hover:bg-indigo-100">
                  {curriculumLevel}
                </Badge>
              </div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-500">
                Shriram Centennial Education Foundation
              </p>
              <p className="text-xs font-bold text-rose-600">
                Centennial Discovery and Play Hub
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-600">
                {language === "hi"
                  ? `कक्षा: ${classNameLabel} · शिक्षक: ${teacherName} · स्मार्ट-बोर्ड मोड (${roster.length} बच्चे)`
                  : `Class: ${classNameLabel} · Teacher: ${teacherName} · Smart-Board Classroom (${roster.length} learners)`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onToggleLanguage(language === "en" ? "hi" : "en")}
              className="min-h-[48px] rounded-full border-sky-300 bg-sky-50 px-4 font-bold text-sky-900"
            >
              <Globe className="mr-1.5 h-4 w-4" />
              {language === "en" ? "हिन्दी" : "English"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={toggleFullscreen}
              className="min-h-[48px] rounded-full px-4"
            >
              {isFullscreen ? <Minimize2 className="mr-1.5 h-4 w-4" /> : <Maximize2 className="mr-1.5 h-4 w-4" />}
              {isFullscreen ? "Exit Full" : "Fullscreen"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onBrowseThemesOrGames}
              className="min-h-[48px] rounded-full px-4"
            >
              <BookOpen className="mr-1.5 h-4 w-4" />
              {language === "hi" ? "थीम व खेल लाइब्रेरी" : "Themes & Games"}
            </Button>
            <Button
              type="button"
              onClick={onOpenPinExit}
              className="min-h-[48px] rounded-full bg-slate-900 px-4 text-white hover:bg-slate-800"
            >
              <Lock className="mr-1.5 h-4 w-4" />
              Exit
            </Button>
          </div>
        </header>

        {/* Hero Selected Lesson Launch Card */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-[32px] border-4 border-white bg-white/95 p-6 shadow-xl lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-emerald-100 text-emerald-900 hover:bg-emerald-100">
                {language === "hi" ? "आज की पाठ योजना" : "Today's Learning Plan"}
              </Badge>
              <Badge variant="outline" className="rounded-full">
                {selectedLesson.isSourcePrescribed
                  ? `${selectedLesson.sourcePage} · ${selectedLesson.competencyCode}`
                  : "Game Lab Lesson Plan"}
              </Badge>
              <Badge variant="outline" className="rounded-full">
                {selectedLesson.weekRange}
              </Badge>
            </div>

            <div className="mt-4 flex items-start gap-4">
              <WonderCharacter character="wonder" state="wave" size={72} />
              <div>
                <h2 className="ww-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  {language === "hi" ? selectedLesson.titleHi : selectedLesson.titleEn}
                </h2>
                <p className="mt-1 text-base text-slate-600">
                  {language === "hi" ? selectedLesson.learningObjectiveHi : selectedLesson.learningObjectiveEn}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-sky-50/90 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-800">
                  {language === "hi" ? "शिक्षक संकेत (Circle Time)" : "Teacher Intro Prompt"}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {language === "hi" ? selectedLesson.introPromptHi : selectedLesson.introPromptEn}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50/90 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  {language === "hi" ? "कक्षीय हस्त कार्य (Off-Screen)" : "Hands-On Classroom Activity"}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {language === "hi" ? selectedLesson.handsOnActivityHi : selectedLesson.handsOnActivityEn}
                </p>
              </div>
            </div>

            {/* Interaction Mode Chooser */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {language === "hi" ? "सहभागिता मोड" : "Interaction Mode"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {(
                    [
                      { id: "teacher-led", labelEn: "Teacher-Led", labelHi: "शिक्षक संचालित", Icon: Monitor },
                      { id: "touchscreen", labelEn: "Touchscreen Board", labelHi: "टचस्क्रीन बारी", Icon: Hand },
                      { id: "both", labelEn: "Both Modes", labelHi: "दोनों", Icon: Users },
                    ] as const
                  ).map(({ id, labelEn, labelHi, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedMode(id)}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition ${
                        selectedMode === id
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {language === "hi" ? labelHi : labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                onClick={() => onStartLesson(selectedLesson, selectedMode)}
                className="min-h-[64px] rounded-full bg-emerald-600 px-8 text-xl font-bold text-white shadow-lg hover:bg-emerald-700"
              >
                <Play className="mr-2 h-6 w-6 fill-current" />
                {language === "hi" ? "पाठ शुरू करें" : "Start Lesson"}
              </Button>
            </div>
          </div>

          {/* Right: Curriculum Lesson Selector */}
          <div className="rounded-[32px] border-4 border-white bg-white/95 p-5 shadow-lg lg:col-span-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              {language === "hi"
                ? `${curriculumLevel} के पाठ चुनें`
                : `Select ${curriculumLevel} Curriculum Lesson`}
            </h3>
            <div className="mt-3 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
              {visibleLessons.map((lesson) => {
                const active = lesson.id === selectedLesson.id;
                const theme = getThemeById(lesson.themeId);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onSelectLesson(lesson)}
                    className={`w-full rounded-2xl border-2 p-3.5 text-left transition ${
                      active
                        ? "border-emerald-500 bg-emerald-50/70 shadow-sm"
                        : "border-slate-100 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-indigo-700">
                        {lesson.weekRange} · {lesson.competencyCode} ({lesson.outcomeCode})
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {lesson.isSourcePrescribed ? "Syllabus Core" : "Game Lab Plan"}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-bold text-slate-900">
                      {language === "hi" ? lesson.titleHi : lesson.titleEn}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Theme: {language === "hi" ? (theme?.hi ?? lesson.themeId) : (theme?.en ?? lesson.themeId)} · {lesson.durationMin} min
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/**
 * Guided Lesson Step Slide shown cleanly before or after the interactive game
 * so the teacher can follow configured classroom teaching steps on the smart board.
 */
export function ClassroomLessonSequenceCard({
  lesson,
  stepId,
  language,
  interactionMode,
  onChangeInteractionMode,
  onAdvanceStep,
  onJumpToGame,
  onOpenObservation,
  onBackHome,
}: {
  lesson: LessonPlanRecord;
  stepId: LessonStepId;
  language: Language;
  interactionMode: InteractionMode;
  onChangeInteractionMode: (mode: InteractionMode) => void;
  onAdvanceStep: () => void;
  onJumpToGame: () => void;
  onOpenObservation: () => void;
  onBackHome: () => void;
}): ReactElement {
  const stepMeta = LESSON_STEP_META[stepId];
  const linkedGame: CatalogEntry | undefined = CATALOG_DATA.find((c) => c.slug === lesson.gameSlug);

  const headline = language === "hi" ? stepMeta.hi : stepMeta.en;
  let body = language === "hi" ? lesson.introPromptHi : lesson.introPromptEn;

  if (stepId === "visual-explanation") {
    body = language === "hi" ? lesson.learningObjectiveHi : lesson.learningObjectiveEn;
  } else if (stepId === "audio-pronunciation") {
    body = language === "hi"
      ? "पूरे समूह के साथ जोर से और स्पष्ट बोलें — दोबारा सुनने के लिए स्पीकर बटन दबाएँ।"
      : "Say the sound and key word aloud together as a class — tap Listen to replay clearly.";
  } else if (stepId === "teacher-demo") {
    body = lesson.teacherPrepEn || body;
  } else if (stepId === "whole-class" || stepId === "guided-practice") {
    body = language === "hi"
      ? "बच्चे हाथ उठाकर जवाब दें या बारी-बारी स्मार्ट-बोर्ड पर आकर सही चित्र छूएँ।"
      : "Invite children to answer aloud first, or come up one by one to tap on the smart board.";
  } else if (stepId === "hands-on-activity") {
    body = language === "hi" ? lesson.handsOnActivityHi : lesson.handsOnActivityEn;
  } else if (stepId === "recap") {
    body = language === "hi" ? lesson.recapQuestionHi : lesson.recapQuestionEn;
  } else if (stepId === "teacher-reflection") {
    body = lesson.observationGuidanceEn;
  }

  return (
    <div className="flex min-h-dvh w-full flex-col justify-between bg-gradient-to-br from-amber-50 via-sky-50 to-emerald-50 p-6 sm:p-10">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={onBackHome} className="min-h-[48px] rounded-full bg-white px-5">
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Classroom Home
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full bg-indigo-100 text-indigo-900">
            {lesson.competencyCode} · {lesson.outcomeCode}
          </Badge>
          <select
            aria-label="Interaction mode"
            value={interactionMode}
            onChange={(e) => onChangeInteractionMode(e.target.value as InteractionMode)}
            className="min-h-[44px] rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold"
          >
            <option value="teacher-led">Teacher-Led Mode</option>
            <option value="touchscreen">Touchscreen Mode</option>
            <option value="both">Teacher + Touch Both</option>
          </select>
        </div>
      </div>

      <div className="mx-auto my-auto w-full max-w-4xl rounded-[36px] border-4 border-white bg-white/95 p-8 shadow-2xl sm:p-12">
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <span className="text-sm font-bold uppercase tracking-wider text-amber-700">{headline}</span>
        </div>

        <h2 className="mt-3 ww-display text-3xl font-bold text-slate-900 sm:text-4xl">
          {language === "hi" ? lesson.titleHi : lesson.titleEn}
        </h2>

        <p className="mt-5 rounded-3xl bg-sky-50/90 p-6 text-2xl font-medium leading-relaxed text-slate-800">
          {body}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => speakPrompt(body, language)}
            className="min-h-[56px] rounded-full px-6 text-lg font-semibold"
          >
            <Volume2 className="mr-2 h-5 w-5" />
            {language === "hi" ? "आवाज़ में सुनें" : "Listen Aloud"}
          </Button>

          {stepId === "teacher-reflection" ? (
            <Button
              type="button"
              onClick={onOpenObservation}
              className="min-h-[56px] rounded-full bg-indigo-600 px-7 text-lg font-bold text-white hover:bg-indigo-700"
            >
              <ClipboardCheck className="mr-2 h-5 w-5" />
              Record Class / Child Observation
            </Button>
          ) : (
            <Button
              type="button"
              onClick={onJumpToGame}
              className="min-h-[56px] rounded-full bg-emerald-600 px-7 text-lg font-bold text-white hover:bg-emerald-700"
            >
              <Play className="mr-2 h-5 w-5 fill-current" />
              {language === "hi"
                ? `स्मार्ट-बोर्ड खेल खोलें: ${linkedGame?.hi ?? lesson.gameSlug}`
                : `Launch Interactive Game: ${linkedGame?.en ?? lesson.gameSlug}`}
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={onAdvanceStep}
            className="min-h-[56px] rounded-full px-6 text-lg font-semibold"
          >
            <CheckCircle2 className="mr-2 h-5 w-5 text-emerald-600" />
            {stepId === "teacher-reflection" ? "Finish Lesson" : "Next Lesson Step →"}
          </Button>
        </div>
      </div>

      {/* Step Trail */}
      <div className="mx-auto flex w-full max-w-5xl flex-wrap justify-center gap-2">
        {lesson.enabledSteps.map((s) => (
          <span
            key={s}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              s === stepId
                ? "bg-slate-900 text-white"
                : "bg-white/80 text-slate-600"
            }`}
          >
            {language === "hi" ? LESSON_STEP_META[s].hi : LESSON_STEP_META[s].en}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Compact persistent Smart-Board Toolbar docked subtly along bottom-center during active game play
 * so teacher controls (Interaction mode, Classroom Home, Audio, Language, Pause, Restart, Fullscreen,
 * Quick Observation Log, and PIN Exit) stay accessible without obscuring the play stage.
 */
export function ClassroomPersistentBar({
  language,
  interactionMode,
  paused,
  muted = false,
  volume = 0.7,
  onToggleInteractionMode,
  onGoHome,
  onReplayAudio,
  onHint,
  onNextQuestion,
  onRandomQuestion,
  onToggleMute,
  onChangeVolume,
  onToggleLanguage,
  onTogglePause,
  onRestart,
  onOpenQuickObservation,
  onExit,
}: {
  language: Language;
  interactionMode: InteractionMode;
  paused: boolean;
  muted?: boolean | undefined;
  volume?: number | undefined;
  onToggleInteractionMode: () => void;
  onGoHome: () => void;
  onReplayAudio: () => void;
  onHint?: (() => void) | undefined;
  onNextQuestion?: (() => void) | undefined;
  onRandomQuestion?: (() => void) | undefined;
  onToggleMute?: (() => void) | undefined;
  onChangeVolume?: ((vol: number) => void) | undefined;
  onToggleLanguage: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenQuickObservation: () => void;
  onExit: () => void;
}): ReactElement {
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        aria-label="Show teacher bar"
        className="fixed bottom-3 right-4 z-40 flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/80 bg-slate-900/85 px-3.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md hover:bg-slate-900"
      >
        <Eye className="h-3.5 w-3.5" />
        <span>Teacher Bar</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-3 left-1/2 z-40 flex max-w-[96vw] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border-2 border-white/90 bg-slate-900/90 px-3 py-1.5 text-white shadow-xl backdrop-blur-md">
      <button
        type="button"
        onClick={onGoHome}
        className="flex min-h-[38px] items-center gap-1 rounded-full px-3 text-xs font-semibold hover:bg-white/15"
        title="Classroom Home"
      >
        <Home className="h-4 w-4" />
        <span className="hidden sm:inline">Home</span>
      </button>

      <button
        type="button"
        onClick={onToggleInteractionMode}
        className="flex min-h-[38px] items-center gap-1 rounded-full bg-amber-400/20 px-3 text-xs font-bold text-amber-200 hover:bg-amber-400/30"
        title="Switch Teacher-Led vs Touchscreen Mode"
      >
        {interactionMode === "teacher-led" ? <Monitor className="h-3.5 w-3.5" /> : <Hand className="h-3.5 w-3.5" />}
        <span>{interactionMode === "teacher-led" ? "Teacher-Led" : interactionMode === "touchscreen" ? "Touch" : "Both"}</span>
      </button>

      {onNextQuestion && (
        <button
          type="button"
          onClick={onNextQuestion}
          className="flex min-h-[38px] items-center gap-1 rounded-full bg-sky-500/30 px-3 text-xs font-semibold text-sky-100 hover:bg-sky-500/45"
          title="Advance to next question (Teacher control)"
        >
          <SkipForward className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Next</span>
        </button>
      )}

      <button
        type="button"
        onClick={onOpenQuickObservation}
        className="flex min-h-[38px] items-center gap-1 rounded-full bg-emerald-500 px-3 text-xs font-bold text-white hover:bg-emerald-400"
      >
        <ClipboardCheck className="h-3.5 w-3.5" />
        <span>Log Observation</span>
      </button>

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="min-h-[38px] rounded-full px-2.5 text-xs font-semibold hover:bg-white/15"
      >
        {expanded ? "Less" : "Controls"}
      </button>

      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label="Hide teacher bar"
        className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs text-slate-300 hover:bg-white/15"
        title="Hide teacher toolbar during play"
      >
        <EyeOff className="h-3.5 w-3.5" />
      </button>

      {expanded && (
        <>
          <button
            type="button"
            onClick={onReplayAudio}
            aria-label="Replay audio"
            className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs hover:bg-white/15"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          {onToggleMute && (
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs hover:bg-white/15"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
            </button>
          )}
          {onChangeVolume && (
            <input
              type="range"
              aria-label="Classroom volume"
              min={0.1}
              max={1}
              step={0.1}
              value={volume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="w-16 accent-emerald-400"
            />
          )}
          {onHint && (
            <button
              type="button"
              onClick={onHint}
              className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs hover:bg-white/15"
              title="Show hint"
            >
              <HelpCircle className="h-4 w-4" />
              <span>Hint</span>
            </button>
          )}
          {onRandomQuestion && (
            <button
              type="button"
              onClick={onRandomQuestion}
              className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs hover:bg-white/15"
              title="Pick random question"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Random</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[38px] rounded-full px-2.5 text-xs font-bold hover:bg-white/15"
          >
            {language.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={onTogglePause}
            className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs hover:bg-white/15"
          >
            <Pause className="h-4 w-4" />
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs hover:bg-white/15"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!document.fullscreenElement) {
                void document.documentElement.requestFullscreen?.().catch(() => {});
              } else {
                void document.exitFullscreen?.().catch(() => {});
              }
            }}
            aria-label="Toggle fullscreen"
            className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-xs hover:bg-white/15"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onExit}
            className="flex min-h-[38px] items-center gap-1 rounded-full bg-rose-600/90 px-3 text-xs font-bold hover:bg-rose-500"
          >
            <Lock className="h-3.5 w-3.5" />
            Exit
          </button>
        </>
      )}
    </div>
  );
}

/**
 * Non-interrupting Teacher Quick Observation Modal (Part 13):
 * Captures Whole-Class or Individual Child observation tied to Outcome & Status.
 */
export function QuickObservationDrawer({
  roster,
  defaultThemeId,
  defaultOutcomeCode,
  saving,
  onSave,
  onClose,
}: {
  roster: readonly ClassroomRosterStudent[];
  defaultThemeId: string;
  defaultOutcomeCode: string;
  saving: boolean;
  onSave: (payload: QuickObservationPayload) => void;
  onClose: () => void;
}): ReactElement {
  const [scope, setScope] = useState<"class" | "child">("class");
  const [studentId, setStudentId] = useState<string>(roster[0]?.id ?? "");
  const [status, setStatus] = useState<ObservationStatus>("practising");
  const [outcomeCode, setOutcomeCode] = useState(defaultOutcomeCode);
  const [note, setNote] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end bg-slate-900/40 p-4 backdrop-blur-xs sm:items-center sm:justify-center">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">Record Classroom Observation</h3>
          <button type="button" onClick={onClose} aria-label="Close observation panel" className="rounded-full p-2 hover:bg-slate-100">
            <X className="h-5 w-5 text-slate-600" />
          </button>
        </div>

        <p className="mt-1 text-xs text-slate-500">
          Saved without interrupting the classroom board activity. Supports formative observation per NIPUN Bharat & Foundational Stage guidance.
        </p>

        <div className="mt-4 space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setScope("class")}
              className={`min-h-[44px] flex-1 rounded-xl border font-semibold ${
                scope === "class" ? "border-indigo-600 bg-indigo-50 text-indigo-900" : "border-slate-200 text-slate-700"
              }`}
            >
              Whole Class Observation
            </button>
            <button
              type="button"
              onClick={() => setScope("child")}
              className={`min-h-[44px] flex-1 rounded-xl border font-semibold ${
                scope === "child" ? "border-indigo-600 bg-indigo-50 text-indigo-900" : "border-slate-200 text-slate-700"
              }`}
            >
              Individual Child
            </button>
          </div>

          {scope === "child" && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Select Child</label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {roster.length === 0 && <option value="">No children listed in class</option>}
                {roster.map((s) => (
                  <option key={s.id} value={s.id}>{s.display_name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Observation Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ObservationStatus)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {(Object.keys(OBSERVATION_STATUS_LABELS) as ObservationStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {OBSERVATION_STATUS_LABELS[k].en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Outcome / Competency</label>
              <input
                value={outcomeCode}
                onChange={(e) => setOutcomeCode(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Teacher Note</label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Children named primary colours aloud enthusiastically; Aarav sorted yellow blocks independently."
              className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={saving}
              onClick={() =>
                onSave({
                  scope,
                  studentId: scope === "child" ? studentId || null : null,
                  status,
                  outcomeCode,
                  themeId: defaultThemeId,
                  note: note.trim() || `${OBSERVATION_STATUS_LABELS[status].en} during ${outcomeCode}`,
                })
              }
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {saving ? "Saving…" : "Save Observation"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
