"use client";

import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cloud,
  HardDrive,
} from "lucide-react";
import type { ReadinessStatus } from "@/lib/setup-planner";

export function StatusPill({ status }: { status: ReadinessStatus }): ReactElement {
  const map: Record<
    ReadinessStatus,
    { label: string; cls: string; icon: typeof CheckCircle2 }
  > = {
    completed: {
      label: "Completed",
      cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
      icon: CheckCircle2,
    },
    in_progress: {
      label: "In Progress",
      cls: "border-teal-200 bg-teal-50 text-teal-800",
      icon: Clock,
    },
    needs_attention: {
      label: "Needs Attention",
      cls: "border-amber-300 bg-amber-50 text-amber-900",
      icon: AlertTriangle,
    },
    not_started: {
      label: "Not Started",
      cls: "border-slate-200 bg-slate-100 text-slate-700",
      icon: Clock,
    },
  };
  const cfg = map[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.cls}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {cfg.label}
    </span>
  );
}

export function SetupShell(props: {
  sectionNumber?: string;
  title: string;
  description: string;
  status?: ReadinessStatus;
  progress?: number;
  storageMode: "supabase" | "local";
  notice?: string | undefined;
  actions?: ReactNode;
  children: ReactNode;
  isLanding?: boolean;
}): ReactElement {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="h-1 w-full bg-[#1E325C]" />
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <Link href="/owner" className="hover:text-[#1E325C] hover:underline">
              Principal Dashboard
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            {props.isLanding ? (
              <span className="font-semibold text-[#1E325C]">School Setup &amp; Readiness</span>
            ) : (
              <>
                <Link href="/owner/setup" className="hover:text-[#1E325C] hover:underline">
                  School Setup &amp; Readiness
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-semibold text-[#1E325C]">{props.title}</span>
              </>
            )}
          </nav>

          <div className="mt-2.5 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {!props.isLanding && (
                  <Link
                    href="/owner/setup"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Overview
                  </Link>
                )}
                {props.sectionNumber && (
                  <span className="rounded-md bg-[#1E325C]/10 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#1E325C]">
                    SECTION {props.sectionNumber}
                  </span>
                )}
                {props.status && <StatusPill status={props.status} />}
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                  title={
                    props.storageMode === "supabase"
                      ? "Synced directly with your database"
                      : "Templates shared from Main Admin — edits save automatically"
                  }
                >
                  <Cloud className="h-3 w-3 text-teal-700" />
                  {props.storageMode === "supabase" ? "Cloud synced" : "Main Admin Shared"}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#1E325C] sm:text-3xl">
                {props.title}
              </h1>
              <p className="max-w-3xl text-sm text-slate-600">{props.description}</p>
            </div>
            {props.actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{props.actions}</div>}
          </div>

          {typeof props.progress === "number" && (
            <div className="mt-3 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, props.progress))}%` }}
                />
              </div>
              <span className="w-11 text-right text-xs font-bold text-[#1E325C]">
                {props.progress}%
              </span>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {props.notice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950">
            <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed">{props.notice}</p>
          </div>
        )}
        {props.children}
      </main>
    </div>
  );
}
