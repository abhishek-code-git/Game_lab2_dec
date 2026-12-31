"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  ClipboardCheck,
  Compass,
  Package,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  computeReadinessSummary,
  loadSetupPlanner,
  type SetupPlannerBundle,
} from "@/lib/setup-planner";
import { SetupShell, StatusPill } from "@/components/wonder/setup/setup-shell";

const SECTION_META = {
  gallery: {
    icon: Camera,
    preview: "/images/campus/concept-classroom.jpg",
    accent: "text-teal-700 bg-teal-50 border-teal-200",
  },
  environment: {
    icon: Sparkles,
    preview: "/images/campus/concept-play-area.jpg",
    accent: "text-sky-700 bg-sky-50 border-sky-200",
  },
  facilities: {
    icon: Building2,
    preview: "/images/campus/campus-05.jpg",
    accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
  },
  equipment: {
    icon: Package,
    preview: null,
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  safety: {
    icon: ShieldCheck,
    preview: null,
    accent: "text-amber-800 bg-amber-50 border-amber-200",
  },
} as const;

export function SetupReadinessOverview({ embedded = false }: { embedded?: boolean }): ReactElement {
  const [bundle, setBundle] = useState<SetupPlannerBundle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void loadSetupPlanner().then((data) => {
      if (!active) return;
      setBundle(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(
    () => (bundle ? computeReadinessSummary(bundle) : null),
    [bundle],
  );

  const content = loading || !bundle || !summary ? (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ))}
    </div>
  ) : (
    <div className="space-y-6">
      {/* Top Overview Bar: Real Overall Progress + Next Recommended Action */}
      <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Overall Readiness
              </p>
              <p className="mt-1 text-4xl font-bold tracking-tight text-[#1E325C]">
                {summary.overallPct}%
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Calculated live from saved references, rooms, facilities, equipment, and verified documents.
              </p>
            </div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <ClipboardCheck className="h-6 w-6" />
            </span>
          </div>
          <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-500"
              style={{ width: `${summary.overallPct}%` }}
            />
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-[#1E325C]/15 bg-[#1E325C] p-6 text-white shadow-xs">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold text-white">
              <Compass className="h-3.5 w-3.5" /> Next Recommended Action
            </span>
            <h2 className="mt-3 text-xl font-bold leading-snug">{summary.nextAction.label}</h2>
            <p className="mt-1.5 text-sm text-slate-200">{summary.nextAction.reason}</p>
          </div>
          <div className="mt-5">
            <Button
              asChild
              className="rounded-xl bg-white text-[#1E325C] hover:bg-slate-100"
            >
              <Link href={summary.nextAction.href}>
                Go to section <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </div>

      {/* 5 Section Cards */}
      <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {summary.sections.map((section) => {
          const meta = SECTION_META[section.id];
          const Icon = meta.icon;
          return (
            <Link
              key={section.id}
              href={section.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-teal-600/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              {meta.preview ? (
                <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                  <img
                    src={meta.preview}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#1E325C] shadow-xs">
                    {section.number}
                  </span>
                </div>
              ) : (
                <div className="flex h-32 w-full items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border ${meta.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#1E325C] shadow-xs">
                    {section.number}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <StatusPill status={section.status} />
                  <span className="text-xs font-bold text-[#1E325C]">{section.progress}%</span>
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-[#1E325C] group-hover:text-teal-700">
                  {section.title}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                  {section.description}
                </p>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all duration-300"
                      style={{ width: `${section.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-slate-500">
                      {section.detailLabel}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-teal-700">
                      Open Section <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
        <strong className="text-[#1E325C]">Design Suggestion Showcase:</strong> Every campus photo,
        room ambience idea, facility list, and equipment guide here is an optional design suggestion
        to inspire your branch — nothing is mandatory. Adapt freely to your space, local rules, and
        budget.
      </p>
    </div>
  );

  if (embedded) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Optional Campus Design Suggestions
            </p>
            <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-[#1E325C] sm:text-3xl">
              School Setup &amp; Design Guide
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Explore curated campus design photos, room layout ideas, facilities, equipment, and
              safety checklists — shared strictly as helpful inspiration for your school.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-xl bg-white">
            <Link href="/owner/setup">
              Open Full Workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        {bundle?.notice && (
          <p className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950">
            {bundle.notice}
          </p>
        )}
        {content}
      </div>
    );
  }

  return (
    <SetupShell
      isLanding
      title="School Setup & Readiness"
      description="Organise your school launch across five focused sections — every percentage and alert is calculated from your real saved records."
      storageMode={bundle?.storageMode ?? "local"}
      notice={bundle?.notice}
      progress={summary?.overallPct ?? 0}
    >
      {content}
    </SetupShell>
  );
}
