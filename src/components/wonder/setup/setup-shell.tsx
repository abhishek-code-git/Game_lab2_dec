"use client";

import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";

export function SetupShell(props: {
  sectionNumber?: string;
  title: string;
  description: string;
  children: ReactNode;
  isLanding?: boolean;
}): ReactElement {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="h-1 w-full bg-[#1E325C]" />
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <Link href="/owner" className="hover:text-[#1E325C] hover:underline">
              Principal Dashboard
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            {props.isLanding ? (
              <span className="font-semibold text-[#1E325C]">School Setup Guide</span>
            ) : (
              <>
                <Link href="/owner/setup" className="hover:text-[#1E325C] hover:underline">
                  School Setup Guide
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-semibold text-[#1E325C]">{props.title}</span>
              </>
            )}
          </nav>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {!props.isLanding && (
              <Link
                href="/owner/setup"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </Link>
            )}
            {props.sectionNumber && (
              <span className="rounded-md bg-[#1E325C]/10 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#1E325C]">
                GUIDE {props.sectionNumber}
              </span>
            )}
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
              Read-Only Suggestion
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E325C] sm:text-3xl">
            {props.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">{props.description}</p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {props.children}
      </main>
    </div>
  );
}
