import type { AgeBand } from "@/lib/game-engine";
import type { EngineTaskConfig, ExpandedConfig, PlayItem } from "@/lib/expanded-games";
import type { GameTemplate } from "@/lib/game-categories";
import type { Language } from "@/lib/i18n";

export type GamePhase =
  | "intro"
  | "ready"
  | "awaiting-input"
  | "feedback"
  | "next-task"
  | "celebrating"
  | "saving"
  | "done";

export type FeedbackKind = "correct" | "retry" | null;

export type DifficultyLogEntry = {
  roundIndex: number;
  from: number;
  to: number;
  reason: "3-smooth" | "2-struggled";
};

export type RoundSummary = {
  taskIndex: number;
  attempts: number;
  completedWithHelp: boolean;
  skillTag: string;
  timeMs: number;
  level: number;
  metrics: Record<string, string | number>;
};

export type GeneratedRound = {
  taskKey: string;
  template: GameTemplate;
  level: number;
  seed: number;
  data: EngineTaskConfig;
  correctId: string | null;
  memoryCards: Array<{ cardId: string; pairId: string; item: PlayItem }>;
};

export type GameState = {
  sessionClientId: string;
  phase: GamePhase;
  paused: boolean;
  feedbackKind: FeedbackKind;
  language: Language;
  roundIndex: number;
  totalRounds: number;
  attempts: number;
  hintLevel: number; // 0 = none, 1 = replay, 2 = glow, 3 = show-the-answer (completes with help)
  completedWithHelp: boolean;
  gentleLevel: number;
  autoDifficulty: boolean;
  smoothStreak: number;
  struggleStreak: number;
  difficultyLog: DifficultyLogEntry[];
  usedTaskKeys: string[];
  seed: number;
  currentRound: GeneratedRound;
  roundResults: RoundSummary[];
  // Reducer-owned memory state (A4: hidden/ordered state in reducer, not DOM)
  memoryFlipped: string[];
  memoryMatchedPairs: string[];
  memoryLocked: boolean;
  // Save idempotency guard
  saveDispatched: boolean;
  hasSavedSessionResult: boolean;
  completedSession: boolean;
};

export type GameAction =
  | { type: "START_PLAY" }
  | { type: "READY_DONE" }
  | { type: "SUBMIT_CORRECT"; metrics?: Record<string, string | number> | undefined; timeMs?: number | undefined }
  | { type: "SUBMIT_RETRY" }
  | { type: "REQUEST_HELP" }
  | { type: "FINISH_FEEDBACK"; nextRound?: GeneratedRound | undefined; timeMs?: number | undefined }
  | { type: "ADVANCE_NEXT_TASK"; nextRound: GeneratedRound }
  | { type: "FINISH_CELEBRATING" }
  | { type: "MARK_SAVE_DISPATCHED" }
  | { type: "MARK_SAVED" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "SWITCH_LANGUAGE"; language: Language }
  | { type: "FLIP_MEMORY_CARD"; cardId: string; pairId: string }
  | { type: "RESOLVE_MEMORY_MISMATCH" }
  | { type: "EXIT_EARLY" }
  | { type: "SET_LEVEL"; level: number; nextRound: GeneratedRound }
  | { type: "RESTART"; seed: number; firstRound: GeneratedRound; sessionClientId: string; initialLevel?: number | undefined };

/** Deterministic Mulberry32 PRNG */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const rand = mulberry32(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = copy[i];
    const swap = copy[j];
    if (tmp !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = tmp;
    }
  }
  return copy;
}

function normalizeItemSignature(item: PlayItem): string {
  return `${item.label.en.trim().toLowerCase()}|${item.label.hi.trim()}|${item.picture.trim()}`;
}

function clampLevel(level: number): number {
  return Math.max(1, Math.min(3, Math.round(level)));
}

/**
 * Pure round generator (A4):
 * - Correct answer appears exactly once (for single-choice / select / pop / odd-one-out)
 * - Distractors never equal or duplicate the correct answer
 * - No duplicate options
 * - Correct position is deterministically shuffled
 * - Avoids repeating tasks within a session
 * - Respects ageBand & level (1..3)
 */
export function generateRound(
  config: ExpandedConfig,
  level: number,
  seed: number,
  opts: {
    ageBand?: AgeBand;
    usedTaskKeys?: readonly string[];
    roundIndex?: number;
  } = {},
): GeneratedRound {
  const safeLevel = clampLevel(level);
  const ageBand = opts.ageBand ?? "4-6";
  const roundIndex = opts.roundIndex ?? 0;
  const used = new Set(opts.usedTaskKeys ?? []);
  const template = config.template;

  // Pick a non-repeating task from pool
  const indexedTasks = config.tasks.map((task, idx) => ({
    key: task.character ? `char:${task.character}` : `task:${idx}:${task.prompt.en}`,
    task,
    idx,
  }));
  const unused = indexedTasks.filter((entry) => !used.has(entry.key));
  const pool = unused.length > 0 ? unused : indexedTasks;
  const rand = mulberry32(seed ^ ((roundIndex + 1) * 0x9e3779b1));
  const chosen = pool[Math.floor(rand() * pool.length)] ?? indexedTasks[0];
  if (!chosen) {
    throw new Error("Game config has no tasks");
  }

  const baseTask = chosen.task;

  // Choice-style templates: ensure 1 correct, unique distractors, shuffled order, age/level count
  if (
    template === "tap-select" ||
    template === "pop-bubbles" ||
    template === "odd-one-out"
  ) {
    const correctItem =
      baseTask.items.find((it) => it.correct === true) ?? baseTask.items[0];
    if (!correctItem) {
      return {
        taskKey: chosen.key,
        template,
        level: safeLevel,
        seed,
        data: baseTask,
        correctId: null,
        memoryCards: [],
      };
    }

    const correctSig = normalizeItemSignature(correctItem);
    const seen = new Set<string>([correctSig]);
    const distractors: PlayItem[] = [];

    for (const candidate of baseTask.items) {
      if (candidate.id === correctItem.id) continue;
      const sig = normalizeItemSignature(candidate);
      if (seen.has(sig)) continue;
      seen.add(sig);
      distractors.push({ ...candidate, correct: false });
    }

    const maxChoices =
      ageBand === "2-3"
        ? safeLevel === 1
          ? 2
          : 3
        : safeLevel === 1
          ? 3
          : 4;
    const neededDistractors = Math.max(1, maxChoices - 1);
    const pickedDistractors = seededShuffle(distractors, seed + 17).slice(
      0,
      neededDistractors,
    );

    const finalItems = seededShuffle(
      [{ ...correctItem, correct: true }, ...pickedDistractors],
      seed + 31 + roundIndex * 13,
    );

    return {
      taskKey: chosen.key,
      template,
      level: safeLevel,
      seed,
      data: { ...baseTask, items: finalItems },
      correctId: correctItem.id,
      memoryCards: [],
    };
  }

  // Sequence-order: keep canonical `order`, shuffle display items so it isn't pre-solved
  if (template === "sequence-order") {
    const order = baseTask.order ?? baseTask.items.map((it) => it.id);
    let shuffled = seededShuffle(baseTask.items, seed + 41 + roundIndex);
    if (
      shuffled.length >= 2 &&
      shuffled.every((it, idx) => it.id === order[idx])
    ) {
      shuffled = [...shuffled.slice(1), shuffled[0]!];
    }
    return {
      taskKey: chosen.key,
      template,
      level: safeLevel,
      seed,
      data: { ...baseTask, items: shuffled, order },
      correctId: null,
      memoryCards: [],
    };
  }

  // Memory-flip: create paired deck and shuffle deterministically
  if (template === "memory-flip") {
    const pairCount = Math.min(
      baseTask.items.length,
      ageBand === "2-3"
        ? 2
        : safeLevel === 1
          ? 3
          : safeLevel === 2
            ? 4
            : 6,
    );
    const uniqueItems: PlayItem[] = [];
    const seen = new Set<string>();
    for (const it of seededShuffle(baseTask.items, seed + 53)) {
      const sig = normalizeItemSignature(it);
      if (!seen.has(sig)) {
        seen.add(sig);
        uniqueItems.push(it);
      }
      if (uniqueItems.length >= pairCount) break;
    }
    const deck = seededShuffle(
      uniqueItems.flatMap((item) => [
        { cardId: `${item.id}:0`, pairId: item.id, item },
        { cardId: `${item.id}:1`, pairId: item.id, item },
      ]),
      seed + 71 + roundIndex,
    );
    return {
      taskKey: chosen.key,
      template,
      level: safeLevel,
      seed,
      data: { ...baseTask, items: uniqueItems, targetCount: uniqueItems.length },
      correctId: null,
      memoryCards: deck,
    };
  }

  // Drag-match / drag-sort: deduplicate items and shuffle drag tray
  if (template === "drag-match" || template === "drag-sort") {
    const seenIds = new Set<string>();
    const dedupedItems = baseTask.items.filter((it) => {
      if (seenIds.has(it.id)) return false;
      seenIds.add(it.id);
      return true;
    });
    const shuffledItems = seededShuffle(dedupedItems, seed + 97 + roundIndex);
    return {
      taskKey: chosen.key,
      template,
      level: safeLevel,
      seed,
      data: { ...baseTask, items: shuffledItems },
      correctId: null,
      memoryCards: [],
    };
  }

  // Count-tap: target respects level and matches item count
  if (template === "count-tap") {
    const desiredCount = Math.min(
      baseTask.items.length || 8,
      baseTask.targetCount ?? (safeLevel === 1 ? 3 : safeLevel === 2 ? 5 : 7),
    );
    const items =
      baseTask.items.length >= desiredCount
        ? baseTask.items.slice(0, desiredCount)
        : Array.from({ length: desiredCount }, (_, i) => ({
            ...(baseTask.items[0] ?? {
              id: `item-${i}`,
              label: { en: "Item", hi: "चीज़" },
              picture: "🍎",
            }),
            id: `item-${i}`,
          }));
    return {
      taskKey: chosen.key,
      template,
      level: safeLevel,
      seed,
      data: { ...baseTask, items, targetCount: items.length },
      correctId: null,
      memoryCards: [],
    };
  }

  // Other templates (trace, jigsaw, sound-pad, paint-fill, story-branch, and 9 new engines)
  return {
    taskKey: chosen.key,
    template,
    level: safeLevel,
    seed,
    data: baseTask,
    correctId: null,
    memoryCards: [],
  };
}

export function isInputLocked(state: GameState): boolean {
  return state.paused || state.phase !== "awaiting-input";
}

export function createInitialGameState(input: {
  sessionClientId: string;
  language: Language;
  totalRounds: number;
  initialLevel: number;
  autoDifficulty: boolean;
  seed: number;
  firstRound: GeneratedRound;
  skipIntro?: boolean;
}): GameState {
  return {
    sessionClientId: input.sessionClientId,
    phase: input.skipIntro ? "awaiting-input" : "intro",
    paused: false,
    feedbackKind: null,
    language: input.language,
    roundIndex: 0,
    totalRounds: Math.max(1, input.totalRounds),
    attempts: 1,
    hintLevel: 0,
    completedWithHelp: false,
    gentleLevel: clampLevel(input.initialLevel),
    autoDifficulty: input.autoDifficulty,
    smoothStreak: 0,
    struggleStreak: 0,
    difficultyLog: [],
    usedTaskKeys: [input.firstRound.taskKey],
    seed: input.seed,
    currentRound: input.firstRound,
    roundResults: [],
    memoryFlipped: [],
    memoryMatchedPairs: [],
    memoryLocked: false,
    saveDispatched: false,
    hasSavedSessionResult: false,
    completedSession: false,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START_PLAY": {
      if (state.phase !== "intro") return state;
      return { ...state, phase: "ready" };
    }
    case "READY_DONE": {
      if (state.phase !== "ready") return state;
      return { ...state, phase: "awaiting-input" };
    }
    case "PAUSE": {
      if (state.phase === "done" || state.phase === "saving") return state;
      return { ...state, paused: true };
    }
    case "RESUME": {
      return { ...state, paused: false };
    }
    case "SWITCH_LANGUAGE": {
      // Mid-game language switch never resets progress
      return { ...state, language: action.language };
    }
    case "SUBMIT_CORRECT": {
      if (isInputLocked(state)) return state;
      const summary: RoundSummary = {
        taskIndex: state.roundIndex,
        attempts: state.attempts,
        completedWithHelp: state.completedWithHelp,
        skillTag: state.currentRound.template,
        timeMs: Math.max(0, action.timeMs ?? 0),
        level: state.currentRound.level,
        metrics: {
          ...(action.metrics ?? {}),
          ...(state.completedWithHelp ? { completed_with_help: 1 } : {}),
        },
      };
      return {
        ...state,
        phase: "feedback",
        feedbackKind: "correct",
        roundResults: [...state.roundResults, summary],
      };
    }
    case "SUBMIT_RETRY": {
      if (isInputLocked(state)) return state;
      const nextHint = Math.min(3, state.hintLevel + 1);
      const nextAttempts = state.attempts + 1;
      if (nextHint >= 3) {
        // Show-the-answer step completes the task with help so nothing is ever unwinnable (A4)
        const summary: RoundSummary = {
          taskIndex: state.roundIndex,
          attempts: nextAttempts,
          completedWithHelp: true,
          skillTag: state.currentRound.template,
          timeMs: 0,
          level: state.currentRound.level,
          metrics: { completed_with_help: 1 },
        };
        return {
          ...state,
          attempts: nextAttempts,
          hintLevel: 3,
          completedWithHelp: true,
          phase: "feedback",
          feedbackKind: "correct",
          roundResults: [...state.roundResults, summary],
        };
      }
      return {
        ...state,
        attempts: nextAttempts,
        hintLevel: nextHint,
        phase: "feedback",
        feedbackKind: "retry",
      };
    }
    case "REQUEST_HELP": {
      if (isInputLocked(state)) return state;
      const nextHint = Math.min(3, state.hintLevel + 1);
      if (nextHint >= 3) {
        const summary: RoundSummary = {
          taskIndex: state.roundIndex,
          attempts: state.attempts,
          completedWithHelp: true,
          skillTag: state.currentRound.template,
          timeMs: 0,
          level: state.currentRound.level,
          metrics: { completed_with_help: 1 },
        };
        return {
          ...state,
          hintLevel: 3,
          completedWithHelp: true,
          phase: "feedback",
          feedbackKind: "correct",
          roundResults: [...state.roundResults, summary],
        };
      }
      return {
        ...state,
        hintLevel: nextHint,
      };
    }
    case "FINISH_FEEDBACK": {
      if (state.phase !== "feedback" || state.paused) return state;
      if (state.feedbackKind === "retry") {
        return {
          ...state,
          phase: "awaiting-input",
          feedbackKind: null,
        };
      }
      // Correct feedback finished -> either celebrate or move to next-task
      if (state.roundIndex + 1 >= state.totalRounds) {
        return {
          ...state,
          phase: "celebrating",
          feedbackKind: null,
          completedSession: true,
        };
      }

      // Compute auto-gentle difficulty (A4): +1 after 3 smooth, -1 after 2 struggled
      const lastResult = state.roundResults[state.roundResults.length - 1];
      const wasSmooth = Boolean(
        lastResult && lastResult.attempts === 1 && !lastResult.completedWithHelp,
      );
      const wasStruggled = Boolean(
        lastResult && (lastResult.attempts >= 3 || lastResult.completedWithHelp),
      );

      let nextGentle = state.gentleLevel;
      let nextSmooth = wasSmooth ? state.smoothStreak + 1 : 0;
      let nextStruggle = wasStruggled ? state.struggleStreak + 1 : 0;
      let nextLog = state.difficultyLog;

      if (state.autoDifficulty) {
        if (nextSmooth >= 3 && state.gentleLevel < 3) {
          nextGentle = state.gentleLevel + 1;
          nextSmooth = 0;
          nextLog = [
            ...state.difficultyLog,
            {
              roundIndex: state.roundIndex,
              from: state.gentleLevel,
              to: nextGentle,
              reason: "3-smooth",
            },
          ];
        } else if (nextStruggle >= 2 && state.gentleLevel > 1) {
          nextGentle = state.gentleLevel - 1;
          nextStruggle = 0;
          nextLog = [
            ...state.difficultyLog,
            {
              roundIndex: state.roundIndex,
              from: state.gentleLevel,
              to: nextGentle,
              reason: "2-struggled",
            },
          ];
        }
      }

      if (action.nextRound) {
        return {
          ...state,
          phase: "next-task",
          feedbackKind: null,
          gentleLevel: nextGentle,
          smoothStreak: nextSmooth,
          struggleStreak: nextStruggle,
          difficultyLog: nextLog,
          currentRound: action.nextRound,
          roundIndex: state.roundIndex + 1,
          attempts: 1,
          hintLevel: 0,
          completedWithHelp: false,
          usedTaskKeys: [...state.usedTaskKeys, action.nextRound.taskKey],
          memoryFlipped: [],
          memoryMatchedPairs: [],
          memoryLocked: false,
        };
      }
      return {
        ...state,
        phase: "next-task",
        feedbackKind: null,
        gentleLevel: nextGentle,
        smoothStreak: nextSmooth,
        struggleStreak: nextStruggle,
        difficultyLog: nextLog,
      };
    }
    case "ADVANCE_NEXT_TASK": {
      if (state.phase !== "next-task") return state;
      const shouldAdvanceIndex = state.roundResults.length > state.roundIndex;
      return {
        ...state,
        phase: "awaiting-input",
        currentRound: action.nextRound,
        ...(shouldAdvanceIndex
          ? {
              roundIndex: state.roundIndex + 1,
              attempts: 1,
              hintLevel: 0,
              completedWithHelp: false,
              usedTaskKeys: state.usedTaskKeys.includes(action.nextRound.taskKey)
                ? state.usedTaskKeys
                : [...state.usedTaskKeys, action.nextRound.taskKey],
              memoryFlipped: [],
              memoryMatchedPairs: [],
              memoryLocked: false,
            }
          : {}),
      };
    }
    case "FINISH_CELEBRATING": {
      if (state.phase !== "celebrating") return state;
      return {
        ...state,
        phase: state.hasSavedSessionResult ? "done" : "saving",
      };
    }
    case "MARK_SAVE_DISPATCHED": {
      if (state.saveDispatched) return state;
      return { ...state, saveDispatched: true };
    }
    case "MARK_SAVED": {
      return {
        ...state,
        saveDispatched: true,
        hasSavedSessionResult: true,
        phase: "done",
      };
    }
    case "EXIT_EARLY": {
      if (state.phase === "done") return state;
      return {
        ...state,
        paused: false,
        completedSession: state.completedSession,
        phase: state.hasSavedSessionResult ? "done" : "saving",
      };
    }
    case "FLIP_MEMORY_CARD": {
      // Ignore flipping a 3rd card while two are being checked, or while locked/matched
      if (
        isInputLocked(state) ||
        state.memoryLocked ||
        state.memoryFlipped.length >= 2 ||
        state.memoryFlipped.includes(action.cardId) ||
        state.memoryMatchedPairs.includes(action.pairId)
      ) {
        return state;
      }
      const nextFlipped = [...state.memoryFlipped, action.cardId];
      if (nextFlipped.length < 2) {
        return { ...state, memoryFlipped: nextFlipped };
      }
      const firstCard = state.currentRound.memoryCards.find(
        (c) => c.cardId === nextFlipped[0],
      );
      if (firstCard && firstCard.pairId === action.pairId) {
        const nextMatched = [...state.memoryMatchedPairs, action.pairId];
        return {
          ...state,
          memoryFlipped: [],
          memoryMatchedPairs: nextMatched,
          memoryLocked: false,
        };
      }
      return {
        ...state,
        memoryFlipped: nextFlipped,
        memoryLocked: true,
      };
    }
    case "RESOLVE_MEMORY_MISMATCH": {
      return {
        ...state,
        memoryFlipped: [],
        memoryLocked: false,
      };
    }
    case "SET_LEVEL": {
      const nextLevel = clampLevel(action.level);
      return {
        ...state,
        gentleLevel: nextLevel,
        currentRound: action.nextRound,
        attempts: 1,
        hintLevel: 0,
        completedWithHelp: false,
      };
    }
    case "RESTART": {
      const autoAdvance =
        state.completedSession && state.gentleLevel < 3
          ? state.gentleLevel + 1
          : state.gentleLevel;
      const nextLevel = clampLevel(action.initialLevel ?? autoAdvance);
      return createInitialGameState({
        sessionClientId: action.sessionClientId,
        language: state.language,
        totalRounds: state.totalRounds,
        initialLevel: nextLevel,
        autoDifficulty: state.autoDifficulty,
        seed: action.seed,
        firstRound: action.firstRound,
        skipIntro: true,
      });
    }
  }
}
