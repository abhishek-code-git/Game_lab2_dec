"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  Package,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

const GUIDE_CARDS = [
  {
    number: "01",
    title: "Ambience & Campus Reference Gallery",
    description:
      "Browse real campus photographs and classroom concept interiors for inspiration.",
    href: "/owner/setup/gallery",
    icon: Camera,
    preview: "/images/campus/concept-classroom.jpg",
    badge: "13 Photos",
    accent: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    number: "02",
    title: "School Ambience & Environment",
    description:
      "Room-by-room suggestions for colours, daylight, layout, hygiene, and safety.",
    href: "/owner/setup/environment",
    icon: Sparkles,
    preview: "/images/campus/concept-play-area.jpg",
    badge: "10 Rooms",
    accent: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    number: "03",
    title: "List of Facilities",
    description:
      "Recommended preschool spaces such as classrooms, washrooms, play zones, and sick bay.",
    href: "/owner/setup/facilities",
    icon: Building2,
    preview: "/images/campus/campus-05.jpg",
    badge: "12 Spaces",
    accent: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    number: "04",
    title: "Equipment & Learning Materials",
    description:
      "Helpful reference list of furniture, Montessori toys, books, smart boards, and kits.",
    href: "/owner/setup/equipment",
    icon: Package,
    preview: null,
    badge: "16 Items",
    accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    number: "05",
    title: "Safety, Licensing & Insurance",
    description:
      "Overview of common fire safety, sanitation, premises, and insurance considerations.",
    href: "/owner/setup/safety",
    icon: ShieldCheck,
    preview: null,
    badge: "8 Topics",
    accent: "bg-amber-50 text-amber-800 border-amber-200",
  },
] as const;

export function SetupReadinessOverview({ embedded = false }: { embedded?: boolean }): ReactElement {
  const body = (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {GUIDE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.number}
              href={card.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-teal-600/40 hover:shadow-md"
            >
              {card.preview ? (
                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                  <img
                    src={card.preview}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#1E325C] shadow-xs">
                    {card.number}
                  </span>
                </div>
              ) : (
                <div className="flex h-36 w-full items-center justify-between border-b border-slate-100 bg-slate-50 px-5">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl border ${card.accent}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#1E325C] shadow-xs">
                    {card.number}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-5">
                <span className="w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  {card.badge}
                </span>
                <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#1E325C] group-hover:text-teal-700">
                  {card.title}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                  {card.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                  View Guide <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
        <strong className="text-[#1E325C]">Note:</strong> All photos, layouts, facilities, and
        lists are shared purely as optional design suggestions — nothing here is compulsory or
        collects data. Adapt freely to your campus, budget, and local rules.
      </p>
    </div>
  );

  if (embedded) {
    return (
      <div className="space-y-5">
        <div>
          <span className="inline-flex rounded-full bg-teal-50 px-3 py-0.5 text-[11px] font-semibold text-teal-800">
            Optional Design Showcase · Read Only
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#1E325C] sm:text-3xl">
            School Setup &amp; Design Guide
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Tap any card below to browse campus photos, room ideas, facilities, equipment, and
            safety suggestions.
          </p>
        </div>
        {body}
      </div>
    );
  }

  return (
    <SetupShell
      isLanding
      title="School Setup & Design Guide"
      description="Five simple, read-only visual guides to inspire your preschool setup — nothing is mandatory."
    >
      {body}
    </SetupShell>
  );
}
