"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import type { ClassRow, GameRow, SessionRow } from "@/components/wonder/shared";
import { CURRICULAR_GOALS, inferCurriculumForGame, PANCHAKOSHA_DOMAINS } from "@/lib/curriculum-preschool-1";
import type { Language } from "@/lib/i18n";
import { categoryCoverage, domainCoverage, mergeCatalogGames } from "@/lib/game-library";

export function DomainReports({
  games,
  sessions,
  classes,
  language,
}: {
  games: GameRow[];
  sessions: SessionRow[];
  classes: ClassRow[];
  language: Language;
}): ReactElement {
  const [classId, setClassId] = useState("all");
  const mergedGames = mergeCatalogGames(games);
  const filtered = classId === "all" ? sessions : sessions.filter((s) => s.class_id === classId);
  const domains = domainCoverage(mergedGames, filtered);
  const categories = categoryCoverage(mergedGames, filtered);
  const largest = Math.max(1, ...domains.map((d) => d.count));

  const counts = new Map<string, number>();
  for (const s of filtered) {
    const g = mergedGames.find((m) => m.id === s.game_id);
    if (!g) continue;
    const mapping = inferCurriculumForGame({ slug: g.slug, category: g.category });
    counts.set(mapping.curricularGoal, (counts.get(mapping.curricularGoal) ?? 0) + 1);
  }
  const goalSummary = Object.values(CURRICULAR_GOALS).map((goal) => ({
    ...goal,
    sessions: counts.get(goal.code) ?? 0,
  }));

  return (
    <section className="domain-report space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="ww-display text-2xl">
          {language === "hi" ? "विकास क्षेत्रों में अभ्यास" : "Development-domain practice"}
        </h3>
        <select
          className="game-field w-auto"
          aria-label="Coverage class"
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
        >
          <option value="all">All classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="domain-bars">
        {domains.map((d) => (
          <div key={d.id}>
            <div className="mb-1 flex justify-between gap-3 text-sm">
              <span>
                {d.icon} {d[language]}
              </span>
              <span>{d.count} sessions</span>
            </div>
            <meter min="0" max={largest} value={d.count} className={`domain-meter domain-${d.id}`} />
            {d.count < 2 && (
              <p className="mt-1 text-xs text-muted-foreground">
                {language === "hi" ? "अभी ज़्यादा अभ्यास नहीं हुआ" : "Not much practised yet"}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Panchakosha Vikas & Preschool-I Goals Summary */}
      <div className="rounded-2xl border border-border bg-muted/30 p-4">
        <h4 className="text-sm font-bold text-slate-900">
          {language === "hi"
            ? "पंचकोश विकास एवं प्रीस्कूल-I पाठ्यक्रम लक्ष्य (CG-1 – CG-13)"
            : "Panchakosha Vikas & Preschool-I Curricular Goals (CG-1 – CG-13)"}
        </h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {PANCHAKOSHA_DOMAINS.map((p) => (
            <span
              key={p.id}
              className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs"
            >
              {language === "hi" ? p.hi : p.en}
            </span>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {goalSummary.map((goal) => (
            <div key={goal.code} className="rounded-xl bg-white p-2.5 text-xs shadow-2xs">
              <div className="flex items-center justify-between font-bold text-primary">
                <span>{goal.code}</span>
                <span>{goal.sessions}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-slate-600">
                {language === "hi" ? goal.hi : goal.en}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="border-b border-border pb-2 text-xs">
            <span>
              {c.icon} {c[language]}
            </span>
            <strong className="mt-1 block text-base">{c.count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
