"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { Award, BookOpen, CheckCircle2, ClipboardCheck, Sparkles, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { GameRow, ObservationRow, SessionRow, StudentRow } from "@/components/wonder/shared";
import {
  computeChildCurriculumProgress,
  PRESCHOOL_OBSERVATION_CHECKLIST,
} from "@/lib/curriculum-preschool-1";
import type { Language } from "@/lib/i18n";

export function ChildEvidenceProgress({
  student,
  games,
  sessions,
  observations,
  teacherId,
  language,
  onObservationSaved,
}: {
  student: StudentRow | undefined;
  games: readonly GameRow[];
  sessions: readonly SessionRow[];
  observations: readonly ObservationRow[];
  teacherId: string;
  language: Language;
  onObservationSaved?: () => void;
}): ReactElement | null {
  const [selectedChecklist, setSelectedChecklist] = useState<string>(
    PRESCHOOL_OBSERVATION_CHECKLIST[0]?.competency ?? "C-1.2",
  );
  const [rating, setRating] = useState<"emerging" | "developing" | "consistent">("developing");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");

  const evidence = useMemo(() => {
    const mappedSessions = sessions.map((s) => {
      const g = games.find((x) => x.id === s.game_id);
      const cfg = (g?.config ?? {}) as { themes?: string[] };
      return {
        gameCategory: g?.category ?? "cognitive",
        gameSlug: g?.slug,
        themes: cfg.themes,
        completed: s.completed,
        accuracyPct: s.completed ? 85 : 55,
        hintsUsed: 0,
      };
    });

    const mappedObs = observations.map((o) => {
      const codeMatch = o.note.match(/\[(C-\d+\.\d+)\]/);
      const ratingMatch = o.note.match(/\[(emerging|developing|consistent)\]/i);
      return {
        domain: "cognitive",
        competencyCode: codeMatch?.[1],
        rating: (ratingMatch?.[1]?.toLowerCase() as "emerging" | "developing" | "consistent" | undefined) ?? "developing",
        note: o.note,
      };
    });

    return computeChildCurriculumProgress({
      sessions: mappedSessions,
      observations: mappedObs,
    });
  }, [games, sessions, observations]);

  if (!student) return null;

  async function saveObservation() {
    const latestSession = sessions[0];
    if (!student || !note.trim()) return;
    setSaving(true);
    setSavedBanner("");
    try {
      const tag = `[${selectedChecklist}] [${rating}]`;
      const appStatus =
        rating === "consistent"
          ? "demonstrated"
          : rating === "developing"
            ? "practising"
            : "introduced";
      const { error } = await supabase.from("observations").insert({
        session_id: latestSession?.id ?? null,
        class_id: student.class_id,
        student_id: student.id,
        teacher_id: teacherId,
        competency_code: selectedChecklist,
        status: appStatus,
        observation_scope: "child",
        note: `${tag} ${note.trim()}`,
      });
      if (!error) {
        setNote("");
        setSavedBanner(
          language === "hi"
            ? "अवलोकन सहेजा गया! यह समग्र प्रगति में शामिल होगा।"
            : "Observation recorded! Evidence contributes to Holistic Progress Card.",
        );
        onObservationSaved?.();
      } else {
        try {
          const prev = JSON.parse(localStorage.getItem("wonder-local-observations") ?? "[]") as unknown[];
          localStorage.setItem(
            "wonder-local-observations",
            JSON.stringify([
              { id: crypto.randomUUID(), student_id: student.id, competency_code: selectedChecklist, status: appStatus, note: `${tag} ${note.trim()}`, created_at: new Date().toISOString() },
              ...(Array.isArray(prev) ? prev : []),
            ]),
          );
          setNote("");
          setSavedBanner(
            language === "hi"
              ? "अवलोकन स्थानीय रूप से सहेजा गया!"
              : "Observation saved locally for teacher review!",
          );
        } catch {
          // Ignore storage error
        }
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-5 rounded-3xl border border-border bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <BookOpen className="h-3.5 w-3.5" />
            Preschool-I Holistic Progress Card (HPC) Evidence
          </span>
          <h3 className="ww-display mt-1.5 text-2xl text-slate-900">
            {student.display_name} ({student.code})
          </h3>
          <p className="text-sm text-muted-foreground">
            {language === "hi"
              ? "एकल स्कोर के बजाय बार-बार खेल व शिक्षक अवलोकन के आधार पर प्रगति।"
              : "Supportive developmental evidence from repeated play sessions and teacher observations — never a single score."}
          </p>
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-slate-700">
            {evidence.totalSessions} {language === "hi" ? "सत्र" : "sessions"}
          </span>
          <span className="rounded-xl bg-amber-100 px-3 py-1.5 text-amber-900">
            {evidence.totalObservations} {language === "hi" ? "अवलोकन" : "observations"}
          </span>
        </div>
      </div>

      {/* Three non-punitive skill evidence tiers */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <h4 className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <Award className="h-4 w-4" />
            {language === "hi" ? "निरंतर प्रदर्शित कौशल" : "Skills Demonstrated Consistently"}
          </h4>
          <p className="mt-0.5 text-xs text-emerald-800/80">
            {language === "hi" ? "पुनरावृत्ति + सकारात्मक अवलोकन" : "Verified by 2+ activities or play + observation"}
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {evidence.demonstrated.length > 0 ? (
              evidence.demonstrated.map((item) => (
                <li key={item.competencyCode} className="rounded-xl bg-white p-2.5 shadow-2xs">
                  <span className="font-bold text-emerald-800">
                    {item.goalCode} · {item.competencyCode}
                  </span>
                  <p className="mt-0.5 text-slate-700">
                    {language === "hi" ? item.labelHi : item.labelEn}
                  </p>
                </li>
              ))
            ) : (
              <li className="text-slate-600">
                {language === "hi"
                  ? "नियमित खेल व शिक्षक टिप्पणी से यहाँ कौशल दिखेंगे।"
                  : "Builds automatically with repeated play and teacher observation notes."}
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
          <h4 className="flex items-center gap-2 text-sm font-bold text-sky-900">
            <Sparkles className="h-4 w-4" />
            {language === "hi" ? "अभ्यास किए गए कौशल" : "Skills Practised"}
          </h4>
          <p className="mt-0.5 text-xs text-sky-800/80">
            {language === "hi" ? "खोजबीन जारी है" : "Explored recently with warm engagement"}
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {evidence.practised.length > 0 ? (
              evidence.practised.map((item) => (
                <li key={item.competencyCode} className="rounded-xl bg-white p-2.5 shadow-2xs">
                  <span className="font-bold text-sky-800">
                    {item.goalCode} · {item.competencyCode}
                  </span>
                  <p className="mt-0.5 text-slate-700">
                    {language === "hi" ? item.labelHi : item.labelEn}
                  </p>
                </li>
              ))
            ) : (
              <li className="text-slate-600">
                {language === "hi" ? "कोई भी गतिविधि खेलकर शुरुआत करें।" : "Start any themed activity to record practice."}
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <h4 className="flex items-center gap-2 text-sm font-bold text-amber-950">
            <Sprout className="h-4 w-4" />
            {language === "hi" ? "अधिक अभ्यास के अवसर" : "Needs More Opportunities for Practice"}
          </h4>
          <p className="mt-0.5 text-xs text-amber-900/80">
            {language === "hi" ? "सहयोगपूर्ण अगले कदम" : "Helpful areas for gentle guided repetition"}
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {evidence.moreOpportunities.length > 0 ? (
              evidence.moreOpportunities.map((item) => (
                <li key={item.competencyCode} className="rounded-xl bg-white p-2.5 shadow-2xs">
                  <span className="font-bold text-amber-900">
                    {item.goalCode} · {item.competencyCode}
                  </span>
                  <p className="mt-0.5 text-slate-700">
                    {language === "hi" ? item.labelHi : item.labelEn}
                  </p>
                </li>
              ))
            ) : (
              <li className="text-slate-600">
                {language === "hi"
                  ? "फिलहाल सभी अभ्यास क्षेत्र संतुलित हैं।"
                  : "Balanced engagement across currently attempted competencies."}
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Record teacher observation against Preschool-I checklist */}
      <div className="rounded-2xl border border-border bg-slate-50/70 p-4">
        <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <ClipboardCheck className="h-4 w-4 text-primary" />
          {language === "hi"
            ? "शिक्षक अवलोकन और तिमाही चेकलिस्ट जोड़ें"
            : "Record Classroom Observation against Preschool-I Competency"}
        </h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <select
            aria-label="Competency indicator"
            className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
            value={selectedChecklist}
            onChange={(e) => setSelectedChecklist(e.target.value)}
          >
            {PRESCHOOL_OBSERVATION_CHECKLIST.map((item) => (
              <option key={item.id} value={item.competency}>
                [{item.quarter}] {item.competency} — {language === "hi" ? item.hi : item.en}
              </option>
            ))}
          </select>

          <select
            aria-label="Developmental observation level"
            className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
            value={rating}
            onChange={(e) =>
              setRating(e.target.value as "emerging" | "developing" | "consistent")
            }
          >
            <option value="emerging">Emerging · Exploring with guidance</option>
            <option value="developing">Developing · Growing confidence</option>
            <option value="consistent">Demonstrating consistently</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              language === "hi"
                ? "उदाहरण: खेल के दौरान 5 फल सही गिने व दोस्त की मदद की…"
                : "Example: Counted 4 apples happily and waited calmly for their turn…"
            }
            className="h-10 min-w-[240px] flex-1 rounded-lg border border-input bg-white px-3 text-sm"
          />
          <Button
            type="button"
            disabled={saving || !note.trim() || sessions.length === 0}
            onClick={() => void saveObservation()}
          >
            <CheckCircle2 className="h-4 w-4" />
            {saving ? "Saving…" : language === "hi" ? "अवलोकन सहेजें" : "Save Observation"}
          </Button>
        </div>
        {savedBanner && (
          <p className="mt-2 text-xs font-semibold text-emerald-700">{savedBanner}</p>
        )}
      </div>
    </section>
  );
}
