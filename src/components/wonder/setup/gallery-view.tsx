"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import {
  Camera,
  Columns2,
  Edit3,
  Heart,
  ImagePlus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  computeReadinessSummary,
  GALLERY_CATEGORIES,
  loadSetupPlanner,
  uploadSetupGalleryImage,
  writeLocalBundle,
  type GalleryCategory,
  type GalleryItem,
  type SetupPlannerBundle,
} from "@/lib/setup-planner";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

type LooseWrite = {
  from: (t: string) => {
    upsert: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
    delete: () => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
  };
};

export function GalleryView(): ReactElement {
  const [bundle, setBundle] = useState<SetupPlannerBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | GalleryCategory>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "inspiration" | "campus" | "shortlisted">("all");
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  // Upload form
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<GalleryCategory>("preschool_classrooms");
  const [itemType, setItemType] = useState<"inspiration" | "campus">("campus");
  const [notes, setNotes] = useState("");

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

  async function saveItem(item: GalleryItem, nextList: GalleryItem[]) {
    if (!bundle) return;
    const nextBundle = { ...bundle, gallery: nextList };
    setBundle(nextBundle);
    if (bundle.storageMode === "supabase") {
      const db = supabase as unknown as LooseWrite;
      const { error } = await db.from("setup_gallery_items").upsert({
        id: item.is_builtin ? undefined : item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        item_type: item.item_type,
        image_path: item.image_path,
        image_url: item.image_url,
        notes: item.notes,
        is_shortlisted: item.is_shortlisted,
        is_builtin: item.is_builtin,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        flash(false, `Could not save to database: ${error.message}`);
        return;
      }
    } else {
      writeLocalBundle(nextBundle);
    }
  }

  async function handleUpload(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!bundle || !file || !title.trim()) return;
    setBusy(true);
    try {
      const uploaded = await uploadSetupGalleryImage(file);
      const now = new Date().toISOString();
      const newItem: GalleryItem = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `gal-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        category,
        item_type: itemType,
        image_path: uploaded.path,
        image_url: uploaded.url,
        notes: notes.trim(),
        is_shortlisted: false,
        is_builtin: false,
        created_at: now,
        updated_at: now,
      };
      await saveItem(newItem, [newItem, ...bundle.gallery]);
      setFile(null);
      setTitle("");
      setDescription("");
      setNotes("");
      setUploadOpen(false);
      flash(true, "Photo added to gallery.");
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleShortlist(item: GalleryItem) {
    if (!bundle) return;
    const updated: GalleryItem = {
      ...item,
      is_shortlisted: !item.is_shortlisted,
      updated_at: new Date().toISOString(),
    };
    const nextList = bundle.gallery.map((g) => (g.id === item.id ? updated : g));
    await saveItem(updated, nextList);
    if (activeItem?.id === item.id) setActiveItem(updated);
  }

  async function handleEditSave(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!bundle || !editingItem) return;
    const updated = { ...editingItem, updated_at: new Date().toISOString() };
    const nextList = bundle.gallery.map((g) => (g.id === updated.id ? updated : g));
    await saveItem(updated, nextList);
    if (activeItem?.id === updated.id) setActiveItem(updated);
    setEditingItem(null);
    flash(true, "Reference updated.");
  }

  async function handleDelete(item: GalleryItem) {
    if (!bundle || item.is_builtin) return;
    if (!window.confirm(`Remove "${item.title}" from the gallery?`)) return;
    const nextList = bundle.gallery.filter((g) => g.id !== item.id);
    const nextBundle = { ...bundle, gallery: nextList };
    setBundle(nextBundle);
    if (activeItem?.id === item.id) setActiveItem(null);
    setCompareIds((prev) => prev.filter((id) => id !== item.id));
    if (bundle.storageMode === "supabase") {
      if (item.image_path) {
        await supabase.storage.from("setup-gallery").remove([item.image_path]);
      }
      const db = supabase as unknown as LooseWrite;
      const { error } = await db.from("setup_gallery_items").delete().eq("id", item.id);
      if (error) {
        flash(false, `Could not remove from database: ${error.message}`);
        return;
      }
    } else {
      writeLocalBundle(nextBundle);
    }
    flash(true, "Image removed.");
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    );
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (bundle?.gallery ?? []).filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (typeFilter === "shortlisted" && !item.is_shortlisted) return false;
      if (typeFilter === "inspiration" && item.item_type !== "inspiration") return false;
      if (typeFilter === "campus" && item.item_type !== "campus") return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.notes.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bundle, search, categoryFilter, typeFilter]);

  const compareItems = useMemo(
    () => (bundle?.gallery ?? []).filter((g) => compareIds.includes(g.id)),
    [bundle, compareIds],
  );

  const sectionSummary = bundle
    ? computeReadinessSummary(bundle).sections.find((s) => s.id === "gallery")
    : undefined;

  const catLabel = (id: GalleryCategory) =>
    GALLERY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="01"
      title="Ambience & Campus Reference Gallery"
      description="Browse inspiration concepts alongside your real campus photos. Shortlist favourites, add planning notes, and compare up to three references side by side."
      status={sectionSummary?.status ?? "not_started"}
      progress={sectionSummary?.progress ?? 0}
      storageMode={bundle?.storageMode ?? "local"}
      notice={bundle?.notice}
      actions={
        <>
          {compareIds.length >= 2 && (
            <Button variant="outline" size="sm" onClick={() => setCompareOpen(true)}>
              <Columns2 className="h-4 w-4" /> Compare ({compareIds.length})
            </Button>
          )}
          <Button size="sm" onClick={() => setUploadOpen(true)} className="bg-[#1E325C] hover:bg-[#1E325C]/90">
            <ImagePlus className="h-4 w-4" /> Upload Photo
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

      {/* Search & Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search titles, descriptions, or planning notes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "All"],
                ["campus", "Campus Photos"],
                ["inspiration", "Inspiration"],
                ["shortlisted", "Shortlisted"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTypeFilter(id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  typeFilter === id
                    ? "border-[#1E325C] bg-[#1E325C] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              categoryFilter === "all"
                ? "bg-teal-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All Categories
          </button>
          {GALLERY_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryFilter(c.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                categoryFilter === c.id
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Image Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Camera className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-[#1E325C]">No images match this filter</h3>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Clear your search or category filter, or upload your own campus photograph to start
            building this section.
          </p>
          <Button
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearch("");
              setCategoryFilter("all");
              setTypeFilter("all");
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => {
            const selected = compareIds.includes(item.id);
            return (
              <article
                key={item.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-shadow hover:shadow-md ${
                  selected ? "border-teal-600 ring-2 ring-teal-600/25" : "border-slate-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="group relative aspect-16/10 w-full overflow-hidden bg-slate-100 text-left"
                >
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
                    {item.item_type === "campus" ? "Campus Photo" : "Inspiration"}
                  </span>
                  {item.is_builtin && (
                    <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow-xs">
                      Reference
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                    {catLabel(item.category)}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[#1E325C]">{item.title}</h3>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  )}
                  {item.notes && (
                    <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                      {item.notes}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void toggleShortlist(item)}
                        aria-label={item.is_shortlisted ? "Remove from shortlist" : "Shortlist reference"}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                          item.is_shortlisted
                            ? "bg-rose-50 text-rose-700"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${item.is_shortlisted ? "fill-rose-600" : ""}`} />
                        {item.is_shortlisted ? "Saved" : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                          selected
                            ? "bg-teal-50 text-teal-800"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Columns2 className="h-3.5 w-3.5" />
                        {selected ? "Selected" : "Compare"}
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1E325C]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      {!item.is_builtin && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal (preserves original image proportions with object-contain) */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex max-h-[70dvh] w-full items-center justify-center bg-slate-900">
              <img
                src={activeItem.image_url}
                alt={activeItem.title}
                className="max-h-[70dvh] w-auto max-w-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="max-w-2xl space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                  {catLabel(activeItem.category)} ·{" "}
                  {activeItem.item_type === "campus" ? "Actual Campus Photo" : "Inspiration Reference"}
                </p>
                <h2 className="text-xl font-bold text-[#1E325C]">{activeItem.title}</h2>
                {activeItem.description && (
                  <p className="text-sm text-slate-700">{activeItem.description}</p>
                )}
                {activeItem.notes && (
                  <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    <strong>Planning Notes:</strong> {activeItem.notes}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => void toggleShortlist(activeItem)}>
                  <Heart className={`h-4 w-4 ${activeItem.is_shortlisted ? "fill-rose-600 text-rose-600" : ""}`} />
                  {activeItem.is_shortlisted ? "Shortlisted" : "Shortlist"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditingItem(activeItem)}>
                  <Edit3 className="h-4 w-4" /> Edit
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Compare Modal */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Compare selected references"
          onClick={() => setCompareOpen(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1E325C]">Compare References</h2>
              <Button variant="ghost" size="icon" onClick={() => setCompareOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className={`grid gap-4 ${compareItems.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
              {compareItems.map((item) => (
                <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200">
                  <div className="flex h-60 items-center justify-center bg-slate-100">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="space-y-1 p-3">
                    <p className="text-[11px] font-semibold text-teal-700">{catLabel(item.category)}</p>
                    <p className="text-sm font-bold text-[#1E325C]">{item.title}</p>
                    <p className="text-xs text-slate-600">{item.description || item.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Upload gallery image"
          onClick={() => setUploadOpen(false)}
        >
          <form
            onSubmit={(e) => void handleUpload(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E325C]">Upload Photo</h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setUploadOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-teal-600">
              <Upload className="h-6 w-6 text-slate-500" />
              <span className="mt-2 text-xs font-semibold text-slate-700">
                {file ? file.name : "Choose an image file (JPG, PNG, WebP)"}
              </span>
              <input
                type="file"
                accept="image/*"
                required
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <input
              required
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={itemType}
                onChange={(e) => setItemType(e.target.value as "inspiration" | "campus")}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="campus">Actual Campus Photo</option>
                <option value="inspiration">Inspiration Reference</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Planning notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
                Cancel
              </Button>
              <Button disabled={busy} className="bg-[#1E325C] hover:bg-[#1E325C]/90">
                {busy ? "Uploading…" : "Save Photo"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Edit gallery item"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={(e) => void handleEditSave(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E325C]">Edit Reference Details</h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setEditingItem(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <input
              required
              value={editingItem.title}
              onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={editingItem.category}
                onChange={(e) =>
                  setEditingItem({ ...editingItem, category: e.target.value as GalleryCategory })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={editingItem.item_type}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    item_type: e.target.value as "inspiration" | "campus",
                  })
                }
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="campus">Actual Campus Photo</option>
                <option value="inspiration">Inspiration Reference</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Description"
              value={editingItem.description}
              onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Planning notes"
              value={editingItem.notes}
              onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>
                Cancel
              </Button>
              <Button className="bg-[#1E325C] hover:bg-[#1E325C]/90">Save Changes</Button>
            </div>
          </form>
        </div>
      )}
    </SetupShell>
  );
}
