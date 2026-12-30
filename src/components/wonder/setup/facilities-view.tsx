"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { Archive, Building2, Edit3, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  computeReadinessSummary,
  FACILITY_CATEGORIES,
  loadSetupPlanner,
  writeLocalBundle,
  type FacilityCategory,
  type FacilityRecord,
  type SetupPlannerBundle,
} from "@/lib/setup-planner";
import { buildRecommendedFacilities } from "@/lib/setup-templates";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

type LooseWrite = {
  from: (t: string) => {
    upsert: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
  };
};

const STATUS_BADGE: Record<FacilityRecord["status"], { label: string; cls: string }> = {
  available: { label: "Available", cls: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  under_development: { label: "Under Development", cls: "border-teal-200 bg-teal-50 text-teal-800" },
  planned: { label: "Planned", cls: "border-slate-200 bg-slate-100 text-slate-700" },
  unavailable: { label: "Unavailable", cls: "border-amber-300 bg-amber-50 text-amber-900" },
};

const REQ_BADGE: Record<FacilityRecord["requirement_type"], { label: string; cls: string }> = {
  statutory: { label: "Statutory", cls: "bg-[#1E325C]/10 text-[#1E325C]" },
  franchise: { label: "Franchise Rec.", cls: "bg-teal-50 text-teal-800" },
  optional: { label: "Optional", cls: "bg-slate-100 text-slate-600" },
};

function makeEmpty(): FacilityRecord {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `fac-${Date.now()}`,
    name: "",
    category: "classrooms",
    requirement_type: "franchise",
    status: "planned",
    quantity: 1,
    capacity: "",
    location: "",
    responsible_person: "",
    notes: "",
    photo_url: null,
    document_url: null,
    archived: false,
    updated_at: new Date().toISOString(),
  };
}

export function FacilitiesView(): ReactElement {
  const [bundle, setBundle] = useState<SetupPlannerBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | FacilityCategory>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | FacilityRecord["status"]>("all");
  const [showArchived, setShowArchived] = useState(false);
  const [dialogItem, setDialogItem] = useState<FacilityRecord | null>(null);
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
    window.setTimeout(() => setToast(null), 3200);
  }

  async function saveFacility(item: FacilityRecord) {
    if (!bundle) return;
    const exists = bundle.facilities.some((f) => f.id === item.id);
    const updated = { ...item, updated_at: new Date().toISOString() };
    const nextList = exists
      ? bundle.facilities.map((f) => (f.id === updated.id ? updated : f))
      : [updated, ...bundle.facilities];
    const nextBundle = { ...bundle, facilities: nextList };
    setBundle(nextBundle);

    if (bundle.storageMode === "supabase") {
      const db = supabase as unknown as LooseWrite;
      const { error } = await db.from("setup_facilities").upsert({
        id: updated.id,
        name: updated.name,
        category: updated.category,
        requirement_type: updated.requirement_type,
        status: updated.status,
        quantity: updated.quantity,
        capacity: updated.capacity,
        location: updated.location,
        responsible_person: updated.responsible_person,
        notes: updated.notes,
        photo_url: updated.photo_url,
        document_url: updated.document_url,
        archived: updated.archived,
        updated_at: updated.updated_at,
      });
      if (error) {
        flash(false, `Could not save facility: ${error.message}`);
        return;
      }
    } else {
      writeLocalBundle(nextBundle);
    }
    flash(true, `Saved "${updated.name}".`);
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dialogItem || !dialogItem.name.trim()) return;
    await saveFacility(dialogItem);
    setDialogItem(null);
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (bundle?.facilities ?? []).filter((f) => {
      if (!showArchived && f.archived) return false;
      if (showArchived && !f.archived) return false;
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (statusFilter !== "all" && f.status !== statusFilter) return false;
      if (
        q &&
        !f.name.toLowerCase().includes(q) &&
        !f.location.toLowerCase().includes(q) &&
        !f.responsible_person.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bundle, search, categoryFilter, statusFilter, showArchived]);

  const categoryCounts = useMemo(() => {
    const active = (bundle?.facilities ?? []).filter((f) => !f.archived);
    const map = new Map<FacilityCategory, number>();
    for (const f of active) map.set(f.category, (map.get(f.category) ?? 0) + 1);
    return Array.from(map.entries());
  }, [bundle]);

  const sectionSummary = bundle
    ? computeReadinessSummary(bundle).sections.find((s) => s.id === "facilities")
    : undefined;

  const catLabel = (id: FacilityCategory) =>
    FACILITY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="03"
      title="List of Facilities"
      description="Manage classrooms, washrooms, play spaces, utilities, technology, and accessibility — separating statutory requirements from optional franchise recommendations."
      status={sectionSummary?.status ?? "not_started"}
      progress={sectionSummary?.progress ?? 0}
      storageMode={bundle?.storageMode ?? "local"}
      notice={bundle?.notice}
      actions={
        <div className="flex flex-wrap gap-2">
          {(bundle?.facilities.length ?? 0) === 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (!bundle) return;
                const next = { ...bundle, facilities: buildRecommendedFacilities() };
                setBundle(next);
                writeLocalBundle(next);
                flash(true, "Loaded 12 recommended facilities from Main Admin.");
              }}
            >
              Load Recommended List
            </Button>
          )}
          <Button
            size="sm"
            className="bg-[#1E325C] hover:bg-[#1E325C]/90"
            onClick={() => setDialogItem(makeEmpty())}
          >
            <Plus className="h-4 w-4" /> Add Facility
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

      {/* Compact Summary by Category */}
      {categoryCounts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categoryCounts.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(categoryFilter === cat ? "all" : cat)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                categoryFilter === cat
                  ? "border-[#1E325C] bg-[#1E325C] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {catLabel(cat)}: {count}
            </button>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search facility, location, or owner…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as "all" | FacilityCategory)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="all">All Categories</option>
          {FACILITY_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | FacilityRecord["status"])}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="available">Available</option>
          <option value="under_development">Under Development</option>
          <option value="planned">Planned</option>
          <option value="unavailable">Unavailable</option>
        </select>
        <Button variant="outline" size="sm" onClick={() => setShowArchived((v) => !v)}>
          <Archive className="h-4 w-4" />
          {showArchived ? "Show Active" : "Archived"}
        </Button>
      </div>

      {/* Table / Empty State */}
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Building2 className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-[#1E325C]">
            {showArchived ? "No archived facilities" : "No facilities added yet"}
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Start documenting your classrooms, washrooms, drinking water station, play areas, and
            accessibility features.
          </p>
          {!showArchived && (
            <Button
              size="sm"
              className="mt-4 bg-[#1E325C] hover:bg-[#1E325C]/90"
              onClick={() => setDialogItem(makeEmpty())}
            >
              <Plus className="h-4 w-4" /> Add First Facility
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Facility</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Qty / Capacity</th>
                <th className="px-4 py-3">Location / Owner</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((fac) => {
                const st = STATUS_BADGE[fac.status];
                const req = REQ_BADGE[fac.requirement_type];
                return (
                  <tr key={fac.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1E325C]">{fac.name}</p>
                      {fac.notes && <p className="line-clamp-1 text-xs text-slate-500">{fac.notes}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{catLabel(fac.category)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${req.cls}`}>
                        {req.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {fac.quantity}
                      {fac.capacity ? ` · ${fac.capacity}` : ""}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>{fac.location || "—"}</p>
                      {fac.responsible_person && (
                        <p className="text-[11px] text-slate-500">{fac.responsible_person}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setDialogItem(fac)} aria-label="Edit facility">
                          <Edit3 className="h-4 w-4 text-slate-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={fac.archived ? "Restore facility" : "Archive facility"}
                          onClick={() => void saveFacility({ ...fac, archived: !fac.archived })}
                        >
                          <Archive className="h-4 w-4 text-slate-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {dialogItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDialogItem(null)}
        >
          <form
            onSubmit={(e) => void handleSubmit(e)}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E325C]">
                {bundle?.facilities.some((f) => f.id === dialogItem.id)
                  ? "Edit Facility"
                  : "Add Facility"}
              </h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setDialogItem(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <input
              required
              placeholder="Facility name (e.g. Child-height Washroom)"
              value={dialogItem.name}
              onChange={(e) => setDialogItem({ ...dialogItem, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={dialogItem.category}
                onChange={(e) =>
                  setDialogItem({ ...dialogItem, category: e.target.value as FacilityCategory })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {FACILITY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={dialogItem.requirement_type}
                onChange={(e) =>
                  setDialogItem({
                    ...dialogItem,
                    requirement_type: e.target.value as FacilityRecord["requirement_type"],
                  })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="franchise">Franchise Recommendation</option>
                <option value="statutory">Verified Statutory Requirement</option>
                <option value="optional">Optional</option>
              </select>
              <select
                value={dialogItem.status}
                onChange={(e) =>
                  setDialogItem({
                    ...dialogItem,
                    status: e.target.value as FacilityRecord["status"],
                  })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="planned">Planned</option>
                <option value="under_development">Under Development</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
              <input
                type="number"
                min={0}
                placeholder="Quantity"
                value={dialogItem.quantity}
                onChange={(e) =>
                  setDialogItem({ ...dialogItem, quantity: Math.max(0, Number(e.target.value)) })
                }
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
              <input
                placeholder="Capacity (e.g. 20 children)"
                value={dialogItem.capacity}
                onChange={(e) => setDialogItem({ ...dialogItem, capacity: e.target.value })}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
              <input
                placeholder="Location / Room reference"
                value={dialogItem.location}
                onChange={(e) => setDialogItem({ ...dialogItem, location: e.target.value })}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <input
              placeholder="Responsible person (optional)"
              value={dialogItem.responsible_person}
              onChange={(e) =>
                setDialogItem({ ...dialogItem, responsible_person: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Notes"
              value={dialogItem.notes}
              onChange={(e) => setDialogItem({ ...dialogItem, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogItem(null)}>
                Cancel
              </Button>
              <Button className="bg-[#1E325C] hover:bg-[#1E325C]/90">Save Facility</Button>
            </div>
          </form>
        </div>
      )}
    </SetupShell>
  );
}
