"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import {
  AlertTriangle,
  Calendar,
  Edit3,
  ExternalLink,
  FileText,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  COMPLIANCE_CATEGORIES,
  computeComplianceStatus,
  computeReadinessSummary,
  getComplianceDocumentUrl,
  loadSetupPlanner,
  uploadComplianceDocument,
  writeLocalBundle,
  type ComplianceCategory,
  type ComplianceDoc,
  type ComplianceStatus,
  type SetupPlannerBundle,
} from "@/lib/setup-planner";
import { buildRecommendedCompliance } from "@/lib/setup-templates";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

type LooseWrite = {
  from: (t: string) => {
    upsert: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
    delete: () => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
  };
};

const COMP_BADGE: Record<ComplianceStatus, { label: string; cls: string }> = {
  verified: { label: "Verified", cls: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  submitted: { label: "Submitted", cls: "border-teal-200 bg-teal-50 text-teal-800" },
  in_progress: { label: "In Progress", cls: "border-sky-200 bg-sky-50 text-sky-800" },
  not_started: { label: "Not Started", cls: "border-slate-200 bg-slate-100 text-slate-700" },
  expiring_soon: { label: "Expiring Soon", cls: "border-amber-300 bg-amber-50 text-amber-900" },
  expired: { label: "Expired", cls: "border-rose-300 bg-rose-50 text-rose-900" },
  not_applicable: { label: "Not Applicable", cls: "border-slate-200 bg-slate-50 text-slate-500" },
};

function makeEmpty(): ComplianceDoc {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `comp-${Date.now()}`,
    name: "",
    category: "fire_emergency",
    applicability: "mandatory",
    status: "not_started",
    responsible_person: "",
    issue_date: null,
    expiry_date: null,
    reminder_date: null,
    document_path: null,
    document_name: null,
    notes: "",
    history: [],
    updated_at: new Date().toISOString(),
  };
}

export function SafetyView(): ReactElement {
  const [bundle, setBundle] = useState<SetupPlannerBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | ComplianceCategory>("all");
  const [dialogDoc, setDialogDoc] = useState<ComplianceDoc | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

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

  function flash(ok: boolean, msg: string) {
    setToast({ ok, msg });
    window.setTimeout(() => setToast(null), 3500);
  }

  async function saveDoc(doc: ComplianceDoc, logNote?: string) {
    if (!bundle) return;
    const exists = bundle.compliance.some((d) => d.id === doc.id);
    const now = new Date().toISOString();
    const updated: ComplianceDoc = {
      ...doc,
      history: logNote
        ? [{ at: now, note: logNote }, ...doc.history.slice(0, 14)]
        : doc.history,
      updated_at: now,
    };
    const nextList = exists
      ? bundle.compliance.map((d) => (d.id === updated.id ? updated : d))
      : [updated, ...bundle.compliance];
    const nextBundle = { ...bundle, compliance: nextList };
    setBundle(nextBundle);

    if (bundle.storageMode === "supabase") {
      const db = supabase as unknown as LooseWrite;
      const { error } = await db.from("setup_compliance_docs").upsert({
        id: updated.id,
        name: updated.name,
        category: updated.category,
        applicability: updated.applicability,
        status: updated.status,
        responsible_person: updated.responsible_person,
        issue_date: updated.issue_date || null,
        expiry_date: updated.expiry_date || null,
        reminder_date: updated.reminder_date || null,
        document_path: updated.document_path,
        document_name: updated.document_name,
        notes: updated.notes,
        history: updated.history,
        updated_at: updated.updated_at,
      });
      if (error) {
        flash(false, `Could not save record: ${error.message}`);
        return;
      }
    } else {
      writeLocalBundle(nextBundle);
    }
    flash(true, `Saved "${updated.name}".`);
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dialogDoc || !dialogDoc.name.trim()) return;
    setBusy(true);
    try {
      let nextDoc = dialogDoc;
      let logNote = `Status saved as ${COMP_BADGE[dialogDoc.status].label}`;
      if (uploadFile) {
        const up = await uploadComplianceDocument(uploadFile);
        nextDoc = {
          ...nextDoc,
          document_path: up.path,
          document_name: up.name,
        };
        logNote = `Uploaded ${up.name}${up.isLocal ? " (reference saved locally)" : ""}`;
      }
      await saveDoc(nextDoc, logNote);
      setUploadFile(null);
      setDialogDoc(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenDoc(doc: ComplianceDoc) {
    if (!doc.document_path) return;
    const url = await getComplianceDocumentUrl(doc.document_path);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      flash(
        false,
        "Document preview link is available once private cloud storage is connected on this server.",
      );
    }
  }

  async function handleDelete(doc: ComplianceDoc) {
    if (!bundle || !window.confirm(`Delete compliance record "${doc.name}"?`)) return;
    const nextList = bundle.compliance.filter((d) => d.id !== doc.id);
    const nextBundle = { ...bundle, compliance: nextList };
    setBundle(nextBundle);
    if (bundle.storageMode === "supabase") {
      if (doc.document_path && !doc.document_path.startsWith("local:")) {
        await supabase.storage.from("setup-documents").remove([doc.document_path]);
      }
      const db = supabase as unknown as LooseWrite;
      await db.from("setup_compliance_docs").delete().eq("id", doc.id);
    } else {
      writeLocalBundle(nextBundle);
    }
    flash(true, `Removed "${doc.name}".`);
  }

  const docsWithStatus = useMemo(
    () =>
      (bundle?.compliance ?? []).map((doc) => ({
        doc,
        effectiveStatus: computeComplianceStatus(doc),
      })),
    [bundle],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docsWithStatus.filter(({ doc }) => {
      if (catFilter !== "all" && doc.category !== catFilter) return false;
      if (
        q &&
        !doc.name.toLowerCase().includes(q) &&
        !doc.responsible_person.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [docsWithStatus, search, catFilter]);

  const expiredCount = docsWithStatus.filter((x) => x.effectiveStatus === "expired").length;
  const expiringCount = docsWithStatus.filter((x) => x.effectiveStatus === "expiring_soon").length;

  const sectionSummary = bundle
    ? computeReadinessSummary(bundle).sections.find((s) => s.id === "safety")
    : undefined;

  const catLabel = (id: ComplianceCategory) =>
    COMPLIANCE_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="05"
      title="Safety, Licensing & Insurance"
      description="Track fire safety, premises documents, statutory approvals, sanitation, insurance policies, renewals, and private uploaded files with real date-based alerts."
      status={sectionSummary?.status ?? "not_started"}
      progress={sectionSummary?.progress ?? 0}
      storageMode={bundle?.storageMode ?? "local"}
      notice={bundle?.notice}
      actions={
        <div className="flex flex-wrap gap-2">
          {(bundle?.compliance.length ?? 0) === 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (!bundle) return;
                const next = { ...bundle, compliance: buildRecommendedCompliance() };
                setBundle(next);
                writeLocalBundle(next);
                flash(true, "Loaded 8 recommended safety & insurance items from Main Admin.");
              }}
            >
              Load Recommended Checklist
            </Button>
          )}
          <Button
            size="sm"
            className="bg-[#1E325C] hover:bg-[#1E325C]/90"
            onClick={() => {
              setUploadFile(null);
              setDialogDoc(makeEmpty());
            }}
          >
            <Plus className="h-4 w-4" /> Add Requirement
          </Button>
        </div>
      }
    >
      {toast && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            toast.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Calm Date-Based Alert Banner */}
      {(expiredCount > 0 || expiringCount > 0) && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50/80 px-4 py-3 text-xs text-amber-950">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>Attention needed:</strong>{" "}
            {expiredCount > 0 ? `${expiredCount} expired record(s)` : ""}
            {expiredCount > 0 && expiringCount > 0 ? " and " : ""}
            {expiringCount > 0 ? `${expiringCount} expiring soon / past reminder date` : ""}.
            Statuses are calculated live from today&apos;s date.
          </p>
        </div>
      )}

      {/* Legal Disclaimer */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
        <strong className="text-[#1E325C]">Important:</strong> Completing this checklist does not
        constitute legal certification. Statutory licensing and safety obligations vary by state,
        school type, age group, and operating model — verify with local authorities and keep signed
        supporting records uploaded here.
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search requirement or responsible person…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as "all" | ComplianceCategory)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="all">All Categories</option>
          {COMPLIANCE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <ShieldCheck className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-[#1E325C]">No compliance records yet</h3>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Add fire certificates, building NOCs, sanitation checks, insurance policies, and renewal
            reminders tailored to your branch location.
          </p>
          <Button
            size="sm"
            className="mt-4 bg-[#1E325C] hover:bg-[#1E325C]/90"
            onClick={() => setDialogDoc(makeEmpty())}
          >
            <Plus className="h-4 w-4" /> Add First Requirement
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map(({ doc, effectiveStatus }) => {
            const badge = COMP_BADGE[effectiveStatus];
            return (
              <article
                key={doc.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {catLabel(doc.category)}
                    </span>
                    <span className="text-[11px] font-semibold capitalize text-slate-500">
                      {doc.applicability.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1E325C]">{doc.name}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    {doc.responsible_person && <span>Owner: {doc.responsible_person}</span>}
                    {doc.issue_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" /> Issued: {doc.issue_date}
                      </span>
                    )}
                    {doc.expiry_date && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          effectiveStatus === "expired"
                            ? "text-rose-700"
                            : effectiveStatus === "expiring_soon"
                              ? "text-amber-800"
                              : "text-slate-600"
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" /> Expires: {doc.expiry_date}
                      </span>
                    )}
                    {doc.reminder_date && <span>Reminder: {doc.reminder_date}</span>}
                  </div>
                  {doc.notes && <p className="text-xs text-slate-600">{doc.notes}</p>}
                  {doc.document_name && (
                    <button
                      type="button"
                      onClick={() => void handleOpenDoc(doc)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#1E325C] hover:bg-slate-100"
                    >
                      <FileText className="h-3.5 w-3.5 text-teal-700" />
                      {doc.document_name}
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    </button>
                  )}
                  {doc.history.length > 0 && doc.history[0] && (
                    <p className="text-[11px] text-slate-400">
                      Last update: {new Date(doc.history[0].at).toLocaleDateString()} —{" "}
                      {doc.history[0].note}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setUploadFile(null);
                      setDialogDoc(doc);
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete requirement"
                    onClick={() => void handleDelete(doc)}
                  >
                    <Trash2 className="h-4 w-4 text-slate-500 hover:text-rose-700" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Dialog */}
      {dialogDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDialogDoc(null)}
        >
          <form
            onSubmit={(e) => void handleSubmit(e)}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E325C]">
                {bundle?.compliance.some((d) => d.id === dialogDoc.id)
                  ? "Edit Requirement"
                  : "Add Safety / Licensing Requirement"}
              </h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setDialogDoc(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <input
              required
              placeholder="Document or requirement name"
              value={dialogDoc.name}
              onChange={(e) => setDialogDoc({ ...dialogDoc, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={dialogDoc.category}
                onChange={(e) =>
                  setDialogDoc({ ...dialogDoc, category: e.target.value as ComplianceCategory })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {COMPLIANCE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={dialogDoc.applicability}
                onChange={(e) =>
                  setDialogDoc({
                    ...dialogDoc,
                    applicability: e.target.value as ComplianceDoc["applicability"],
                  })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="mandatory">Mandatory (local authority)</option>
                <option value="recommended">Recommended</option>
                <option value="optional">Optional</option>
                <option value="not_applicable">Not Applicable</option>
              </select>
              <select
                value={dialogDoc.status}
                onChange={(e) =>
                  setDialogDoc({ ...dialogDoc, status: e.target.value as ComplianceStatus })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="submitted">Submitted</option>
                <option value="verified">Verified</option>
                <option value="not_applicable">Not Applicable</option>
              </select>
              <input
                placeholder="Responsible person"
                value={dialogDoc.responsible_person}
                onChange={(e) =>
                  setDialogDoc({ ...dialogDoc, responsible_person: e.target.value })
                }
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold text-slate-700">
                Issue Date
                <input
                  type="date"
                  value={dialogDoc.issue_date ?? ""}
                  onChange={(e) =>
                    setDialogDoc({ ...dialogDoc, issue_date: e.target.value || null })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Expiry Date
                <input
                  type="date"
                  value={dialogDoc.expiry_date ?? ""}
                  onChange={(e) =>
                    setDialogDoc({ ...dialogDoc, expiry_date: e.target.value || null })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Reminder Date
                <input
                  type="date"
                  value={dialogDoc.reminder_date ?? ""}
                  onChange={(e) =>
                    setDialogDoc({ ...dialogDoc, reminder_date: e.target.value || null })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-sm font-normal"
                />
              </label>
            </div>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center hover:border-teal-600">
              <Upload className="h-5 w-5 text-slate-500" />
              <span className="mt-1.5 text-xs font-semibold text-slate-700">
                {uploadFile
                  ? uploadFile.name
                  : dialogDoc.document_name
                    ? `Replace: ${dialogDoc.document_name}`
                    : "Upload PDF or image document (private bucket)"}
              </span>
              <input
                type="file"
                accept=".pdf,image/*"
                className="sr-only"
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <textarea
              rows={2}
              placeholder="Notes"
              value={dialogDoc.notes}
              onChange={(e) => setDialogDoc({ ...dialogDoc, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogDoc(null)}>
                Cancel
              </Button>
              <Button disabled={busy} className="bg-[#1E325C] hover:bg-[#1E325C]/90">
                {busy ? "Saving…" : "Save Record"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </SetupShell>
  );
}
