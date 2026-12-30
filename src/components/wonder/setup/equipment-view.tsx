"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import {
  Archive,
  CheckCircle2,
  Download,
  Edit3,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  computeEquipmentMetrics,
  computeReadinessSummary,
  EQUIPMENT_CATEGORIES,
  loadSetupPlanner,
  writeLocalBundle,
  type EquipmentCategory,
  type EquipmentItem,
  type SetupPlannerBundle,
} from "@/lib/setup-planner";
import { buildRecommendedEquipment } from "@/lib/setup-templates";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

type LooseWrite = {
  from: (t: string) => {
    upsert: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
  };
};

const PROC_BADGE = {
  verified: { label: "Verified", cls: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  received: { label: "Received", cls: "border-teal-200 bg-teal-50 text-teal-800" },
  ordered: { label: "Ordered", cls: "border-sky-200 bg-sky-50 text-sky-800" },
  partial: { label: "Partial", cls: "border-amber-200 bg-amber-50 text-amber-900" },
  needed: { label: "Needed", cls: "border-slate-200 bg-slate-100 text-slate-700" },
} as const;

function makeEmpty(): EquipmentItem {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `eq-${Date.now()}`,
    name: "",
    category: "classroom_furniture",
    specification: "",
    qty_required: 1,
    qty_available: 0,
    qty_ordered: 0,
    qty_received: 0,
    verified: false,
    estimated_cost: null,
    actual_cost: null,
    supplier_name: "",
    supplier_contact: "",
    room_department: "",
    notes: "",
    document_url: null,
    archived: false,
    updated_at: new Date().toISOString(),
  };
}

export function EquipmentView(): ReactElement {
  const [bundle, setBundle] = useState<SetupPlannerBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | EquipmentCategory>("all");
  const [showArchived, setShowArchived] = useState(false);
  const [dialogItem, setDialogItem] = useState<EquipmentItem | null>(null);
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

  async function saveItem(item: EquipmentItem) {
    if (!bundle) return;
    const exists = bundle.equipment.some((e) => e.id === item.id);
    const updated = { ...item, updated_at: new Date().toISOString() };
    const nextList = exists
      ? bundle.equipment.map((e) => (e.id === updated.id ? updated : e))
      : [updated, ...bundle.equipment];
    const nextBundle = { ...bundle, equipment: nextList };
    setBundle(nextBundle);
    if (bundle.storageMode === "supabase") {
      const db = supabase as unknown as LooseWrite;
      const { error } = await db.from("setup_equipment").upsert({
        id: updated.id,
        name: updated.name,
        category: updated.category,
        specification: updated.specification,
        qty_required: updated.qty_required,
        qty_available: updated.qty_available,
        qty_ordered: updated.qty_ordered,
        qty_received: updated.qty_received,
        verified: updated.verified,
        estimated_cost: updated.estimated_cost,
        actual_cost: updated.actual_cost,
        supplier_name: updated.supplier_name,
        supplier_contact: updated.supplier_contact,
        room_department: updated.room_department,
        notes: updated.notes,
        document_url: updated.document_url,
        archived: updated.archived,
        updated_at: updated.updated_at,
      });
      if (error) {
        flash(false, `Could not save item: ${error.message}`);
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
    await saveItem(dialogItem);
    setDialogItem(null);
  }

  function exportCsv() {
    const rows = (bundle?.equipment ?? []).filter((e) => !e.archived);
    const header = "Item,Category,Required,Available,Ordered,Received,Remaining,Status,Est. Cost,Actual Cost,Supplier,Room";
    const lines = rows.map((r) => {
      const m = computeEquipmentMetrics(r);
      return [
        `"${r.name.replace(/"/g, '""')}"`,
        r.category,
        r.qty_required,
        r.qty_available,
        r.qty_ordered,
        r.qty_received,
        m.remaining,
        m.status,
        r.estimated_cost ?? "",
        r.actual_cost ?? "",
        `"${r.supplier_name.replace(/"/g, '""')}"`,
        `"${r.room_department.replace(/"/g, '""')}"`,
      ].join(",");
    });
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "school-equipment-inventory.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (bundle?.equipment ?? []).filter((e) => {
      if (!showArchived && e.archived) return false;
      if (showArchived && !e.archived) return false;
      if (catFilter !== "all" && e.category !== catFilter) return false;
      if (
        q &&
        !e.name.toLowerCase().includes(q) &&
        !e.supplier_name.toLowerCase().includes(q) &&
        !e.room_department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bundle, search, catFilter, showArchived]);

  const sectionSummary = bundle
    ? computeReadinessSummary(bundle).sections.find((s) => s.id === "equipment")
    : undefined;

  const catLabel = (id: EquipmentCategory) =>
    EQUIPMENT_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="04"
      title="List of Equipment & Learning Materials"
      description="Track required quantities, orders, deliveries, and verification — remaining counts and procurement status update automatically."
      status={sectionSummary?.status ?? "not_started"}
      progress={sectionSummary?.progress ?? 0}
      storageMode={bundle?.storageMode ?? "local"}
      notice={bundle?.notice}
      actions={
        <>
          {(bundle?.equipment.length ?? 0) === 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (!bundle) return;
                const next = { ...bundle, equipment: buildRecommendedEquipment() };
                setBundle(next);
                writeLocalBundle(next);
                flash(true, "Loaded 16 recommended equipment items from Main Admin.");
              }}
            >
              Load Recommended List
            </Button>
          )}
          {(bundle?.equipment.length ?? 0) > 0 && (
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          )}
          <Button
            size="sm"
            className="bg-[#1E325C] hover:bg-[#1E325C]/90"
            onClick={() => setDialogItem(makeEmpty())}
          >
            <Plus className="h-4 w-4" /> Add Item
          </Button>
        </>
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

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search item, supplier, or room…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as "all" | EquipmentCategory)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="all">All Categories</option>
          {EQUIPMENT_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <Button variant="outline" size="sm" onClick={() => setShowArchived((v) => !v)}>
          <Archive className="h-4 w-4" />
          {showArchived ? "Show Active" : "Archived"}
        </Button>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Package className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-[#1E325C]">No equipment items yet</h3>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Add classroom furniture, learning materials, books, toys, AV screens, and first-aid
            supplies to track orders and remaining quantities.
          </p>
          {!showArchived && (
            <Button
              size="sm"
              className="mt-4 bg-[#1E325C] hover:bg-[#1E325C]/90"
              onClick={() => setDialogItem(makeEmpty())}
            >
              <Plus className="h-4 w-4" /> Add First Item
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Item &amp; Category</th>
                <th className="px-4 py-3 text-center">Req</th>
                <th className="px-4 py-3 text-center">Avail</th>
                <th className="px-4 py-3 text-center">Ord</th>
                <th className="px-4 py-3 text-center">Recv</th>
                <th className="px-4 py-3 text-center">Remaining</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((item) => {
                const metrics = computeEquipmentMetrics(item);
                const badge = PROC_BADGE[metrics.status];
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1E325C]">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {catLabel(item.category)}
                        {item.room_department ? ` · ${item.room_department}` : ""}
                      </p>
                      {(item.estimated_cost !== null || item.actual_cost !== null) && (
                        <p className="text-[11px] text-slate-500">
                          {item.estimated_cost !== null
                            ? `Est ₹${item.estimated_cost.toLocaleString("en-IN")}`
                            : ""}
                          {item.actual_cost !== null
                            ? ` · Actual ₹${item.actual_cost.toLocaleString("en-IN")}`
                            : ""}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center font-semibold">{item.qty_required}</td>
                    <td className="px-3 py-3 text-center text-slate-700">{item.qty_available}</td>
                    <td className="px-3 py-3 text-center text-sky-700">{item.qty_ordered}</td>
                    <td className="px-3 py-3 text-center text-teal-700">{item.qty_received}</td>
                    <td className="px-3 py-3 text-center font-bold text-[#1E325C]">
                      {metrics.remaining}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {metrics.remaining > 0 && item.qty_ordered === 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-[11px]"
                            onClick={() =>
                              void saveItem({ ...item, qty_ordered: metrics.remaining })
                            }
                          >
                            <ShoppingCart className="h-3 w-3" /> Order
                          </Button>
                        )}
                        {item.qty_ordered > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-[11px]"
                            onClick={() =>
                              void saveItem({
                                ...item,
                                qty_received: item.qty_received + item.qty_ordered,
                                qty_ordered: 0,
                              })
                            }
                          >
                            <Truck className="h-3 w-3" /> Receive
                          </Button>
                        )}
                        {metrics.remaining === 0 && !item.verified && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 border-emerald-200 px-2 text-[11px] text-emerald-700"
                            onClick={() => void saveItem({ ...item, verified: true })}
                          >
                            <CheckCircle2 className="h-3 w-3" /> Verify
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit item"
                          onClick={() => setDialogItem(item)}
                        >
                          <Edit3 className="h-4 w-4 text-slate-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={item.archived ? "Restore item" : "Archive item"}
                          onClick={() => void saveItem({ ...item, archived: !item.archived })}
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
            className="max-h-[90dvh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E325C]">
                {bundle?.equipment.some((e) => e.id === dialogItem.id)
                  ? "Edit Equipment Item"
                  : "Add Equipment Item"}
              </h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setDialogItem(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Item name"
                value={dialogItem.name}
                onChange={(e) => setDialogItem({ ...dialogItem, name: e.target.value })}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:col-span-2"
              />
              <select
                value={dialogItem.category}
                onChange={(e) =>
                  setDialogItem({ ...dialogItem, category: e.target.value as EquipmentCategory })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {EQUIPMENT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                placeholder="Room / Department"
                value={dialogItem.room_department}
                onChange={(e) =>
                  setDialogItem({ ...dialogItem, room_department: e.target.value })
                }
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
              <input
                placeholder="Specification (optional)"
                value={dialogItem.specification}
                onChange={(e) => setDialogItem({ ...dialogItem, specification: e.target.value })}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:col-span-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="text-xs font-semibold text-slate-700">
                Required
                <input
                  type="number"
                  min={0}
                  value={dialogItem.qty_required}
                  onChange={(e) =>
                    setDialogItem({
                      ...dialogItem,
                      qty_required: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Available
                <input
                  type="number"
                  min={0}
                  value={dialogItem.qty_available}
                  onChange={(e) =>
                    setDialogItem({
                      ...dialogItem,
                      qty_available: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Ordered
                <input
                  type="number"
                  min={0}
                  value={dialogItem.qty_ordered}
                  onChange={(e) =>
                    setDialogItem({
                      ...dialogItem,
                      qty_ordered: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Received
                <input
                  type="number"
                  min={0}
                  value={dialogItem.qty_received}
                  onChange={(e) =>
                    setDialogItem({
                      ...dialogItem,
                      qty_received: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="number"
                min={0}
                placeholder="Estimated cost (₹, optional)"
                value={dialogItem.estimated_cost ?? ""}
                onChange={(e) =>
                  setDialogItem({
                    ...dialogItem,
                    estimated_cost: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
              <input
                type="number"
                min={0}
                placeholder="Actual cost (₹, optional)"
                value={dialogItem.actual_cost ?? ""}
                onChange={(e) =>
                  setDialogItem({
                    ...dialogItem,
                    actual_cost: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
              <input
                placeholder="Supplier name (optional)"
                value={dialogItem.supplier_name}
                onChange={(e) => setDialogItem({ ...dialogItem, supplier_name: e.target.value })}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
              <input
                placeholder="Supplier phone/email (optional)"
                value={dialogItem.supplier_contact}
                onChange={(e) =>
                  setDialogItem({ ...dialogItem, supplier_contact: e.target.value })
                }
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={dialogItem.verified}
                onChange={(e) => setDialogItem({ ...dialogItem, verified: e.target.checked })}
                className="h-4 w-4 accent-teal-700"
              />
              Mark item as verified after delivery inspection
            </label>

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
              <Button className="bg-[#1E325C] hover:bg-[#1E325C]/90">Save Item</Button>
            </div>
          </form>
        </div>
      )}
    </SetupShell>
  );
}
