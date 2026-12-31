"use client";

import type { ReactElement } from "react";
import { ShieldCheck } from "lucide-react";
import { COMPLIANCE_CATEGORIES } from "@/lib/setup-planner";
import { buildRecommendedCompliance } from "@/lib/setup-templates";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

export function SafetyView(): ReactElement {
  const docs = buildRecommendedCompliance();
  const catLabel = (id: string) => COMPLIANCE_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="05"
      title="Safety, Licensing & Insurance"
      description="Key safety, sanitation, premises, and insurance topics to review for your branch location."
    >
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950">
        <strong>Note:</strong> Statutory requirements vary by state, city, age group, and building
        type. Please confirm exact licensing and safety certificates with your local authority.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {docs.map((doc) => (
          <article
            key={doc.id}
            className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                  {catLabel(doc.category)}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                  {doc.applicability}
                </span>
              </div>
              <h2 className="mt-1 text-base font-bold text-[#1E325C]">{doc.name}</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{doc.notes}</p>
            </div>
          </article>
        ))}
      </div>
    </SetupShell>
  );
}
