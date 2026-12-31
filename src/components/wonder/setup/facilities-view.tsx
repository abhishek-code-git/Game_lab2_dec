"use client";

import type { ReactElement } from "react";
import { FACILITY_CATEGORIES } from "@/lib/setup-planner";
import { buildRecommendedFacilities } from "@/lib/setup-templates";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

export function FacilitiesView(): ReactElement {
  const facilities = buildRecommendedFacilities();
  const catLabel = (id: string) => FACILITY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="03"
      title="List of Facilities"
      description="Suggested spaces to consider for comfort, hygiene, safety, and active preschool learning."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {facilities.map((fac) => (
          <article
            key={fac.id}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                {catLabel(fac.category)}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                {fac.requirement_type === "franchise" ? "Recommended" : fac.requirement_type}
              </span>
            </div>
            <h2 className="mt-2 text-base font-bold text-[#1E325C]">{fac.name}</h2>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">{fac.notes}</p>
            <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs font-medium text-slate-700">
              Suggested Qty: <strong>{fac.quantity}</strong>
              {fac.capacity ? ` · ${fac.capacity}` : ""}
            </p>
          </article>
        ))}
      </div>
    </SetupShell>
  );
}
