"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { BookOpen, Search, Sparkles } from "lucide-react";
import type { GameRow } from "@/components/wonder/shared";
import { GameObjectArt } from "@/components/games/visual-kit/icons";
import {
  getCurriculumForTheme,
  CURRICULAR_GOALS,
} from "@/lib/curriculum-preschool-1";
import type { Language } from "@/lib/i18n";
import {
  computeThemeGameCounts,
  CURRICULUM_THEMES,
  THEME_SECTIONS,
  type CurriculumTheme,
  type ThemeSectionId,
} from "@/lib/theme-library";

export function ThemeCurriculumExplorer({
  games,
  language,
  selectedThemeId,
  onSelectTheme,
  compact = false,
}: {
  games: readonly GameRow[];
  language: Language;
  selectedThemeId?: string | null | undefined;
  onSelectTheme: (theme: CurriculumTheme) => void;
  compact?: boolean | undefined;
}): ReactElement {
  const [sectionFilter, setSectionFilter] = useState<ThemeSectionId | "ALL">("ALL");
  const [search, setSearch] = useState("");

  const counts = useMemo(() => computeThemeGameCounts(games), [games]);

  const visibleSections = useMemo(
    () =>
      sectionFilter === "ALL"
        ? THEME_SECTIONS
        : THEME_SECTIONS.filter((s) => s.id === sectionFilter),
    [sectionFilter],
  );

  const normalizedSearch = search.trim().toLowerCase();

  return (
    <div className="space-y-6">
      {/* Search + Section Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Curriculum sections">
          <button
            type="button"
            role="tab"
            aria-selected={sectionFilter === "ALL"}
            onClick={() => setSectionFilter("ALL")}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              sectionFilter === "ALL"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            ✦ {language === "hi" ? `सभी विषय (${CURRICULUM_THEMES.length})` : `All Themes (${CURRICULUM_THEMES.length})`}
          </button>
          {THEME_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              role="tab"
              aria-selected={sectionFilter === sec.id}
              onClick={() => setSectionFilter(sec.id)}
              className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
                sectionFilter === sec.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {sec.id}. {language === "hi" ? sec.hi : sec.en}
            </button>
          ))}
        </div>

        <label className="flex h-10 min-w-[230px] items-center gap-2 rounded-full border border-input bg-white px-3.5 text-sm shadow-xs">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === "hi" ? "थीम खोजें…" : "Search curriculum themes…"}
            className="w-full bg-transparent outline-none"
          />
        </label>
      </div>

      {/* Sections A–F */}
      <div className="space-y-8">
        {visibleSections.map((sec) => {
          const items = CURRICULUM_THEMES.filter(
            (th) => th.section === sec.id || th.alsoInSection === sec.id,
          ).filter((th) => {
            if (!normalizedSearch) return true;
            const hay = `${th.en} ${th.hi} ${th.descriptionEn} ${th.descriptionHi}`.toLowerCase();
            return hay.includes(normalizedSearch);
          });

          if (items.length === 0) return null;

          return (
            <section
              key={sec.id}
              className={`rounded-3xl border-2 ${sec.accentBorder} ${sec.accentBg} p-5`}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-bold uppercase tracking-wider ${sec.badgeText}`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Section {sec.id}
                  </span>
                  <h3 className="ww-display mt-1.5 text-2xl text-slate-900">
                    {language === "hi" ? sec.hi : sec.en}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {language === "hi" ? sec.descriptionHi : sec.descriptionEn}
                  </p>
                </div>
                <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-700">
                  {items.length} {language === "hi" ? "विषय" : "themes"}
                </span>
              </div>

              <div
                className={`grid gap-4 ${
                  compact
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                }`}
              >
                {items.map((theme) => {
                  const mapping = getCurriculumForTheme(theme.id);
                  const goal = CURRICULAR_GOALS[mapping.curricularGoal];
                  const gameCount = counts[theme.id] ?? 0;
                  const active = selectedThemeId === theme.id;
                  const isLinked = theme.alsoInSection === sec.id;

                  return (
                    <button
                      key={`${sec.id}-${theme.id}`}
                      type="button"
                      onClick={() => onSelectTheme(theme)}
                      className={`group flex flex-col justify-between rounded-2xl border-2 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                        active ? "border-primary ring-4 ring-primary/20" : "border-white/90 hover:border-sky-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-50/70 p-1">
                          <GameObjectArt id={theme.illustrationKey} picture={theme.illustrationKey} size={56} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4
                            className={`font-bold leading-snug text-slate-900 ${
                              language === "hi" ? "font-hindi text-base" : "text-base"
                            }`}
                          >
                            {language === "hi" ? theme.hi : theme.en}
                          </h4>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                            {language === "hi" ? theme.descriptionHi : theme.descriptionEn}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 text-[11px] font-semibold">
                        <span
                          className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-800"
                          title={goal.en}
                        >
                          <Sparkles className="h-3 w-3" />
                          {mapping.curricularGoal} · {mapping.competencyCode}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                            {theme.difficulty}
                          </span>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">
                            {gameCount} {language === "hi" ? "खेल" : gameCount === 1 ? "game" : "games"}
                          </span>
                        </div>
                      </div>
                      {isLinked && (
                        <p className="mt-1.5 text-[10px] font-medium text-teal-700">
                          {language === "hi"
                            ? "अनुभाग A से साझा विषय (दोहराव रहित)"
                            : "Cross-linked from Section A (shared canonical theme)"}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
