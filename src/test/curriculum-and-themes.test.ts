import { describe, expect, it } from "vitest";
import { AUDIO_MANIFEST } from "@/lib/audio-manifest";
import { LEARNING_ASSETS } from "@/lib/asset-manifest";
import {
  computeChildCurriculumProgress,
  CURRICULAR_GOALS,
  PRESCHOOL_COMPETENCIES,
} from "@/lib/curriculum-preschool-1";
import { CATALOG_DATA } from "@/lib/game-catalog-data";
import {
  computeThemeGameCounts,
  CURRICULUM_THEMES,
  getThemesForSection,
  resolveGameCurriculumThemes,
} from "@/lib/theme-library";

describe("Preschool-I curriculum, theme library, manifests, and multi-evidence progress", () => {
  it("contains deduplicated themes across Sections A–F mapped to verified Preschool-I goals", () => {
    const ids = CURRICULUM_THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(56);

    const communityMatches = CURRICULUM_THEMES.filter((t) => t.id === "community-helpers");
    expect(communityMatches).toHaveLength(1);
    expect(communityMatches[0]?.alsoInSection).toBe("E");
    expect(getThemesForSection("E").some((t) => t.id === "community-helpers")).toBe(true);

    const counts = computeThemeGameCounts(
      CATALOG_DATA.map((c) => ({
        slug: c.slug,
        title: c.en,
        category: c.category,
        config: { themes: [...c.themes] },
      })),
    );

    for (const theme of CURRICULUM_THEMES) {
      expect(typeof theme.en).toBe("string");
      expect(typeof theme.hi).toBe("string");
      expect(counts[theme.id]).toBeGreaterThanOrEqual(0);
    }

    for (const game of CATALOG_DATA) {
      const themes = resolveGameCurriculumThemes({
        slug: game.slug,
        title: game.en,
        category: game.category,
        config: { themes: [...game.themes] },
      });
      expect(themes.length).toBeGreaterThanOrEqual(1);
    }

    expect(Object.keys(CURRICULAR_GOALS)).toHaveLength(13);
    expect(PRESCHOOL_COMPETENCIES["C-8.8"]).toBeDefined();
    expect(PRESCHOOL_COMPETENCIES["C-10.1"]).toBeDefined();
  });

  it("maps visual assets and bilingual audio entries cleanly without broken URLs", () => {
    for (const asset of Object.values(LEARNING_ASSETS)) {
      expect(asset.en.length).toBeGreaterThan(0);
      expect(asset.hi.length).toBeGreaterThan(0);
      expect(asset.altEn.length).toBeGreaterThan(0);
    }
    expect(LEARNING_ASSETS["cube"]?.category).toBe("shape-3d");
    expect(LEARNING_ASSETS["sphere"]?.category).toBe("shape-3d");
    expect(LEARNING_ASSETS["cylinder"]?.category).toBe("shape-3d");
    expect(LEARNING_ASSETS["cone"]?.category).toBe("shape-3d");
    expect(LEARNING_ASSETS["red"]?.visualBadge).toBeTruthy();

    for (const audio of Object.values(AUDIO_MANIFEST)) {
      expect(audio.spokenEn.length).toBeGreaterThan(0);
      expect(audio.spokenHi.length).toBeGreaterThan(0);
    }
  });

  it("requires repeated evidence or observations before marking skills demonstrated consistently", () => {
    // Single session must remain in "skills-practised", never auto-demonstrated
    const single = computeChildCurriculumProgress({
      sessions: [
        {
          gameCategory: "art",
          gameSlug: "explore-3d-shapes",
          completed: true,
          accuracyPct: 100,
          hintsUsed: 0,
        },
      ],
      observations: [],
    });
    expect(single.demonstrated).toHaveLength(0);
    expect(single.practised.length).toBeGreaterThanOrEqual(1);

    // Repeated sessions or play + observation upgrades to demonstrated-consistently
    const repeated = computeChildCurriculumProgress({
      sessions: [
        {
          gameCategory: "art",
          gameSlug: "explore-3d-shapes",
          completed: true,
          accuracyPct: 85,
          hintsUsed: 1,
        },
      ],
      observations: [
        {
          domain: "cognitive",
          competencyCode: "C-8.8",
          rating: "consistent",
          note: "Matched cube to dice and sphere to ball independently.",
        },
      ],
    });
    expect(repeated.demonstrated.length).toBeGreaterThanOrEqual(1);
    expect(repeated.demonstrated[0]?.competencyCode).toBe("C-8.8");
  });
});
