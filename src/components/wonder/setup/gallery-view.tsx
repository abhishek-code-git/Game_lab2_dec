"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { X } from "lucide-react";
import {
  BUILTIN_GALLERY_ITEMS,
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryItem,
} from "@/lib/setup-planner";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

export function GalleryView(): ReactElement {
  const [filter, setFilter] = useState<"all" | "inspiration" | "campus" | GalleryCategory>("all");
  const [active, setActive] = useState<GalleryItem | null>(null);

  const visible = useMemo(() => {
    if (filter === "all") return BUILTIN_GALLERY_ITEMS;
    if (filter === "inspiration" || filter === "campus") {
      return BUILTIN_GALLERY_ITEMS.filter((i) => i.item_type === filter);
    }
    return BUILTIN_GALLERY_ITEMS.filter((i) => i.category === filter);
  }, [filter]);

  const catLabel = (id: GalleryCategory) =>
    GALLERY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="01"
      title="Ambience & Campus Reference Gallery"
      description="Tap any photograph to enlarge. Shared purely as inspiration for your own branch design."
    >
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", `All (${BUILTIN_GALLERY_ITEMS.length})`],
            ["inspiration", "Concept Interiors"],
            ["campus", "Real Campuses"],
            ["exterior", "Exterior & Entrance"],
            ["signage_identity", "Signage & Identity"],
            ["campus_landscaping", "Landscaping"],
            ["playgrounds_outdoor", "Outdoor Play"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === id
                ? "border-[#1E325C] bg-[#1E325C] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item)}
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span
                className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-xs ${
                  item.item_type === "campus"
                    ? "bg-[#1E325C]/90 text-white"
                    : "bg-teal-700/90 text-white"
                }`}
              >
                {item.item_type === "campus" ? "Campus Photo" : "Concept Design"}
              </span>
            </div>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                {catLabel(item.category)}
              </p>
              <h3 className="mt-1 text-base font-bold text-[#1E325C]">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.description}</p>
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActive(null)}
        >
          <div
            className="relative max-h-[92dvh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex max-h-[72dvh] items-center justify-center bg-slate-900">
              <img
                src={active.image_url}
                alt={active.title}
                className="max-h-[72dvh] w-auto max-w-full object-contain"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                {catLabel(active.category)}
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#1E325C]">{active.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{active.description}</p>
            </div>
          </div>
        </div>
      )}
    </SetupShell>
  );
}
