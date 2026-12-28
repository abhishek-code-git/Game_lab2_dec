"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { Globe, Lock, Play, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { CATALOG_DATA, type CatalogEntry } from "@/lib/game-catalog-data";
import { GAME_CATEGORIES } from "@/lib/game-categories";
import type { Language } from "@/lib/i18n";
import { CURRICULUM_THEMES, THEME_SECTIONS, resolveGameCurriculumThemes } from "@/lib/theme-library";
import { GameArt } from "@/components/games/game-art";
import { WonderCharacter } from "@/components/games/visual-kit/characters";

export function ChildHomeHub({
  language,
  recentSlugs,
  onToggleLanguage,
  onSelectGame,
  onOpenAdultExit,
}: {
  language: Language;
  recentSlugs: readonly string[];
  onToggleLanguage: (lang: Language) => void;
  onSelectGame: (entry: CatalogEntry) => void;
  onOpenAdultExit: () => void;
}): ReactElement {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedThemeId, setSelectedThemeId] = useState<string>("all");

  const recentEntries = useMemo(
    () =>
      recentSlugs
        .map((s) => CATALOG_DATA.find((c) => c.slug === s))
        .filter((x): x is CatalogEntry => Boolean(x))
        .slice(0, 4),
    [recentSlugs],
  );

  const recommended = useMemo(
    () =>
      CATALOG_DATA.filter((c) => c.featured || c.isNew).slice(0, 6),
    [],
  );

  const filteredGames = useMemo(() => {
    return CATALOG_DATA.filter((entry) => {
      if (selectedCategory !== "all" && entry.category !== selectedCategory) return false;
      if (selectedThemeId !== "all") {
        const mapped = resolveGameCurriculumThemes({
          slug: entry.slug,
          title: entry.en,
          category: entry.category,
          config: { themes: [...entry.themes] },
        });
        if (!mapped.includes(selectedThemeId)) return false;
      }
      return true;
    }).slice(0, 36);
  }, [selectedCategory, selectedThemeId]);

  return (
    <div className="min-h-dvh w-full overflow-y-auto bg-gradient-to-br from-sky-100 via-amber-50 to-pink-100/70 p-4 pb-16 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Welcoming Top Bar */}
        <header className="overflow-hidden rounded-[32px] border-4 border-white bg-white/95 shadow-xl">
          <div className="h-2.5 w-full bg-gradient-to-r from-sky-400 via-emerald-400 via-50% to-amber-400" />
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-4">
              <WonderCharacter character="wonder" state="wave" size={68} />
              <div>
                <h1
                  className={`ww-display text-2xl font-bold leading-tight text-primary sm:text-3xl ${
                    language === "hi" ? "font-hindi" : ""
                  }`}
                >
                  {language === "hi"
                    ? "द सेंटेंनियल स्कूल"
                    : "The Centennial School"}
                </h1>
                <p className="text-[11px] font-semibold tracking-wide text-slate-500">
                  {language === "hi"
                    ? "श्रीराम सेंटेंनियल एजुकेशन फाउंडेशन"
                    : "Shriram Centennial Education Foundation"}
                </p>
                <p className="text-sm font-bold text-rose-600">
                  {language === "hi"
                    ? "सेंटेंनियल डिस्कवरी एंड प्ले हब — खेलने के लिए कोई सुंदर चित्र चुनें!"
                    : "Centennial Discovery and Play Hub — tap a cheerful picture to play!"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleLanguage(language === "en" ? "hi" : "en")}
                className="flex min-h-[52px] items-center gap-2 rounded-full border-2 border-sky-300 bg-sky-100 px-5 text-base font-bold text-sky-900 shadow-sm hover:bg-sky-200"
              >
                <Globe className="h-5 w-5" />
                {language === "en" ? "हिन्दी" : "English"}
              </button>
              <button
                type="button"
                onClick={onOpenAdultExit}
                aria-label="Adult exit"
                className="flex min-h-[52px] items-center gap-2 rounded-full border-2 border-amber-200 bg-amber-50 px-5 text-sm font-bold text-amber-900 shadow-sm hover:bg-amber-100"
              >
                <Lock className="h-4 w-4" />
                {language === "hi" ? "शिक्षक" : "Teacher Exit"}
              </button>
            </div>
          </div>
        </header>

        {/* Recently Played */}
        {recentEntries.length > 0 && (
          <section className="space-y-3">
            <h2 className="ww-display text-xl font-bold text-slate-800 sm:text-2xl">
              {language === "hi" ? "हाल ही में खेले गए खेल" : "Recently Played"}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentEntries.map((entry) => (
                <motion.button
                  key={`recent-${entry.slug}`}
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onSelectGame(entry)}
                  className="flex items-center gap-4 rounded-[28px] border-4 border-white bg-white p-4 text-left shadow-md hover:border-emerald-300"
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-2xl">
                    <GameArt category={entry.category} icon={entry.icon} slug={entry.slug} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-bold text-slate-900">
                      {language === "hi" ? entry.hi : entry.en}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-bold text-white">
                      <Play className="h-3 w-3 fill-current" />
                      {language === "hi" ? "खेलें" : "Play"}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Learning Activities */}
        <section className="space-y-3">
          <h2 className="ww-display flex items-center gap-2 text-xl font-bold text-slate-800 sm:text-2xl">
            <Sparkles className="h-6 w-6 text-amber-500" />
            {language === "hi" ? "आज की विशेष गतिविधियाँ" : "Recommended Learning Adventures"}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((entry) => (
              <motion.button
                key={`rec-${entry.slug}`}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectGame(entry)}
                className="flex flex-col justify-between overflow-hidden rounded-[32px] border-4 border-white bg-white text-left shadow-lg hover:border-amber-300"
              >
                <div className="relative h-40 w-full">
                  <GameArt category={entry.category} icon={entry.icon} slug={entry.slug} />
                  <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-amber-950 shadow">
                    ★ {language === "hi" ? "विशेष" : "Featured"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {language === "hi" ? entry.hi : entry.en}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500">
                      Age {entry.min}–{entry.max}
                    </p>
                  </div>
                  <span className="flex min-h-[52px] min-w-[52px] items-center justify-center rounded-full bg-emerald-500 px-5 text-lg font-bold text-white shadow">
                    <Play className="mr-1 h-5 w-5 fill-current" />
                    {language === "hi" ? "खेलें" : "Play"}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Category & Theme Pills + Full Friendly Tiles */}
        <section className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedThemeId("all");
              }}
              className={`shrink-0 rounded-full border-2 px-5 py-2.5 text-base font-bold ${
                selectedCategory === "all" && selectedThemeId === "all"
                  ? "border-sky-600 bg-sky-600 text-white"
                  : "border-white bg-white text-slate-700"
              }`}
            >
              ✦ {language === "hi" ? "सभी खेल" : "All Worlds"}
            </button>
            {GAME_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(c.id);
                  setSelectedThemeId("all");
                }}
                className={`shrink-0 rounded-full border-2 px-4 py-2.5 text-base font-bold ${
                  selectedCategory === c.id
                    ? "border-sky-600 bg-sky-600 text-white"
                    : "border-white bg-white text-slate-700"
                }`}
              >
                {c.icon} {c[language]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="All themes dropdown"
              value={selectedThemeId}
              onChange={(e) => {
                setSelectedThemeId(e.target.value);
                if (e.target.value !== "all") setSelectedCategory("all");
              }}
              className="min-h-[48px] rounded-full border-2 border-emerald-300 bg-white px-4 text-base font-bold text-emerald-950 shadow-sm"
            >
              <option value="all">{language === "hi" ? "सभी थीम (A–F)" : "All Themes (A–F)"}</option>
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

            <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
              {CURRICULUM_THEMES.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => {
                    setSelectedThemeId(selectedThemeId === th.id ? "all" : th.id);
                    setSelectedCategory("all");
                  }}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
                    selectedThemeId === th.id
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-emerald-200 bg-emerald-50 text-emerald-900"
                  }`}
                >
                  {language === "hi" ? th.hi : th.en}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredGames.map((entry) => (
              <motion.button
                key={entry.slug}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectGame(entry)}
                className="flex flex-col justify-between overflow-hidden rounded-[28px] border-4 border-white bg-white text-left shadow-md hover:border-sky-300"
              >
                <div className="h-32 w-full">
                  <GameArt category={entry.category} icon={entry.icon} slug={entry.slug} />
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <span className="text-lg font-bold text-slate-900">
                    {language === "hi" ? entry.hi : entry.en}
                  </span>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                    <Play className="h-5 w-5 fill-current" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
