"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { Hand, HelpCircle, Lock, Pause, Play, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import type { ExpandedConfig } from "@/lib/expanded-games";
import { inferCurriculumForGame } from "@/lib/curriculum-preschool-1";
import type { Language } from "@/lib/i18n";
import { MAX_CONFETTI_PARTICLES, MOTION_TRANSITIONS } from "@/lib/motion-tokens";
import {
  cancelSpeechOnly,
  pickVoiceLine,
  playAnimalThenPrompt,
  playSfx,
  setAudioPaused,
  speakPrompt,
  startBackgroundMusic,
  stopAllAudio,
  subscribeSpeechState,
} from "@/lib/sound";
import {
  getStageDimensions,
  LANDSCAPE_STAGE,
  type StageDimensions,
} from "@/lib/stage-layout";
import {
  isInputLocked,
  type GameAction,
  type GameState,
} from "@/lib/game-state-machine";
import { WonderCharacter, type CharacterId, type CharacterState } from "./visual-kit/characters";
import { GameObjectArt } from "./visual-kit/icons";
import { WorldBackground } from "./visual-kit/world-backgrounds";
import { STICKER_CATALOG } from "@/components/wonder/shared";
import { getTracingGuideMeta, isDevanagariText } from "@/lib/tracing";

export interface GameShellProps {
  titleEn: string;
  titleHi: string;
  slug: string;
  config: ExpandedConfig;
  state: GameState;
  dispatch: (action: GameAction) => void;
  isPreview?: boolean | undefined;
  showDebug?: boolean | undefined;
  fastQa?: boolean | undefined;
  onSaveSession?: (state: GameState) => Promise<void> | void;
  onExit?: (completed: boolean) => void;
  onChooseAnother?: () => void;
  onOpenPinExit?: () => void;
  onRestart?: (nextLevel?: number) => void;
  onConfigChange?: (opts: { level?: number | "auto"; rounds?: number }) => void;
  stickerKey?: string;
  elapsedMs?: number;
  teacherSummarySlot?: ReactNode;
  children: (ctx: {
    stage: StageDimensions;
    scale: number;
    locked: boolean;
  }) => ReactNode;
}

export function GameShell({
  titleEn,
  titleHi,
  slug,
  config,
  state,
  dispatch,
  isPreview = false,
  showDebug = false,
  fastQa = false,
  onSaveSession,
  onExit,
  onChooseAnother,
  onOpenPinExit,
  onRestart,
  onConfigChange,
  stickerKey = "star",
  elapsedMs = 0,
  teacherSummarySlot,
  children,
}: GameShellProps): ReactElement {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 1280, height: 800 });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [caption, setCaption] = useState("");
  const [fps, setFps] = useState(60);
  const [celebrationSettled, setCelebrationSettled] = useState(false);

  const stateRef = useRef(state);
  const configRef = useRef(config);
  const onSaveRef = useRef(onSaveSession);
  useEffect(() => {
    stateRef.current = state;
    configRef.current = config;
    onSaveRef.current = onSaveSession;
  }, [state, config, onSaveSession]);

  const stage = useMemo(
    () => getStageDimensions(containerSize.width, containerSize.height),
    [containerSize.width, containerSize.height],
  );
  const scale = useMemo(() => {
    const sx = containerSize.width / stage.width;
    const sy = containerSize.height / stage.height;
    return Math.max(0.18, Math.min(sx, sy));
  }, [containerSize.width, containerSize.height, stage.width, stage.height]);

  const lang: Language = state.language;
  const isHindi = lang === "hi";
  const locked = isInputLocked(state);
  const characterId = (config.__play?.character as CharacterId | undefined) ?? "wonder";
  const curriculumInfo = useMemo(
    () => inferCurriculumForGame({ slug, category: config.category }),
    [slug, config.category],
  );

  // Observe viewport size without resetting game state (A3)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Subscribe to voice state so Wonder's beak animates & caption displays cleanly
  useEffect(() => {
    return subscribeSpeechState((s) => {
      setIsSpeaking(s.speaking);
      if (s.caption) setCaption(s.caption);
    });
  }, []);

  // Gentle background music while playing; stops cleanly on unmount
  useEffect(() => {
    const stopMusic = startBackgroundMusic();
    return () => {
      stopMusic();
      stopAllAudio();
    };
  }, []);

  // Pause freezes audio cleanly (A4)
  useEffect(() => {
    setAudioPaused(state.paused);
  }, [state.paused]);

  // Optional debug FPS monitor for QA Lab
  useEffect(() => {
    if (!showDebug) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      frames += 1;
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [showDebug]);

  // State machine phase transitions + voice orchestration
  useEffect(() => {
    if (state.paused) return;

    if (state.phase === "intro") {
      const introLine = isHindi
        ? `द सेंटेंनियल स्कूल में आपका स्वागत है! आओ ${titleHi} सीखें।`
        : `Welcome to The Centennial School! Let's learn ${titleEn}.`;
      setCaption(introLine);
      return;
    }

    if (state.phase === "ready") {
      const id = setTimeout(() => {
        dispatch({ type: "READY_DONE" });
      }, fastQa ? 20 : 280);
      return () => clearTimeout(id);
    }

    if (state.phase === "awaiting-input") {
      const currConfig = configRef.current;
      const roundData = stateRef.current.currentRound.data;
      const traceChar = roundData.character ?? "";
      const isHindiTracing =
        isDevanagariText(traceChar) || slug === "trace-hindi-swar" || slug === "trace-hindi-vyanjan" || slug === "hindi-train";
      const activeSpeechLang: Language = isHindiTracing ? "hi" : lang;
      // Use clear Hindi phonetic instruction for Hindi tracing even if interface language toggle is English
      const line =
        isHindiTracing && traceChar
          ? getTracingGuideMeta(traceChar).spokenHi
          : roundData.prompt[activeSpeechLang];
      setCaption(line);
      if (!fastQa) {
        const isAnimalSoundGame = slug === "animal-sounds" || slug === "birds-garden";
        const targetItem = roundData.items.find((it) => it.correct === true);
        if (isAnimalSoundGame && targetItem) {
          playAnimalThenPrompt(targetItem.id, line, activeSpeechLang);
        } else {
          speakPrompt(line, activeSpeechLang, currConfig.audio?.[`task-${state.roundIndex}`]);
        }
      }
      return;
    }

    if (state.phase === "feedback") {
      const currRoundData = stateRef.current.currentRound.data;
      const isHindiFeedback =
        isHindi ||
        isDevanagariText(currRoundData.character ?? "") ||
        slug === "trace-hindi-swar" ||
        slug === "trace-hindi-vyanjan" ||
        slug === "hindi-train";
      const feedbackLang: Language = isHindiFeedback ? "hi" : lang;
      if (state.feedbackKind === "correct") {
        if (!fastQa) playSfx("ding");
        const praisePool = isHindiFeedback
          ? ["वाह! बहुत अच्छा!", "तुमने कर दिखाया!", "शाबाश दोस्त!", "कमाल कर दिया!"]
          : ["Lovely job!", "You did it!", "Hurray, well done!", "Wonderful exploring!"];
        const line = state.completedWithHelp
          ? isHindiFeedback
            ? "बहुत बढ़िया! हमने साथ में पूरा किया।"
            : "Great teamwork! We finished it together."
          : pickVoiceLine(praisePool, state.roundIndex);
        setCaption(line);
        if (!fastQa) speakPrompt(line, feedbackLang);
      } else if (state.feedbackKind === "retry") {
        if (!fastQa) playSfx("oops");
        const retryPool = isHindiFeedback
          ? ["एक और कोशिश करें!", "लगभग सही! ध्यान से देखो।"]
          : ["Almost! Let's try once more.", "Good try! Look closely together."];
        const line =
          state.hintLevel >= 2
            ? currRoundData.hint[feedbackLang]
            : pickVoiceLine(retryPool, state.attempts);
        setCaption(line);
        if (!fastQa) speakPrompt(line, feedbackLang);
      }
      const delay = fastQa ? 20 : state.feedbackKind === "correct" ? 950 : 720;
      const id = setTimeout(() => {
        dispatch({ type: "FINISH_FEEDBACK" });
      }, delay);
      return () => clearTimeout(id);
    }

    if (state.phase === "celebrating") {
      setCelebrationSettled(false);
      if (!fastQa) playSfx("celebrate");
      const endLine = isHindi
        ? "शाबाश! तुमने पूरा खेल जीत लिया!"
        : "You did it! What a wonderful adventure!";
      setCaption(endLine);
      if (!fastQa) speakPrompt(endLine, lang);

      if (!fastQa && !reduce && typeof window !== "undefined") {
        try {
          void confetti({
            particleCount: Math.min(MAX_CONFETTI_PARTICLES, 75),
            spread: 80,
            origin: { y: 0.55 },
          });
        } catch {
          // Canvas confetti is best-effort in headless environments.
        }
      }

      const id = setTimeout(() => {
        setCelebrationSettled(true);
        dispatch({ type: "FINISH_CELEBRATING" });
      }, fastQa ? 20 : 1250);
      return () => clearTimeout(id);
    }

    if (state.phase === "saving" && !state.saveDispatched) {
      dispatch({ type: "MARK_SAVE_DISPATCHED" });
      Promise.resolve(onSaveRef.current?.(stateRef.current))
        .catch(() => {})
        .finally(() => {
          dispatch({ type: "MARK_SAVED" });
        });
      return;
    }
    return;
  }, [
    state.phase,
    state.paused,
    state.feedbackKind,
    state.roundIndex,
    state.currentRound.taskKey,
    state.attempts,
    state.hintLevel,
    state.completedWithHelp,
    state.saveDispatched,
    slug,
    lang,
    isHindi,
    titleEn,
    titleHi,
    fastQa,
    dispatch,
    reduce,
  ]);

  const characterState: CharacterState = state.paused
    ? "idle"
    : state.phase === "celebrating" || (state.phase === "feedback" && state.feedbackKind === "correct")
      ? "cheer"
      : state.phase === "feedback" && state.feedbackKind === "retry"
        ? "oops-gentle"
        : isSpeaking
          ? "talk"
          : state.hintLevel >= 1
            ? "think"
            : state.phase === "intro"
              ? "wave"
              : "idle";

  const sticker = STICKER_CATALOG.find((s) => s.key === stickerKey) ?? STICKER_CATALOG[0];
  const isDragTemplate =
    config.template === "drag-match" ||
    config.template === "drag-sort" ||
    config.template === "jigsaw" ||
    config.template === "scale" ||
    config.template === "magnet" ||
    config.template === "path-guide" ||
    config.template === "grow";

  const trailProgress = state.totalRounds > 1 ? state.roundIndex / (state.totalRounds - 1) : 1;

  return (
    <div
      ref={containerRef}
      lang={lang}
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
        overscrollBehavior: "none",
      }}
      className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-slate-900 select-none"
    >
      {/* Layer 0 & 1: Edge-to-edge world parallax background (no white bars) */}
      <div className="absolute inset-0 z-0">
        <WorldBackground category={config.category} slug={slug} paused={state.paused} />
      </div>

      {/* Fixed aspect-ratio stage scaled to fit and centered */}
      <div
        data-testid="game-stage"
        data-orientation={stage.orientation}
        style={{
          width: stage.width,
          height: stage.height,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
        className="relative z-20 shrink-0 overflow-hidden"
      >
        {/* 5% Safe inner margin */}
        <div className="relative flex h-full w-full flex-col p-[5%]">
          {/* Layer 5: Standard Play HUD (never covers play area) */}
          {state.phase !== "intro" && (
            <header className="relative z-50 flex items-center justify-between gap-4 pb-4">
              {/* Top-left: Round-progress trail */}
              <div
                aria-label="Round progress trail"
                className="relative flex items-center gap-4 rounded-full bg-white/90 px-6 py-3 shadow-md backdrop-blur-sm"
              >
                <div className="relative flex items-center gap-3">
                  <div className="absolute top-1/2 right-4 left-4 h-2 -translate-y-1/2 rounded-full bg-amber-100" />
                  <div
                    className="absolute top-1/2 left-4 h-2 -translate-y-1/2 rounded-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `calc(${Math.min(1, trailProgress) * 100}% - 32px)` }}
                  />
                  {Array.from({ length: state.totalRounds }, (_, i) => {
                    const done = i < state.roundIndex || state.phase === "celebrating" || state.phase === "done";
                    const current = i === state.roundIndex && !done;
                    return (
                      <div
                        key={i}
                        className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-3 text-xl font-bold transition-transform ${
                          done
                            ? "border-amber-400 bg-amber-300 text-amber-950 shadow-sm"
                            : current
                              ? "scale-110 border-emerald-500 bg-white text-emerald-700 shadow"
                              : "border-slate-200 bg-slate-100 text-slate-400"
                        }`}
                      >
                        {done ? "★" : i + 1}
                      </div>
                    );
                  })}
                </div>
                <div className="hidden items-center gap-2 sm:flex">
                  <span className="rounded-full bg-sky-100 px-3 py-1 text-[16px] font-bold text-sky-900">
                    {isHindi ? `स्तर ${state.gentleLevel}` : `Lvl ${state.gentleLevel}`}
                  </span>
                  <WonderCharacter character={characterId} state={characterState} size={46} />
                </div>
              </div>

              {/* Top-right: Exactly 3 round buttons (🔊 Replay, ✋ Help, ⏸ Pause) */}
              <div className="flex items-center gap-4">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  aria-label={isHindi ? "आवाज़ फिर सुनें" : "Replay voice"}
                  onClick={() => {
                    playSfx("tap");
                    const traceChar = state.currentRound.data.character ?? "";
                    const isHindiTask =
                      isDevanagariText(traceChar) ||
                      slug === "trace-hindi-swar" ||
                      slug === "trace-hindi-vyanjan" ||
                      slug === "hindi-train";
                    const replayLang: Language = isHindiTask ? "hi" : lang;
                    const line =
                      isHindiTask && traceChar
                        ? getTracingGuideMeta(traceChar).spokenHi
                        : state.currentRound.data.prompt[replayLang];
                    setCaption(line);
                    const targetItem = state.currentRound.data.items.find((it) => it.correct === true);
                    if ((slug === "animal-sounds" || slug === "birds-garden") && targetItem) {
                      playAnimalThenPrompt(targetItem.id, line, replayLang);
                    } else {
                      speakPrompt(line, replayLang, config.audio?.[`task-${state.roundIndex}`]);
                    }
                  }}
                  className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-white bg-sky-500 text-white shadow-lg hover:bg-sky-600"
                >
                  <Volume2 className="h-9 w-9" />
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  aria-label={isHindi ? "मदद" : "Help"}
                  onClick={() => {
                    playSfx("hint");
                    dispatch({ type: "REQUEST_HELP" });
                    const hintLine = state.currentRound.data.hint[lang];
                    setCaption(hintLine);
                    speakPrompt(hintLine, lang);
                  }}
                  className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-white bg-amber-400 text-slate-900 shadow-lg hover:bg-amber-500"
                >
                  <HelpCircle className="h-9 w-9" />
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  aria-label={isHindi ? "रोकें" : "Pause"}
                  onClick={() => {
                    playSfx("tap");
                    cancelSpeechOnly();
                    dispatch({ type: "PAUSE" });
                  }}
                  className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-white bg-violet-500 text-white shadow-lg hover:bg-violet-600"
                >
                  <Pause className="h-9 w-9" />
                </motion.button>
              </div>
            </header>
          )}

          {/* Layer 2 & 3 & 4: Active Play Area + Guide Character */}
          {state.phase !== "intro" &&
            state.phase !== "celebrating" &&
            state.phase !== "saving" &&
            state.phase !== "done" && (
              <div className="relative z-20 flex min-h-0 flex-1 flex-col items-center justify-between gap-4">
                {/* Soft text plate with Wonder speaking character (A3 minimum 28px text, Hindi Devanagari line-height) */}
                <div className="relative z-40 flex max-w-[92%] items-center gap-5 rounded-[32px] border-3 border-white/80 bg-white/92 px-7 py-4 shadow-md backdrop-blur-sm">
                  <WonderCharacter character={characterId} state={characterState} size={84} />
                  <p
                    aria-live="polite"
                    className={`text-left font-semibold text-slate-800 ${
                      isHindi
                        ? "font-hindi text-[30px] leading-[1.45]"
                        : "text-[30px] leading-[1.3]"
                    }`}
                  >
                    {caption || state.currentRound.data.prompt[lang]}
                  </p>
                </div>

                {/* Engine Canvas */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${state.roundIndex}-${state.currentRound.taskKey}`}
                    initial={reduce ? false : { opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? {} : { opacity: 0, x: -40 }}
                    transition={MOTION_TRANSITIONS.transition}
                    className="relative z-20 flex min-h-0 w-full flex-1 items-center justify-center"
                  >
                    {children({ stage, scale, locked })}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
        </div>

        {/* Layer 6: INTRO OVERLAY */}
        {state.phase === "intro" && (
          <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center p-[5%]">
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={MOTION_TRANSITIONS.popIn}
              className="flex w-full max-w-[1100px] flex-col items-center gap-6 rounded-[44px] border-4 border-white bg-white/94 p-10 text-center shadow-2xl backdrop-blur-md"
            >
              {/* Teacher chips (level, rounds, language) */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="rounded-full bg-sky-100 px-5 py-2 text-[22px] font-semibold text-sky-900">
                  {isHindi
                    ? `स्तर ${state.gentleLevel} / 3`
                    : `Level ${state.gentleLevel} / 3`}
                  {config.__play?.level === "auto" ? " · Auto" : ""}
                </span>
                <span className="rounded-full bg-amber-100 px-5 py-2 text-[22px] font-semibold text-amber-900">
                  {state.totalRounds} {isHindi ? "चरण" : "Rounds"}
                </span>
                {onConfigChange && (
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({
                        level: state.gentleLevel >= 3 ? 1 : state.gentleLevel + 1,
                      })
                    }
                    className="min-h-[48px] rounded-full bg-slate-100 px-5 py-2 text-[20px] font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    Change Level
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: "SWITCH_LANGUAGE",
                      language: isHindi ? "en" : "hi",
                    })
                  }
                  className="min-h-[48px] rounded-full bg-violet-100 px-5 py-2 text-[22px] font-bold text-violet-900 hover:bg-violet-200"
                >
                  {isHindi ? "English" : "हिन्दी"}
                </button>
              </div>

              {/* Cover Art & Character */}
              <div className="flex items-center justify-center gap-8">
                <div className="rounded-3xl bg-sky-50 p-5 shadow-inner">
                  <GameObjectArt id={slug} picture={config.icon} size={132} />
                </div>
                <WonderCharacter character={characterId} state={isSpeaking ? "talk" : "wave"} size={140} />
              </div>

              {/* Bilingual Title & Preschool Syllabus Concept */}
              <div>
                <h1 className="ww-display text-[48px] leading-tight font-bold text-slate-900">
                  {titleEn}
                </h1>
                <p className="font-hindi mt-2 text-[34px] leading-[1.45] font-semibold text-violet-700">
                  {titleHi}
                </p>
                <p className="mt-2 inline-block rounded-full bg-emerald-50 px-4 py-1 text-[16px] font-bold text-emerald-900">
                  📚 {curriculumInfo.curricularGoal} · {curriculumInfo.competencyCode} ·{" "}
                  {isHindi ? curriculumInfo.learningObjectiveHi : curriculumInfo.learningObjectiveEn}
                </p>
              </div>

              {/* Guide intro line */}
              <p
                className={`max-w-[820px] rounded-2xl bg-amber-50 px-6 py-3 font-medium text-slate-800 ${
                  isHindi ? "font-hindi text-[28px] leading-[1.45]" : "text-[28px]"
                }`}
              >
                {state.currentRound.data.prompt[lang]}
              </p>

              {/* 4-second Ghost-hand demo (A2) */}
              <div
                aria-label="How to play demonstration"
                className="relative flex h-[110px] w-[360px] items-center justify-between rounded-3xl border-3 border-dashed border-sky-300 bg-sky-50/70 px-8"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow">
                  <GameObjectArt id={slug} picture={config.icon} size={44} />
                </div>
                {isDragTemplate && (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-3 border-dashed border-emerald-400 bg-emerald-50">
                    <Sparkles className="h-7 w-7 text-emerald-500" />
                  </div>
                )}
                <motion.div
                  className="pointer-events-none absolute top-10 left-10 text-amber-500 drop-shadow"
                  animate={
                    reduce
                      ? {}
                      : isDragTemplate
                        ? { x: [0, 210, 210, 0], scale: [1, 0.88, 1, 1], opacity: [0.9, 1, 0.4, 0.9] }
                        : { scale: [1, 0.8, 1.05, 1], y: [0, 8, 0, 0] }
                  }
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Hand className="h-12 w-12 fill-amber-200" />
                </motion.div>
              </div>

              {/* Giant green Play button */}
              <motion.button
                type="button"
                data-testid="game-play-button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  playSfx("pop");
                  dispatch({ type: "START_PLAY" });
                }}
                className="flex min-h-[96px] min-w-[320px] items-center justify-center gap-4 rounded-full border-4 border-white bg-emerald-500 px-14 text-[38px] font-bold text-white shadow-xl hover:bg-emerald-600"
              >
                <Play className="h-11 w-11 fill-white" />
                {isHindi ? "खेलें" : "Play"}
              </motion.button>
            </motion.div>
          </div>
        )}

        {/* Layer 6: PAUSE OVERLAY */}
        {state.paused && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-8 backdrop-blur-md">
            <motion.div
              initial={reduce ? false : { scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={MOTION_TRANSITIONS.popIn}
              className="flex w-full max-w-[640px] flex-col items-center gap-6 rounded-[40px] border-4 border-white bg-white p-10 text-center shadow-2xl"
            >
              <WonderCharacter character={characterId} state="idle" size={110} />
              <h2 className="ww-display text-[42px] font-bold text-slate-900">
                {isHindi ? "खेल रुका हुआ है" : "Game Paused"}
              </h2>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  playSfx("pop");
                  dispatch({ type: "RESUME" });
                }}
                className="flex min-h-[88px] w-full items-center justify-center gap-3 rounded-full bg-emerald-500 text-[34px] font-bold text-white shadow-lg hover:bg-emerald-600"
              >
                <Play className="h-9 w-9 fill-white" />
                {isHindi ? "वापस खेलें" : "Resume"}
              </motion.button>

              <div className="grid w-full grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: "SWITCH_LANGUAGE",
                      language: isHindi ? "en" : "hi",
                    })
                  }
                  className="min-h-[72px] rounded-2xl border-2 border-slate-200 bg-slate-50 px-5 text-[24px] font-semibold text-slate-800 hover:bg-slate-100"
                >
                  {isHindi ? "Switch to English" : "हिन्दी में सुनें"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx("whoosh");
                    dispatch({ type: "RESUME" });
                    onRestart?.();
                  }}
                  className="flex min-h-[72px] items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 px-5 text-[24px] font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <RotateCcw className="h-6 w-6" />
                  {isHindi ? "फिर शुरू करें" : "Restart"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  if (onOpenPinExit) onOpenPinExit();
                  else onExit?.(state.completedSession);
                }}
                className="flex min-h-[72px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-rose-200 bg-rose-50 px-6 text-[24px] font-semibold text-rose-800 hover:bg-rose-100"
              >
                <Lock className="h-6 w-6" />
                {isPreview
                  ? isHindi
                    ? "प्रीव्यू बंद करें"
                    : "Exit Preview"
                  : isHindi
                    ? "बाहर निकलें (PIN)"
                    : "Exit with Adult PIN"}
              </button>
            </motion.div>
          </div>
        )}

        {/* Layer 6: CELEBRATION + CALM RESULT CARD */}
        {(state.phase === "celebrating" ||
          state.phase === "saving" ||
          state.phase === "done") && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center bg-slate-900/35 p-8 backdrop-blur-sm">
            <motion.div
              initial={reduce ? false : { scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={MOTION_TRANSITIONS.popIn}
              className="flex max-h-full w-full max-w-[960px] flex-col items-center gap-5 overflow-y-auto rounded-[44px] border-4 border-white bg-white/96 p-9 text-center shadow-2xl"
            >
              <div className="flex items-center justify-center gap-6">
                <WonderCharacter character={characterId} state="cheer" size={135} />
                <motion.div
                  initial={reduce ? false : { scale: 0, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={MOTION_TRANSITIONS.popIn}
                  className="flex h-[132px] w-[132px] flex-col items-center justify-center rounded-full border-4 border-amber-300 bg-amber-50 shadow-lg"
                >
                  <span className="text-[64px] leading-none">{sticker.emoji}</span>
                </motion.div>
              </div>

              <h2 className="ww-display text-[46px] font-bold text-emerald-700">
                {isHindi
                  ? `स्तर ${state.gentleLevel} पूरा! तुमने कर दिखाया!`
                  : `Level ${state.gentleLevel} Complete! You did it!`}
              </h2>
              <p className="text-[28px] font-semibold text-slate-700">
                {isHindi
                  ? `तुम्हें ${sticker.hi} स्टिकर मिला!`
                  : `You earned the ${sticker.en} sticker!`}
              </p>

              {/* Teacher metrics appear calmly once celebration settles */}
              {celebrationSettled && (
                <div className="grid w-full max-w-[740px] grid-cols-3 gap-4 rounded-3xl bg-slate-50 p-5 text-slate-800">
                  <div>
                    <p className="text-[32px] font-bold text-primary">
                      {state.roundResults.length}/{state.totalRounds}
                    </p>
                    <p className="text-[20px] text-slate-500">Tasks done</p>
                  </div>
                  <div>
                    <p className="text-[32px] font-bold text-primary">
                      {state.roundResults.reduce((sum, r) => sum + r.attempts, 0)}
                    </p>
                    <p className="text-[20px] text-slate-500">Total tries</p>
                  </div>
                  <div>
                    <p className="text-[32px] font-bold text-primary">
                      {Math.max(1, Math.round(elapsedMs / 1000))}s
                    </p>
                    <p className="text-[20px] text-slate-500">Time</p>
                  </div>
                </div>
              )}

              {teacherSummarySlot}

              <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
                {state.gentleLevel < 3 && (
                  <motion.button
                    type="button"
                    data-testid="next-level-btn"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      playSfx("pop");
                      onRestart?.(state.gentleLevel + 1);
                    }}
                    className="min-h-[76px] rounded-full bg-amber-400 px-9 text-[28px] font-bold text-amber-950 shadow-lg hover:bg-amber-500"
                  >
                    {isHindi
                      ? `अगला स्तर: स्तर ${state.gentleLevel + 1} →`
                      : `Next Level: Level ${state.gentleLevel + 1} →`}
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    playSfx("pop");
                    onRestart?.(state.gentleLevel);
                  }}
                  className="min-h-[76px] rounded-full border-3 border-emerald-500 bg-white px-8 text-[28px] font-bold text-emerald-700 hover:bg-emerald-50"
                >
                  {isHindi ? "फिर से खेलें" : "Play again"}
                </motion.button>
                {onChooseAnother && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      stopAllAudio();
                      onChooseAnother();
                    }}
                    className="min-h-[76px] rounded-full border-3 border-sky-500 bg-white px-8 text-[28px] font-bold text-sky-700 hover:bg-sky-50"
                  >
                    {isHindi ? "दूसरा खेल चुनें" : "Choose another game"}
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    stopAllAudio();
                    if (onOpenPinExit) onOpenPinExit();
                    else onExit?.(true);
                  }}
                  className="min-h-[76px] rounded-full bg-emerald-500 px-10 text-[28px] font-bold text-white shadow-lg hover:bg-emerald-600"
                >
                  {isHindi ? "मेरी दुनिया में वापस" : "Back to My World"}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}

        {/* QA Lab Debug Overlay */}
        {showDebug && (
          <div
            data-testid="qa-debug-overlay"
            className="pointer-events-none absolute bottom-4 left-4 z-[70] rounded-2xl bg-slate-900/85 px-4 py-3 font-mono text-[18px] text-emerald-300 shadow-lg"
          >
            phase={state.phase} | paused={String(state.paused)} | round={state.roundIndex + 1}/
            {state.totalRounds} | attempts={state.attempts} | hint={state.hintLevel} | lvl=
            {state.gentleLevel} | locked={String(locked)} | seed={state.seed} | fps={fps} |{" "}
            {stage.orientation}
          </div>
        )}
      </div>
    </div>
  );
}

export { LANDSCAPE_STAGE };
