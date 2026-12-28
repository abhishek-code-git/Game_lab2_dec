import { AUDIO_MANIFEST } from "@/lib/audio-manifest";
import { uiCopy } from "@/lib/i18n";
import { DEFAULT_CURRICULUM_LESSONS } from "@/lib/curriculum-data";
import { getLessonTeachingStatus } from "@/components/wonder/teacher-views";
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CATALOG_DATA } from "@/lib/game-catalog-data";
import { GAME_CATEGORIES, SKILL_DOMAINS } from "@/lib/game-categories";
import { buildExpandedTasks, expandedConfigSchema, resolveExpandedConfig } from "@/lib/expanded-games";
import { filterGames, nextGentleLevel, type LibraryFilters } from "@/lib/game-library";
import { evaluateTrace, getTracingGuideMeta } from "@/lib/tracing";
import { mergeCatalogGames } from "@/lib/game-library";
import type { GameRow } from "@/components/wonder/shared";

const BASE_FILTERS: LibraryFilters = {
  category: "all",
  theme: "all",
  domain: "all",
  age: "all",
  language: "all",
  minutes: "all",
  search: "",
  newOnly: false,
  favouritesOnly: false,
};

describe("games expansion catalog and rules", () => {
  it("ships 105 games spanning all 9 categories and valid bilingual configs", () => {
    expect(CATALOG_DATA).toHaveLength(105);
    expect(GAME_CATEGORIES).toHaveLength(9);
    expect(SKILL_DOMAINS).toHaveLength(5);

    const representedCategories = new Set(CATALOG_DATA.map((item) => item.category));
    for (const cat of GAME_CATEGORIES) {
      expect(representedCategories.has(cat.id)).toBe(true);
    }

    for (const entry of CATALOG_DATA) {
      const resolved = resolveExpandedConfig({ catalogKey: entry.slug });
      expect(resolved, `missing config for ${entry.slug}`).not.toBeNull();
      expect(expandedConfigSchema.safeParse(resolved).success, `invalid schema for ${entry.slug}`).toBe(true);
      const tasksHi = buildExpandedTasks({ catalogKey: entry.slug }, "hi", `${entry.min}-${entry.max}`);
      expect(tasksHi && tasksHi.length > 0, `no tasks for ${entry.slug}`).toBe(true);
    }
  });

  it("filters games by category, domain, age, search, and favourites", () => {
    const sample: GameRow[] = [
      {
        id: "g-1",
        slug: "count-objects",
        title_en: "Count the Objects",
        title_hi: "चीज़ें गिनो",
        topic: "numbers",
        category: "numbers",
        skill_domains: ["cognitive"],
        template: "count-tap",
        age_min: 3,
        age_max: 6,
        est_minutes: 5,
        languages: ["en", "hi"],
        status: "published",
        offline_capable: true,
        offline_pack: true,
        is_new: true,
        difficulty_default: 1,
        tags: ["numbers"],
        config: { catalogKey: "count-objects" },
        cover_image: null,
        levels: [],
        voice_script: {},
        approved_at: null,
        approved_by: null,
      },
      {
        id: "g-2",
        slug: "trace-hindi-swar",
        title_en: "Trace Hindi Swar",
        title_hi: "हिंदी स्वर लिखो",
        topic: "writing",
        category: "writing",
        skill_domains: ["physical", "language"],
        template: "trace",
        age_min: 4,
        age_max: 6,
        est_minutes: 8,
        languages: ["hi"],
        status: "published",
        offline_capable: true,
        offline_pack: false,
        is_new: false,
        difficulty_default: 1,
        tags: ["writing", "hindi"],
        config: { catalogKey: "trace-hindi-swar" },
        cover_image: null,
        levels: [],
        voice_script: {},
        approved_at: null,
        approved_by: null,
      },
    ];

    expect(filterGames(sample, { ...BASE_FILTERS, category: "writing" }).map((g) => g.id)).toEqual(["g-2"]);
    expect(filterGames(sample, { ...BASE_FILTERS, domain: "physical" }).map((g) => g.id)).toEqual(["g-2"]);
    expect(filterGames(sample, { ...BASE_FILTERS, age: "3" }).map((g) => g.id)).toEqual(["g-1"]);
    expect(filterGames(sample, { ...BASE_FILTERS, minutes: "5" }).map((g) => g.id)).toEqual(["g-1"]);
    expect(filterGames(sample, { ...BASE_FILTERS, search: "स्वर" }).map((g) => g.id)).toEqual(["g-2"]);
    expect(filterGames(sample, { ...BASE_FILTERS, favouritesOnly: true }, ["g-1"]).map((g) => g.id)).toEqual(["g-1"]);
  });

  it("adapts difficulty gently between levels 1 and 3", () => {
    expect(nextGentleLevel(1, 3, 0)).toBe(2);
    expect(nextGentleLevel(3, 4, 0)).toBe(3);
    expect(nextGentleLevel(2, 0, 3)).toBe(1);
    expect(nextGentleLevel(1, 0, 4)).toBe(1);
    expect(nextGentleLevel(2, 1, 1)).toBe(2);
  });

  it("accepts an on-guide trace and rejects an off-guide trace", () => {
    const guide = Array.from({ length: 15 }, (_, i) => ({ x: 10 + i * 10, y: 20 }));
    const goodInk = Array.from({ length: 15 }, (_, i) => ({ x: 11 + i * 10, y: 22 }));
    const farInk = Array.from({ length: 15 }, (_, i) => ({ x: 10 + i * 10, y: 220 }));
    expect(evaluateTrace(guide, goodInk, 1).accepted).toBe(true);
    expect(evaluateTrace(guide, farInk, 1).accepted).toBe(false);

    // Verify fast-swipe interpolation fills sparse pointer jumps cleanly
    const sparseFastSwipe = [
      { x: 10, y: 20 },
      { x: 150, y: 20 },
    ];
    expect(evaluateTrace(guide, sparseFastSwipe, 1).accepted).toBe(true);
  });

  it("provides countable visual clusters for greater/fewer, Hindi phonics for tracing, stacked rows for pyramid-rush, and all curriculum themes in filterGames", () => {
    const moreOrLess = resolveExpandedConfig({ catalogKey: "more-or-less" });
    expect(moreOrLess).not.toBeNull();
    const t0 = moreOrLess!.tasks[0]!;
    expect(t0.items[0]?.visualCount).toBeGreaterThan(t0.items[1]?.visualCount ?? 0);

    const pyramid = resolveExpandedConfig({ catalogKey: "pyramid-rush" });
    expect(pyramid?.tasks[0]?.items[0]?.id).toBe("row1");
    expect(pyramid?.tasks[1]?.items.length).toBe(4);

    const hindiMeta = getTracingGuideMeta("अ");
    expect(hindiMeta.wordHi).toContain("अनार");
    expect(hindiMeta.spokenHi).toContain("अनार");
    const enMeta = getTracingGuideMeta("A");
    expect(enMeta.wordEn).toBe("A for Apple");

    // Verify concept-teaching visual aids & no-spoiler phonics/spatial prompts
    const addApples = resolveExpandedConfig({ catalogKey: "add-apples" });
    expect(addApples?.tasks[0]?.visualAid?.kind).toBe("addition");

    const missingNum = resolveExpandedConfig({ catalogKey: "missing-number" });
    expect(missingNum?.tasks[0]?.visualAid?.kind).toBe("number-line");

    const beforeAfter = resolveExpandedConfig({ catalogKey: "before-after" });
    expect(beforeAfter?.tasks[0]?.visualAid?.kind).toBe("number-line");

    const firstLetter = resolveExpandedConfig({ catalogKey: "first-letter" });
    expect(firstLetter?.tasks[0]?.visualAid?.kind).toBe("phonics-picture");

    const phonicsPop = resolveExpandedConfig({ catalogKey: "english-phonics-pop" });
    expect(phonicsPop?.tasks[0]?.visualAid?.kind).toBe("phonics-picture");
    for (const item of phonicsPop?.tasks[0]?.items ?? []) {
      expect(item.label.en).not.toMatch(/\(.*\)/);
    }

    const hindiLetters = resolveExpandedConfig({ catalogKey: "hindi-swar-vyanjan" });
    for (const item of hindiLetters?.tasks[0]?.items ?? []) {
      expect(item.label.hi).not.toMatch(/\(.*\)/);
    }

    const spatial = resolveExpandedConfig({ catalogKey: "spatial-concepts" });
    expect(spatial?.tasks[0]?.visualAid?.kind).toBe("spatial-scene");

    // Verify all animal/bird recordings point to real bundled audio files in public/
    for (const audioKey of [
      "animal-cow",
      "animal-dog",
      "animal-cat",
      "animal-elephant",
      "animal-lion",
      "animal-frog",
      "animal-sheep",
      "bird-duck",
      "bird-peacock",
      "bird-parrot",
      "bird-owl",
    ]) {
      const localUrl = AUDIO_MANIFEST[audioKey]?.localAudioUrl;
      expect(localUrl).toBeTruthy();
      const absPath = path.join(process.cwd(), "public", localUrl!.replace(/^\//, ""));
      expect(fs.existsSync(absPath)).toBe(true);
    }

    // Verify simplified 5-tab teacher navigation and real lesson status derivation
    expect(uiCopy.en.navTeacher).toHaveLength(5);
    expect(uiCopy.hi.navTeacher).toHaveLength(5);
    const sampleLesson = DEFAULT_CURRICULUM_LESSONS[0]!;
    expect(
      getLessonTeachingStatus({
        lesson: sampleLesson,
        classId: "cls-1",
        sessions: [],
        games: [],
      }),
    ).toBe("Not Started");
    expect(
      getLessonTeachingStatus({
        lesson: sampleLesson,
        classId: "cls-1",
        sessions: [
          {
            id: "s-1",
            class_id: "cls-1",
            teacher_id: "t-1",
            game_id: `catalog-${sampleLesson.gameSlug}`,
            mode: "teacher_led",
            language: "en",
            completed: false,
            status: "in_progress",
            help_requests: 0,
            paused_total_ms: 0,
            started_at: new Date().toISOString(),
            ended_at: null,
          },
        ],
        games: [],
      }),
    ).toBe("In Progress");
    expect(
      getLessonTeachingStatus({
        lesson: sampleLesson,
        classId: "cls-1",
        sessions: [
          {
            id: "s-2",
            class_id: "cls-1",
            teacher_id: "t-1",
            game_id: `catalog-${sampleLesson.gameSlug}`,
            mode: "teacher_led",
            language: "en",
            completed: true,
            status: "completed",
            help_requests: 0,
            paused_total_ms: 0,
            started_at: new Date().toISOString(),
            ended_at: new Date().toISOString(),
          },
        ],
        games: [],
      }),
    ).toBe("Completed");

    const allCatalog = mergeCatalogGames([]);
    expect(filterGames(allCatalog, { ...BASE_FILTERS, theme: "colours" }).length).toBeGreaterThan(0);
    expect(filterGames(allCatalog, { ...BASE_FILTERS, theme: "festivals" }).length).toBeGreaterThan(0);
    expect(filterGames(allCatalog, { ...BASE_FILTERS, theme: "pre-number-concepts" }).length).toBeGreaterThan(0);

    // Verify syllabus concept visual aids on colour-hunt and ten-frame numbers
    const bubbles = resolveExpandedConfig({ catalogKey: "number-bubbles" });
    expect(bubbles?.tasks[0]?.visualAid?.kind).toBe("ten-frame");
    const colourHunt = resolveExpandedConfig({ catalogKey: "find-all-colour" });
    expect(colourHunt?.tasks[0]?.visualAid?.kind).toBe("colour-swatch");
    // Ensure zero Wonder World strings remain in owl / audio voice lines
    expect(AUDIO_MANIFEST["bird-owl"]?.spokenEn).not.toMatch(/wonder/i);
    expect(AUDIO_MANIFEST["bird-owl"]?.spokenHi).not.toMatch(/वंडर/);
    expect(AUDIO_MANIFEST["bird-owl"]?.spokenEn).toContain("The Centennial School");
  });
});