"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  computeReadinessSummary,
  loadSetupPlanner,
  writeLocalBundle,
  type EnvironmentArea,
  type ReadinessStatus,
  type SetupPlannerBundle,
} from "@/lib/setup-planner";
import { buildRecommendedEnvironments } from "@/lib/setup-templates";
import { SetupShell, StatusPill } from "@/components/wonder/setup/setup-shell";

type LooseWrite = {
  from: (t: string) => {
    upsert: (
      row: Record<string, unknown>,
      opts?: { onConflict?: string },
    ) => Promise<{ error: { message: string } | null }>;
    delete: () => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
  };
};

export function EnvironmentView(): ReactElement {
  const [bundle, setBundle] = useState<SetupPlannerBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [newAreaName, setNewAreaName] = useState("");
  const [newCheckLabel, setNewCheckLabel] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    let active = true;
    void loadSetupPlanner().then((data) => {
      if (!active) return;
      setBundle(data);
      if (data.environments[0]) setExpandedId(data.environments[0].id);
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

  async function persistArea(area: EnvironmentArea, nextAreas: EnvironmentArea[]) {
    if (!bundle) return;
    const nextBundle = { ...bundle, environments: nextAreas };
    setBundle(nextBundle);
    if (bundle.storageMode === "supabase") {
      const db = supabase as unknown as LooseWrite;
      const { error } = await db.from("setup_environment_areas").upsert(
        {
          id: area.id,
          area_key: area.area_key,
          area_name: area.area_name,
          ambience_description: area.ambience_description,
          colour_palette: area.colour_palette,
          lighting_ventilation: area.lighting_ventilation,
          furniture_layout: area.furniture_layout,
          cleanliness_hygiene: area.cleanliness_hygiene,
          accessibility_notes: area.accessibility_notes,
          reference_image_urls: area.reference_image_urls,
          status: area.status,
          checklist: area.checklist,
          notes: area.notes,
          next_action: area.next_action,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "area_key" },
      );
      if (error) {
        flash(false, `Could not save area: ${error.message}`);
        return;
      }
    } else {
      writeLocalBundle(nextBundle);
    }
    flash(true, `Saved "${area.area_name}".`);
  }

  function updateLocalArea(id: string, patch: Partial<EnvironmentArea>) {
    if (!bundle) return;
    setBundle({
      ...bundle,
      environments: bundle.environments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    });
  }

  async function addStandardAreas() {
    if (!bundle) return;
    const existingKeys = new Set(bundle.environments.map((e) => e.area_key));
    const additions = buildRecommendedEnvironments().filter((d) => !existingKeys.has(d.area_key));
    if (additions.length === 0) return;
    const nextList = [...bundle.environments, ...additions];
    const nextBundle = { ...bundle, environments: nextList };
    setBundle(nextBundle);
    writeLocalBundle(nextBundle);
    if (additions[0]) setExpandedId(additions[0].id);
    flash(true, `Loaded ${additions.length} shared recommended rooms from Main Admin.`);
  }

  async function handleAddCustomArea() {
    if (!bundle || !newAreaName.trim()) return;
    const name = newAreaName.trim();
    const key = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `area-${Date.now()}`;
    const area: EnvironmentArea = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `env-${Date.now()}`,
      area_key: `${key}-${Date.now().toString(36).slice(-3)}`,
      area_name: name,
      ambience_description: "",
      colour_palette: "",
      lighting_ventilation: "",
      furniture_layout: "",
      cleanliness_hygiene: "",
      accessibility_notes: "",
      reference_image_urls: [],
      status: "not_started",
      checklist: [],
      notes: "",
      next_action: "",
      updated_at: new Date().toISOString(),
    };
    setNewAreaName("");
    await persistArea(area, [...bundle.environments, area]);
    setExpandedId(area.id);
  }

  async function handleDeleteArea(area: EnvironmentArea) {
    if (!bundle || !window.confirm(`Remove room "${area.area_name}"?`)) return;
    const nextList = bundle.environments.filter((a) => a.id !== area.id);
    const nextBundle = { ...bundle, environments: nextList };
    setBundle(nextBundle);
    if (expandedId === area.id) setExpandedId(null);
    if (bundle.storageMode === "supabase") {
      const db = supabase as unknown as LooseWrite;
      await db.from("setup_environment_areas").delete().eq("id", area.id);
    } else {
      writeLocalBundle(nextBundle);
    }
    flash(true, `Removed "${area.area_name}".`);
  }

  const sectionSummary = bundle
    ? computeReadinessSummary(bundle).sections.find((s) => s.id === "environment")
    : undefined;

  return (
    <SetupShell
      sectionNumber="02"
      title="School Ambience & Environment"
      description="Plan each space individually — colour palette, lighting, ventilation, layout, hygiene, accessibility, reference photos, and custom room checklists."
      status={sectionSummary?.status ?? "not_started"}
      progress={sectionSummary?.progress ?? 0}
      storageMode={bundle?.storageMode ?? "local"}
      notice={bundle?.notice}
      actions={
        bundle && bundle.environments.length < 10 ? (
          <Button variant="outline" size="sm" onClick={() => void addStandardAreas()}>
            <Sparkles className="h-4 w-4" /> Load Shared Rooms
          </Button>
        ) : undefined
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

      {/* Quick Add Custom Area */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <input
          placeholder="Add a custom room or area (e.g. Sensory Room, Music Corner)…"
          value={newAreaName}
          onChange={(e) => setNewAreaName(e.target.value)}
          className="h-10 min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
        />
        <Button
          size="sm"
          onClick={() => void handleAddCustomArea()}
          className="h-10 bg-[#1E325C] hover:bg-[#1E325C]/90"
        >
          <Plus className="h-4 w-4" /> Add Area
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : (bundle?.environments ?? []).length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Sparkles className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-[#1E325C]">No rooms planned yet</h3>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Load the 10 standard preschool rooms (Reception, Classrooms, Library, Play Areas,
            Washrooms, Staff Room) or add your own custom areas above.
          </p>
          <Button
            className="mt-4 bg-[#1E325C] hover:bg-[#1E325C]/90"
            onClick={() => void addStandardAreas()}
          >
            <Sparkles className="h-4 w-4" /> Add 10 Standard Rooms
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {(bundle?.environments ?? []).map((area) => {
            const isOpen = expandedId === area.id;
            const checkDone = area.checklist.filter((c) => c.done).length;
            const galleryPool = bundle?.gallery ?? [];
            return (
              <section
                key={area.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : area.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#1E325C]">{area.area_name}</h3>
                      <StatusPill status={area.status} />
                      {area.checklist.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          <CheckSquare className="h-3 w-3" /> {checkDone}/{area.checklist.length}
                        </span>
                      )}
                    </div>
                    {area.next_action && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        Next: {area.next_action}
                      </p>
                    )}
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-5 border-t border-slate-100 bg-slate-50/40 p-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Area Status
                        <select
                          value={area.status}
                          onChange={(e) =>
                            updateLocalArea(area.id, { status: e.target.value as ReadinessStatus })
                          }
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal"
                        >
                          <option value="not_started">Not Started</option>
                          <option value="in_progress">In Progress</option>
                          <option value="needs_attention">Needs Attention</option>
                          <option value="completed">Completed</option>
                        </select>
                      </label>
                      <label className="block text-xs font-semibold text-slate-700">
                        Preferred Colour Palette
                        <input
                          placeholder="e.g. Warm ivory walls, soft sage & light wood"
                          value={area.colour_palette}
                          onChange={(e) =>
                            updateLocalArea(area.id, { colour_palette: e.target.value })
                          }
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-slate-700 md:col-span-2">
                        Ambience &amp; Design Description
                        <textarea
                          rows={2}
                          placeholder="How should this space feel for children, parents, and staff?"
                          value={area.ambience_description}
                          onChange={(e) =>
                            updateLocalArea(area.id, { ambience_description: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-slate-700">
                        Lighting &amp; Ventilation
                        <textarea
                          rows={2}
                          placeholder="Daylight, warm LEDs, cross-ventilation, fans/AC…"
                          value={area.lighting_ventilation}
                          onChange={(e) =>
                            updateLocalArea(area.id, { lighting_ventilation: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-slate-700">
                        Furniture &amp; Layout Notes
                        <textarea
                          rows={2}
                          placeholder="Child-height shelving, rounded tables, clear walkways…"
                          value={area.furniture_layout}
                          onChange={(e) =>
                            updateLocalArea(area.id, { furniture_layout: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-slate-700">
                        Cleanliness &amp; Hygiene
                        <textarea
                          rows={2}
                          placeholder="Washable surfaces, handwash access, daily sanitising…"
                          value={area.cleanliness_hygiene}
                          onChange={(e) =>
                            updateLocalArea(area.id, { cleanliness_hygiene: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-slate-700">
                        Accessibility Considerations
                        <textarea
                          rows={2}
                          placeholder="Step-free access, wide doors, clear visual signage…"
                          value={area.accessibility_notes}
                          onChange={(e) =>
                            updateLocalArea(area.id, { accessibility_notes: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal"
                        />
                      </label>
                    </div>

                    {/* Optional Room Checklist */}
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        Room Checklist (Optional)
                      </p>
                      {area.checklist.length > 0 && (
                        <div className="space-y-1.5">
                          {area.checklist.map((item) => (
                            <div key={item.id} className="flex items-center gap-2.5 text-sm">
                              <input
                                type="checkbox"
                                checked={item.done}
                                onChange={() =>
                                  updateLocalArea(area.id, {
                                    checklist: area.checklist.map((c) =>
                                      c.id === item.id ? { ...c, done: !c.done } : c,
                                    ),
                                  })
                                }
                                className="h-4 w-4 accent-teal-700"
                              />
                              <span
                                className={`flex-1 ${
                                  item.done ? "text-slate-400 line-through" : "text-slate-800"
                                }`}
                              >
                                {item.label}
                              </span>
                              <button
                                type="button"
                                aria-label="Delete checklist item"
                                onClick={() =>
                                  updateLocalArea(area.id, {
                                    checklist: area.checklist.filter((c) => c.id !== item.id),
                                  })
                                }
                                className="text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2 pt-1">
                        <input
                          placeholder="Add checklist item…"
                          value={newCheckLabel[area.id] ?? ""}
                          onChange={(e) =>
                            setNewCheckLabel({ ...newCheckLabel, [area.id]: e.target.value })
                          }
                          className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-xs"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const label = (newCheckLabel[area.id] ?? "").trim();
                            if (!label) return;
                            updateLocalArea(area.id, {
                              checklist: [
                                ...area.checklist,
                                { id: `chk-${Date.now()}`, label, done: false },
                              ],
                            });
                            setNewCheckLabel({ ...newCheckLabel, [area.id]: "" });
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" /> Add
                        </Button>
                      </div>
                    </div>

                    {/* Reference Photo Selector from Gallery */}
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        Reference Photos (tap to link)
                      </p>
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {galleryPool.slice(0, 12).map((photo) => {
                          const linked = area.reference_image_urls.includes(photo.image_url);
                          return (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() =>
                                updateLocalArea(area.id, {
                                  reference_image_urls: linked
                                    ? area.reference_image_urls.filter((u) => u !== photo.image_url)
                                    : [...area.reference_image_urls, photo.image_url],
                                })
                              }
                              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                                linked ? "border-teal-600 ring-2 ring-teal-600/30" : "border-slate-200 opacity-75 hover:opacity-100"
                              }`}
                              title={photo.title}
                            >
                              <img
                                src={photo.image_url}
                                alt={photo.title}
                                className="h-full w-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Notes
                        <input
                          value={area.notes}
                          onChange={(e) => updateLocalArea(area.id, { notes: e.target.value })}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-slate-700">
                        Next Action
                        <input
                          placeholder="e.g. Confirm paint shade with vendor"
                          value={area.next_action}
                          onChange={(e) => updateLocalArea(area.id, { next_action: e.target.value })}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => void handleDeleteArea(area)}
                      >
                        <Trash2 className="h-4 w-4" /> Remove Area
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="bg-[#1E325C] hover:bg-[#1E325C]/90"
                        onClick={() =>
                          void persistArea(
                            area,
                            (bundle?.environments ?? []).map((a) => (a.id === area.id ? area : a)),
                          )
                        }
                      >
                        <Save className="h-4 w-4" /> Save Room Plan
                      </Button>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </SetupShell>
  );
}
