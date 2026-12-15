"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, Eye, Heart, Layers, Pencil, Plus, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GameRow } from "@/components/wonder/shared";
import { supabase } from "@/integrations/supabase/client";
import { inferCurriculumForGame } from "@/lib/curriculum-preschool-1";
import { resolveExpandedConfig } from "@/lib/expanded-games";
import { GAME_CATEGORIES, GAME_THEMES, SKILL_DOMAINS } from "@/lib/game-categories";
import { filterGames, getGameThemes, mergeCatalogGames, type LibraryFilters } from "@/lib/game-library";
import type { Language } from "@/lib/i18n";
import { getThemeById, resolveGameCurriculumThemes, CURRICULUM_THEMES, THEME_SECTIONS } from "@/lib/theme-library";
import { GameArt } from "./game-art";
import { GameEditor } from "./game-editor";
import { ThemeCurriculumExplorer } from "./theme-curriculum-explorer";

export function GameLibrary({
  games,
  language,
  owner = false,
  onUse,
  onPreview,
  onPublish,
  onChanged,
}: {
  games: GameRow[];
  language: Language;
  owner?: boolean;
  onUse?: (game: GameRow) => void;
  onPreview: (game: GameRow) => Promise<void>;
  onPublish?: (game: GameRow) => Promise<void>;
  onChanged?: () => void;
}) {
  const [filters, setFilters] = useState<LibraryFilters>({
    category: "all",
    theme: "all",
    domain: "all",
    age: "all",
    language: "all",
    minutes: "all",
    search: "",
    newOnly: false,
    favouritesOnly: false,
  });
  const [favourites, setFavourites] = useState<string[]>([]);
  const [editor, setEditor] = useState<GameRow | null | undefined>(undefined);
  const [viewMode, setViewMode] = useState<"games" | "themes">("games");
  const [curriculumThemeId, setCurriculumThemeId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [packNotice, setPackNotice] = useState("");

  useEffect(() => {
    void supabase
      .from("game_favourites")
      .select("game_id")
      .then(({ data }) => {
        if (data) setFavourites(data.map((x) => x.game_id));
      });
  }, []);

  function update(key: keyof LibraryFilters, value: string | boolean) {
    setFilters((f) => ({ ...f, [key]: value }));
  }

  async function favourite(game: GameRow) {
    if (game.id.startsWith("catalog-")) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const has = favourites.includes(game.id);
    const { error: err } = has
      ? await supabase
          .from("game_favourites")
          .delete()
          .eq("game_id", game.id)
          .eq("user_id", user.id)
      : await supabase
          .from("game_favourites")
          .insert({ game_id: game.id, user_id: user.id });
    if (err) setError(err.message);
    else setFavourites((v) => (has ? v.filter((id) => id !== game.id) : [...v, game.id]));
  }

  async function pack(game: GameRow) {
    if (game.id.startsWith("catalog-")) return;
    const { error: err } = await supabase
      .from("games")
      .update({ offline_pack: !game.offline_pack })
      .eq("id", game.id);
    if (err) setError(err.message);
    else onChanged?.();
  }

  async function downloadPack() {
    try {
      const selected = games.filter((g) => g.offline_pack && g.status === "published");
      const cache = await caches.open("centennial-game-assets");
      let count = 0;
      for (const g of selected) {
        const cfg = resolveExpandedConfig(g.config);
        const urls = [
          g.cover_image,
          ...Object.values(cfg?.audio ?? {}),
          ...(cfg?.tasks.flatMap((t) =>
            [...t.items, ...(t.targets ?? [])].map((i) => i.picture),
          ) ?? []),
        ].filter((u): u is string => !!u && /^https:\/\//.test(u));
        for (const url of urls) {
          const response = await fetch(url);
          if (response.ok) {
            await cache.put(url, response);
            count += 1;
          } else {
            throw new Error("Some pictures or audio could not be downloaded.");
          }
        }
      }
      setPackNotice(
        `${selected.length} games selected; ${count} pictures/audio cached on this device.`,
      );
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Offline pack could not be downloaded.",
      );
    }
  }

  const catalog = mergeCatalogGames(games);
  const baseShown = filterGames(
    owner ? catalog : catalog.filter((g) => g.status === "published"),
    filters,
    favourites,
  );
  const shown = curriculumThemeId
    ? baseShown.filter((g) => resolveGameCurriculumThemes(g).includes(curriculumThemeId))
    : baseShown;
  const activeCurriculumTheme = curriculumThemeId ? getThemeById(curriculumThemeId) : undefined;

  return (
    <div className="game-library space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase text-secondary-foreground">
            {language === "hi" ? "खोजें · सीखें · खेलें" : "Explore · learn · play"}
          </p>
          <h2 className="ww-display mt-1 text-3xl">
            {language === "hi" ? "छोटी यात्राएँ, बड़ी खोज" : "Little adventures, big discoveries"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {catalog.length}{" "}
            {language === "hi"
              ? "गतिविधियाँ · 9 दुनिया · 5 विकास क्षेत्र"
              : "activities · 9 worlds · 5 development domains"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={viewMode === "games" ? "default" : "outline"}
            onClick={() => setViewMode("games")}
          >
            ✦ {language === "hi" ? `सभी खेल (${catalog.length})` : `All Games (${catalog.length})`}
          </Button>
          <Button
            type="button"
            variant={viewMode === "themes" ? "default" : "outline"}
            onClick={() => setViewMode("themes")}
          >
            <Layers className="h-4 w-4" />
            {language === "hi" ? "पाठ्यक्रम थीम (A–F)" : "Curriculum Themes (A–F)"}
          </Button>
          {owner && (
            <Button onClick={() => setEditor(null)}>
              <Plus />
              New game
            </Button>
          )}
        </div>
      </div>

      {viewMode === "themes" ? (
        <ThemeCurriculumExplorer
          games={owner ? catalog : catalog.filter((g) => g.status === "published")}
          language={language}
          selectedThemeId={curriculumThemeId}
          onSelectTheme={(theme) => {
            setCurriculumThemeId(theme.id);
            setViewMode("games");
          }}
        />
      ) : (
        <>
          {activeCurriculumTheme && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm">
              <span>
                <strong>
                  {language === "hi" ? activeCurriculumTheme.hi : activeCurriculumTheme.en}
                </strong>{" "}
                — {language === "hi" ? activeCurriculumTheme.descriptionHi : activeCurriculumTheme.descriptionEn}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setCurriculumThemeId(null)}
              >
                Clear theme
              </Button>
            </div>
          )}

      <div className="category-tabs" role="tablist" aria-label="Game categories">
        <Button
          role="tab"
          aria-selected={filters.category === "all"}
          variant={filters.category === "all" ? "default" : "outline"}
          onClick={() => update("category", "all")}
        >
          ✦ {language === "hi" ? "सभी दुनिया" : "All worlds"}
        </Button>
        {GAME_CATEGORIES.map((c) => (
          <Button
            key={c.id}
            role="tab"
            aria-selected={filters.category === c.id}
            variant={filters.category === c.id ? "default" : "outline"}
            className={`category-tab category-${c.id}`}
            onClick={() => update("category", c.id)}
          >
            <span className="text-xl">{c.icon}</span>
            {c[language]}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
        <label className="library-search lg:col-span-2">
          <Search className="h-4 w-4" />
          <input
            aria-label="Search games"
            placeholder={language === "hi" ? "गतिविधि खोजें…" : "Search adventures…"}
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
          />
        </label>
        <select
          aria-label="Theme filter"
          className="game-field"
          value={filters.theme ?? "all"}
          onChange={(e) => update("theme", e.target.value)}
        >
          <option value="all">{language === "hi" ? "सभी थीम" : "All themes"}</option>
          <optgroup label={language === "hi" ? "मुख्य खेल थीम" : "Core Play Themes"}>
            {GAME_THEMES.map((th) => (
              <option key={th.id} value={th.id}>
                {th.icon} {th[language]}
              </option>
            ))}
          </optgroup>
          {THEME_SECTIONS.map((sec) => (
            <optgroup key={sec.id} label={`${sec.id}. ${language === "hi" ? sec.hi : sec.en}`}>
              {CURRICULUM_THEMES.filter((ct) => ct.section === sec.id).map((ct) => (
                <option key={ct.id} value={ct.id}>
                  {language === "hi" ? ct.hi : ct.en}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <select
          aria-label="Domain filter"
          className="game-field"
          value={filters.domain}
          onChange={(e) => update("domain", e.target.value)}
        >
          <option value="all">All domains</option>
          {SKILL_DOMAINS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.icon} {d[language]}
            </option>
          ))}
        </select>
        <select
          aria-label="Age filter"
          className="game-field"
          value={filters.age}
          onChange={(e) => update("age", e.target.value)}
        >
          <option value="all">All ages</option>
          {[2, 3, 4, 5, 6].map((a) => (
            <option key={a} value={a}>
              Age {a}
            </option>
          ))}
        </select>
        <select
          aria-label="Language filter"
          className="game-field"
          value={filters.language}
          onChange={(e) => update("language", e.target.value)}
        >
          <option value="all">English & Hindi</option>
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={filters.newOnly}
            onChange={(e) => update("newOnly", e.target.checked)}
          />
          New
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={filters.favouritesOnly}
            onChange={(e) => update("favouritesOnly", e.target.checked)}
          />
          <Heart className="h-4 w-4" />
          Favourites
        </label>
        <span className="ml-auto text-xs text-muted-foreground">
          {shown.length} activities
        </span>
        {owner && (
          <Button size="sm" variant="outline" onClick={() => void downloadPack()}>
            <Download />
            Download offline assets
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {packNotice && (
        <p role="status" className="text-sm text-primary">
          {packNotice}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {shown.map((game) => {
          const cfg = resolveExpandedConfig(game.config ?? { catalogKey: game.slug });
          const isFeatured =
            Boolean(cfg?.featured) || game.tags.includes("featured");
          const themes = getGameThemes(game).slice(0, 2);
          return (
            <motion.article
              key={game.id}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              className={`game-cover-card category-${game.category} rounded-2xl border-2 border-border bg-card shadow-md transition-shadow hover:shadow-xl`}
            >
              <div className="game-cover">
                <GameArt
                  category={game.category}
                  icon={cfg?.icon ?? "🦉"}
                  slug={game.slug}
                />
                {game.cover_image?.startsWith("https://") && (
                  <img
                    className="uploaded-cover"
                    src={game.cover_image}
                    alt={game.title_en}
                  />
                )}
                <span className="age-badge">
                  {game.age_min}–{game.age_max}
                </span>
                {isFeatured ? (
                  <span className="new-ribbon flex items-center gap-1 bg-amber-400 text-amber-950">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                ) : (
                  game.is_new && <span className="new-ribbon">New</span>
                )}
                {!game.id.startsWith("catalog-") && (
                  <Button
                    variant="ghost"
                    size="icon"
                    title={
                      favourites.includes(game.id)
                        ? "Remove favourite"
                        : "Add favourite"
                    }
                    aria-pressed={favourites.includes(game.id)}
                    className="favourite-button"
                    onClick={() => void favourite(game)}
                  >
                    <Heart
                      className={favourites.includes(game.id) ? "fill-current" : ""}
                    />
                  </Button>
                )}
              </div>
              <div className="game-card-body">
                <div className="flex justify-between gap-2 text-xs">
                  <span className="font-semibold text-secondary-foreground">
                    {GAME_CATEGORIES.find((c) => c.id === game.category)?.[language]}
                  </span>
                  <span className="text-muted-foreground">{game.est_minutes} min</span>
                </div>
                <h3 className="ww-display mt-2 text-xl">
                  {language === "hi" ? game.title_hi : game.title_en}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {game.skill_domains.map((d) => {
                    const domain = SKILL_DOMAINS.find((x) => x.id === d);
                    return (
                      <span
                        key={d}
                        className="domain-icon"
                        title={domain?.[language]}
                      >
                        {domain?.icon}
                      </span>
                    );
                  })}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {game.offline_capable ? "Offline ready" : "Online"}
                  </span>
                </div>
                  {themes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {themes.map((th) => (
                      <span
                        key={th}
                        className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                      >
                        {th}
                      </span>
                    ))}
                  </div>
                )}
                {(() => {
                  const curr = inferCurriculumForGame({
                    slug: game.slug,
                    category: game.category,
                    themes: getGameThemes(game),
                    curriculumThemeId: resolveGameCurriculumThemes(game)[0],
                  });
                  return (
                    <p
                      className="mt-1.5 text-[11px] font-semibold text-sky-800"
                      title={curr.learningObjectiveEn}
                    >
                      Preschool-I: {curr.curricularGoal} · {curr.competencyCode}
                    </p>
                  );
                })()}
                <p className="game-learning-goal">
                  {cfg?.tasks[0]?.prompt[language]}
                </p>
                <details className="text-xs text-muted-foreground">
                  <summary>Away from screen</summary>
                  <p className="mt-2">{cfg?.followUp[language]}</p>
                </details>
                <div className="game-card-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void onPreview(game)}
                  >
                    <Eye />
                    Preview
                  </Button>
                  {owner ? (
                    <>
                      {!game.id.startsWith("catalog-") && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit game and assets"
                            onClick={() => setEditor(game)}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant={
                              game.status === "published" ? "outline" : "secondary"
                            }
                            size="sm"
                            onClick={() => void onPublish?.(game)}
                          >
                            {game.status === "published"
                              ? "Unpublish"
                              : "Approve & publish"}
                          </Button>
                        </>
                      )}
                    </>
                  ) : (
                    <Button size="sm" onClick={() => onUse?.(game)}>
                      Play
                    </Button>
                  )}
                </div>
                {owner && (
                  <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                    <span>
                      {game.status === "published"
                        ? "Published"
                        : game.config &&
                            typeof game.config === "object" &&
                            !Array.isArray(game.config) &&
                            game.config["review_state"] === "in_review"
                          ? "In review"
                          : "Draft"}
                    </span>
                    {!game.id.startsWith("catalog-") && (
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={game.offline_pack}
                          onChange={() => void pack(game)}
                        />
                        <Check className="h-3 w-3" />
                        Offline pack
                      </label>
                    )}
                  </div>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
      {shown.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">
          No adventures match these filters.
        </p>
      )}
        </>
      )}
      {editor !== undefined && (
        <GameEditor
          game={editor}
          onClose={() => setEditor(undefined)}
          onSaved={() => onChanged?.()}
        />
      )}
    </div>
  );
}
