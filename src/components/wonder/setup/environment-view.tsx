"use client";

import type { ReactElement } from "react";
import { CheckCircle2 } from "lucide-react";
import { buildRecommendedEnvironments } from "@/lib/setup-templates";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

export function EnvironmentView(): ReactElement {
  const rooms = buildRecommendedEnvironments();
  return (
    <SetupShell
      sectionNumber="02"
      title="School Ambience & Environment"
      description="Room-by-room design suggestions covering colour palettes, lighting, layout, hygiene, and accessibility."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {rooms.map((room, idx) => (
          <article
            key={room.area_key}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#1E325C]/10 px-2 py-0.5 text-[11px] font-bold text-[#1E325C]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h2 className="text-lg font-bold text-[#1E325C]">{room.area_name}</h2>
            </div>
            <p className="mt-2 text-sm text-slate-700">{room.ambience_description}</p>

            <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div>
                <dt className="font-bold text-slate-700">Colour Palette</dt>
                <dd className="text-slate-600">{room.colour_palette}</dd>
              </div>
              <div>
                <dt className="font-bold text-slate-700">Lighting &amp; Ventilation</dt>
                <dd className="text-slate-600">{room.lighting_ventilation}</dd>
              </div>
              <div>
                <dt className="font-bold text-slate-700">Furniture &amp; Layout</dt>
                <dd className="text-slate-600">{room.furniture_layout}</dd>
              </div>
              <div>
                <dt className="font-bold text-slate-700">Hygiene &amp; Accessibility</dt>
                <dd className="text-slate-600">
                  {room.cleanliness_hygiene} · {room.accessibility_notes}
                </dd>
              </div>
            </dl>

            {room.checklist.length > 0 && (
              <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                {room.checklist.map((c) => (
                  <li key={c.id} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                    {c.label}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </SetupShell>
  );
}
