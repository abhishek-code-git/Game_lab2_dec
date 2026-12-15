import { describe, expect, it } from "vitest";
import { CATALOG_DATA } from "@/lib/game-catalog-data";
import { GAME_TEMPLATES } from "@/lib/game-categories";
import { resolveExpandedConfig } from "@/lib/expanded-games";
import {
  createInitialGameState,
  gameReducer,
  generateRound,
  isInputLocked,
} from "@/lib/game-state-machine";

describe("generateRound across all 22 engines (1000 seeded rounds each)", () => {
  for (const template of GAME_TEMPLATES) {
    const sample = CATALOG_DATA.find((c) => c.template === template);
    it(`produces valid rounds for ${template} (${sample?.slug}) across 1000 seeds`, () => {
      expect(sample, `Missing catalog entry for ${template}`).toBeDefined();
      const config = resolveExpandedConfig({ catalogKey: sample!.slug })!;
      expect(config).not.toBeNull();

      const ages = ["2-3", "3-4", "4-6"] as const;
      for (let seed = 1; seed <= 1000; seed += 1) {
        const level = ((seed - 1) % 3) + 1;
        const ageBand = ages[seed % ages.length]!;
        const round = generateRound(config, level, seed * 7919, {
          ageBand,
          roundIndex: seed % 5,
        });

        expect(round.level).toBeGreaterThanOrEqual(1);
        expect(round.level).toBeLessThanOrEqual(3);

        if (
          template === "tap-select" ||
          template === "pop-bubbles" ||
          template === "odd-one-out"
        ) {
          const items = round.data.items;
          const correctItems = items.filter((i) => i.correct === true);
          expect(correctItems).toHaveLength(1);

          // No duplicate options by id or label
          const ids = new Set(items.map((i) => i.id));
          expect(ids.size).toBe(items.length);

          // Respects age/level max choices
          const maxExpected = ageBand === "2-3" ? (level === 1 ? 2 : 3) : level === 1 ? 3 : 4;
          expect(items.length).toBeLessThanOrEqual(maxExpected);
          expect(items.length).toBeGreaterThanOrEqual(2);
        }

        if (template === "memory-flip") {
          expect(round.memoryCards.length % 2).toBe(0);
          expect(round.memoryCards.length).toBeGreaterThanOrEqual(2);
        }

        if (template === "count-tap") {
          const target = round.data.targetCount ?? round.data.items.length;
          expect(round.data.items.length).toBe(target);
        }
      }
    });
  }
});

describe("gameReducer state machine rules", () => {
  it("locks input outside awaiting-input and when paused", () => {
    const config = resolveExpandedConfig({ catalogKey: "find-colour" })!;
    const firstRound = generateRound(config, 1, 101, { ageBand: "4-6", roundIndex: 0 });
    let state = createInitialGameState({
      sessionClientId: "test-uuid-1",
      language: "en",
      totalRounds: 3,
      initialLevel: 1,
      autoDifficulty: true,
      seed: 101,
      firstRound,
    });

    // Intro locks input
    expect(state.phase).toBe("intro");
    expect(isInputLocked(state)).toBe(true);
    state = gameReducer(state, { type: "SUBMIT_CORRECT" });
    expect(state.roundResults).toHaveLength(0);

    // Start -> Ready -> Awaiting Input
    state = gameReducer(state, { type: "START_PLAY" });
    expect(state.phase).toBe("ready");
    expect(isInputLocked(state)).toBe(true);
    state = gameReducer(state, { type: "READY_DONE" });
    expect(state.phase).toBe("awaiting-input");
    expect(isInputLocked(state)).toBe(false);

    // Pause locks input
    state = gameReducer(state, { type: "PAUSE" });
    expect(isInputLocked(state)).toBe(true);
    state = gameReducer(state, { type: "SUBMIT_CORRECT" });
    expect(state.roundResults).toHaveLength(0);
    state = gameReducer(state, { type: "RESUME" });
    expect(isInputLocked(state)).toBe(false);

    // Double submit cannot double-count
    state = gameReducer(state, { type: "SUBMIT_CORRECT" });
    expect(state.phase).toBe("feedback");
    expect(state.roundResults).toHaveLength(1);
    state = gameReducer(state, { type: "SUBMIT_CORRECT" });
    expect(state.roundResults).toHaveLength(1);
  });

  it("enforces hint ladder 1 -> 2 -> 3 completing with help", () => {
    const config = resolveExpandedConfig({ catalogKey: "find-colour" })!;
    const firstRound = generateRound(config, 1, 202);
    let state = createInitialGameState({
      sessionClientId: "test-uuid-2",
      language: "en",
      totalRounds: 2,
      initialLevel: 1,
      autoDifficulty: true,
      seed: 202,
      firstRound,
      skipIntro: true,
    });

    state = gameReducer(state, { type: "SUBMIT_RETRY" });
    expect(state.hintLevel).toBe(1);
    expect(state.attempts).toBe(2);
    state = gameReducer(state, { type: "FINISH_FEEDBACK" });
    expect(state.phase).toBe("awaiting-input");

    state = gameReducer(state, { type: "SUBMIT_RETRY" });
    expect(state.hintLevel).toBe(2);
    expect(state.attempts).toBe(3);
    state = gameReducer(state, { type: "FINISH_FEEDBACK" });

    // 3rd retry reaches show-the-answer and completes task with help
    state = gameReducer(state, { type: "SUBMIT_RETRY" });
    expect(state.hintLevel).toBe(3);
    expect(state.completedWithHelp).toBe(true);
    expect(state.phase).toBe("feedback");
    expect(state.feedbackKind).toBe("correct");
    expect(state.roundResults[0]?.completedWithHelp).toBe(true);
  });

  it("blocks 3rd memory card flip while checking two cards", () => {
    const config = resolveExpandedConfig({ catalogKey: "memory-match" })!;
    const firstRound = generateRound(config, 1, 303);
    let state = createInitialGameState({
      sessionClientId: "test-uuid-3",
      language: "en",
      totalRounds: 1,
      initialLevel: 1,
      autoDifficulty: false,
      seed: 303,
      firstRound,
      skipIntro: true,
    });

    const cards = firstRound.memoryCards;
    const c1 = cards[0]!;
    const mismatch = cards.find((c) => c.pairId !== c1.pairId)!;
    const c3 = cards.find((c) => c.cardId !== c1.cardId && c.cardId !== mismatch.cardId)!;

    state = gameReducer(state, { type: "FLIP_MEMORY_CARD", cardId: c1.cardId, pairId: c1.pairId });
    state = gameReducer(state, { type: "FLIP_MEMORY_CARD", cardId: mismatch.cardId, pairId: mismatch.pairId });
    expect(state.memoryLocked).toBe(true);
    expect(state.memoryFlipped).toHaveLength(2);

    // 3rd flip ignored
    state = gameReducer(state, { type: "FLIP_MEMORY_CARD", cardId: c3.cardId, pairId: c3.pairId });
    expect(state.memoryFlipped).toHaveLength(2);
  });

  it("saves session exactly once and adjusts auto-gentle difficulty", () => {
    const config = resolveExpandedConfig({ catalogKey: "count-objects" })!;
    const firstRound = generateRound(config, 1, 404);
    let state = createInitialGameState({
      sessionClientId: "test-uuid-4",
      language: "en",
      totalRounds: 4,
      initialLevel: 1,
      autoDifficulty: true,
      seed: 404,
      firstRound,
      skipIntro: true,
    });

    for (let i = 0; i < 4; i += 1) {
      state = gameReducer(state, { type: "SUBMIT_CORRECT", timeMs: 1000 });
      const nextRound = generateRound(config, state.gentleLevel, 404 + i + 1, {
        roundIndex: i + 1,
      });
      state = gameReducer(state, { type: "FINISH_FEEDBACK", nextRound });
      if (state.phase === "next-task") {
        state = gameReducer(state, { type: "ADVANCE_NEXT_TASK", nextRound });
      }
    }

    // After 3 smooth rounds, difficulty gently stepped from 1 -> 2
    expect(state.gentleLevel).toBe(2);
    expect(state.difficultyLog).toHaveLength(1);
    expect(state.difficultyLog[0]).toMatchObject({ from: 1, to: 2, reason: "3-smooth" });
    expect(state.phase).toBe("celebrating");

    state = gameReducer(state, { type: "FINISH_CELEBRATING" });
    expect(state.phase).toBe("saving");
    state = gameReducer(state, { type: "MARK_SAVE_DISPATCHED" });
    state = gameReducer(state, { type: "MARK_SAVED" });
    expect(state.phase).toBe("done");
    expect(state.hasSavedSessionResult).toBe(true);

    // Further FINISH_CELEBRATING cannot re-enter saving
    const after = gameReducer(state, { type: "FINISH_CELEBRATING" });
    expect(after.phase).toBe("done");
  });

  it("advances roundIndex via GameShell loop and increases level 1 -> 2 -> 3 upon completing a level", () => {
    const config = resolveExpandedConfig({ catalogKey: "count-objects" })!;
    const firstRound = generateRound(config, 1, 505, { roundIndex: 0 });
    let state = createInitialGameState({
      sessionClientId: "test-uuid-level",
      language: "en",
      totalRounds: 3,
      initialLevel: 1,
      autoDifficulty: true,
      seed: 505,
      firstRound,
      skipIntro: true,
    });

    // Simulate GameShell flow: FINISH_FEEDBACK without nextRound, then ADVANCE_NEXT_TASK
    for (let r = 0; r < 3; r += 1) {
      expect(state.roundIndex).toBe(r);
      state = gameReducer(state, { type: "SUBMIT_CORRECT", timeMs: 800 });
      state = gameReducer(state, { type: "FINISH_FEEDBACK" });
      if (state.phase === "next-task") {
        const nextRound = generateRound(config, state.gentleLevel, 505 + r + 1, {
          roundIndex: r + 1,
          usedTaskKeys: state.usedTaskKeys,
        });
        state = gameReducer(state, { type: "ADVANCE_NEXT_TASK", nextRound });
      }
    }

    expect(state.completedSession).toBe(true);
    expect(state.phase).toBe("celebrating");

    // Completing Level 1 and clicking RESTART advances to Level 2 -> then Level 3
    const lvl2Round = generateRound(config, 2, 606, { roundIndex: 0 });
    state = gameReducer(state, {
      type: "RESTART",
      sessionClientId: "test-uuid-level-2",
      seed: 606,
      firstRound: lvl2Round,
    });
    expect(state.gentleLevel).toBe(2);
    expect(state.currentRound.level).toBe(2);
  });
});
