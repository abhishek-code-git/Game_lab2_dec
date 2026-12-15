import type { GameRow, SessionRow } from "@/components/wonder/shared";
import { CATALOG_DATA } from "./game-catalog-data";
import { GAME_CATEGORIES, SKILL_DOMAINS } from "./game-categories";
import { inferCurriculumForGame } from "./curriculum-preschool-1";
import { PRESCHOOL_1_OUTCOMES, type CurriculumLevel, type InteractionMode } from "./curriculum-data";
import { resolveGameCurriculumThemes } from "./theme-library";

export type LibraryFilters = {
  category: string;
  theme?: string;
  domain: string;
  age: string;
  language: string;
  minutes: string;
  search: string;
  newOnly: boolean;
  favouritesOnly: boolean;
};

const HIDDEN_REPLACED_SLUGS = new Set([
  "garden-helper",
  "everyday-sounds",
  "match-shadow",
  "healthy-plate",
]);

export function getGameThemes(game: GameRow): string[] {
  const catalog = CATALOG_DATA.find((c) => c.slug === game.slug);
  const fromConfig =
    game.config &&
    typeof game.config === "object" &&
    !Array.isArray(game.config) &&
    Array.isArray(game.config["themes"])
      ? game.config["themes"].filter((t): t is string => typeof t === "string")
      : [];
  const merged = new Set<string>([
    ...(catalog?.themes ?? []),
    ...fromConfig,
    ...game.tags,
  ]);
  return Array.from(merged);
}

/**
 * Merges DB games with catalog entries so all 86 games (including the 24 Prompt B games)
 * appear cleanly in libraries and filters even before a remote SQL seed runs.
 */
export function mergeCatalogGames(dbGames: GameRow[]): GameRow[] {
  const filteredDb = dbGames.filter((g) => !HIDDEN_REPLACED_SLUGS.has(g.slug));
  const bySlug = new Map(filteredDb.map((g) => [g.slug, g]));

  const merged: GameRow[] = [...filteredDb];
  for (const entry of CATALOG_DATA) {
    if (bySlug.has(entry.slug)) continue;
    const cat = GAME_CATEGORIES.find((c) => c.id === entry.category);
    merged.push({
      id: `catalog-${entry.slug}`,
      slug: entry.slug,
      title_en: entry.en,
      title_hi: entry.hi,
      topic: entry.category,
      category: entry.category,
      skill_domains: [...(entry.domains ?? cat?.domains ?? ["cognitive"])],
      template: entry.template,
      age_min: entry.min,
      age_max: entry.max,
      est_minutes: 5,
      languages: ["en", "hi"],
      status: "published",
      offline_capable: true,
      offline_pack: false,
      is_new: Boolean(entry.isNew),
      difficulty_default: 1,
      tags: [...entry.themes, ...(entry.featured ? ["featured"] : [])],
      config: { catalogKey: entry.slug, themes: [...entry.themes], featured: Boolean(entry.featured) },
      cover_image: null,
      levels: [{ level: 1 }, { level: 2 }, { level: 3 }],
      voice_script: {},
      approved_at: null,
      approved_by: null,
    });
  }
  return merged;
}

export function filterGames(
  games: GameRow[],
  filters: LibraryFilters,
  favourites: string[] = [],
): GameRow[] {
  return games.filter((g) => {
    const themeFilter = filters.theme ?? "all";
    const themes = getGameThemes(g);
    const currThemes =
      themeFilter !== "all" ? resolveGameCurriculumThemes(g) : [];
    return (
      (filters.category === "all" || g.category === filters.category) &&
      (themeFilter === "all" ||
        themes.includes(themeFilter) ||
        currThemes.includes(themeFilter)) &&
      (filters.domain === "all" || g.skill_domains.includes(filters.domain)) &&
      (filters.age === "all" ||
        (g.age_min <= Number(filters.age) && g.age_max >= Number(filters.age))) &&
      (filters.language === "all" || g.languages.includes(filters.language)) &&
      (filters.minutes === "all" || g.est_minutes <= Number(filters.minutes)) &&
      (!filters.newOnly || g.is_new) &&
      (!filters.favouritesOnly || favourites.includes(g.id)) &&
      `${g.title_en} ${g.title_hi} ${g.tags.join(" ")} ${themes.join(" ")}`
        .toLowerCase()
        .includes(filters.search.toLowerCase())
    );
  });
}

export function domainCoverage(games: GameRow[], sessions: SessionRow[]) {
  return SKILL_DOMAINS.map((d) => ({
    ...d,
    count: sessions.filter((s) =>
      games.find((g) => g.id === s.game_id)?.skill_domains.includes(d.id),
    ).length,
  }));
}

export function categoryCoverage(games: GameRow[], sessions: SessionRow[]) {
  return GAME_CATEGORIES.map((c) => ({
    ...c,
    count: sessions.filter((s) => games.find((g) => g.id === s.game_id)?.category === c.id)
      .length,
  }));
}

export function nextGentleLevel(current: number, smooth: number, attempts: number) {
  if (attempts >= 3) return Math.max(1, current - 1);
  if (smooth >= 3) return Math.min(3, current + 1);
  return current;
}

export type GameClassroomMeta = {
  interactionMode: InteractionMode;
  curriculumLevel: CurriculumLevel | "Both";
  curricularGoal: string;
  competencyCode: string;
  outcomeCodes: string[];
  /** Always false for digital Game Lab activities so source-prescribed PDF tasks remain distinct. */
  isSourcePrescribed: false;
};

export function resolveGameClassroomMeta(game: Pick<GameRow, "slug" | "category" | "template" | "age_min" | "age_max" | "tags" | "config">): GameClassroomMeta {
  const cfg = (game.config ?? {}) as Record<string, unknown>;
  const themesFromCfg = Array.isArray(cfg["themes"])
    ? cfg["themes"].filter((t): t is string => typeof t === "string")
    : undefined;
  const mapping = inferCurriculumForGame({
    slug: game.slug,
    category: game.category,
    themes: themesFromCfg ?? game.tags,
  });
  const matchingOutcomes = PRESCHOOL_1_OUTCOMES
    .filter((o) => o.competencyCode === mapping.competencyCode)
    .map((o) => o.code);

  let interactionMode: InteractionMode = "both";
  if (game.template === "trace" || game.template === "paint-fill" || game.template === "path-guide") {
    interactionMode = "touchscreen";
  } else if (game.template === "story-branch" || game.template === "sound-pad") {
    interactionMode = "both";
  }

  let curriculumLevel: CurriculumLevel | "Both" = "Both";
  if (game.age_max <= 4) curriculumLevel = "Preschool-I";
  else if (game.age_min >= 4) curriculumLevel = "Preschool-II";

  return {
    interactionMode,
    curriculumLevel,
    curricularGoal: mapping.curricularGoal,
    competencyCode: mapping.competencyCode,
    outcomeCodes: matchingOutcomes.length > 0 ? matchingOutcomes : [mapping.competencyCode],
    isSourcePrescribed: false,
  };
}
