"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Database,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { buildBranchLoginUrl, getAppOrigin } from "@/lib/app-url";
import { Button } from "@/components/ui/button";
import { OwlMark } from "@/components/wonder/shared";
import {
  BranchDbGuideModal,
  type BranchDbConnection,
  type SyncedBranchMetrics,
} from "@/components/wonder/branch-db-guide-modal";

export type NetworkCampus = {
  id: string;
  slug: string;
  name: string;
  wing: string;
  city: string;
  state: string;
  region: "Delhi" | "Haryana" | "Uttar Pradesh" | "Jharkhand" | "Punjab";
  photo: string;
  status: "Active" | "Upcoming";
  students: number;
  teachers: number;
  classes: number;
  stages: string;
  principal: string;
  ownerEmail?: string | undefined;
  accent: string;
  db?: BranchDbConnection | undefined;
};

const LEGACY_PRESET_IDS = new Set([
  "camp-panipat-tdi",
  "camp-noida-35",
  "camp-rohini-13",
  "camp-anand-vihar",
  "camp-janakpuri",
  "camp-meerut",
  "camp-kundli",
  "camp-jamshedpur",
  "camp-noida-19",
  "camp-classic",
  "camp-ludhiana",
]);

const INITIAL_CAMPUSES: ReadonlyArray<NetworkCampus> = [];

const STORAGE_KEY = "centennial-network-campuses-v3";
const LEGACY_STORAGE_KEY = "centennial-network-campuses-v2";
const REGIONS = ["All", "Delhi", "Haryana", "Uttar Pradesh", "Jharkhand", "Punjab"] as const;

export function CentralAdminPage(): ReactElement {
  const [pinChecked, setPinChecked] = useState(false);
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinBusy, setPinBusy] = useState(false);

  const [campuses, setCampuses] = useState<NetworkCampus[]>([...INITIAL_CAMPUSES]);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [branchSyncNotice, setBranchSyncNotice] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState<(typeof REGIONS)[number]>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Upcoming">("All");
  const [addOpen, setAddOpen] = useState(false);
  const [addBusy, setAddBusy] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [guideCampusId, setGuideCampusId] = useState<string | null>(null);

  // Invite user / set password state
  const [invName, setInvName] = useState("");
  const [invEmail, setInvEmail] = useState("");
  const [invRole, setInvRole] = useState<"central_admin" | "owner" | "teacher">("central_admin");
  const [invBranchSlug, setInvBranchSlug] = useState("");
  const [invMode, setInvMode] = useState<"email_invite" | "set_password">("email_invite");
  const [invPassword, setInvPassword] = useState("");
  const [invBusy, setInvBusy] = useState(false);
  const [invResult, setInvResult] = useState<{
    ok: boolean;
    message: string;
    actionLink?: string | undefined;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Add branch form state
  const [branchName, setBranchName] = useState("");
  const [branchCity, setBranchCity] = useState("");
  const [branchRegion, setBranchRegion] = useState<NetworkCampus["region"]>("Delhi");
  const [branchPrincipal, setBranchPrincipal] = useState("");
  const [branchOwnerEmail, setBranchOwnerEmail] = useState("");
  const [branchStatus, setBranchStatus] = useState<"Active" | "Upcoming">("Upcoming");

  const ACCENT_CYCLE = [
    "border-t-sky-500",
    "border-t-emerald-500",
    "border-t-amber-500",
    "border-t-rose-500",
    "border-t-violet-500",
    "border-t-[#1E325C]",
  ] as const;

  async function loadBranchesFromDb() {
    setLoadingBranches(true);
    try {
      const res = await fetch("/api/admin/branches", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        message?: string;
        branches?: Array<{
          id: string;
          slug: string;
          name: string;
          wing: string;
          city: string;
          state: string;
          region: string;
          status: "Active" | "Upcoming";
          stages: string;
          photoUrl: string;
          ownerName: string;
          ownerEmail: string;
          supabaseUrl: string;
          publishableKey: string;
          portalUrl: string;
          setupStage: string;
          lastSyncedAt?: string;
          students: number;
          teachers: number;
          classes: number;
        }>;
      };

      if (res.ok && data.ok && Array.isArray(data.branches)) {
        const mapped: NetworkCampus[] = data.branches.map((b, i) => ({
          id: b.id,
          slug: b.slug,
          name: b.name,
          wing: b.wing,
          city: b.city,
          state: b.state,
          region: (REGIONS.includes(b.region as (typeof REGIONS)[number]) && b.region !== "All"
            ? b.region
            : "Delhi") as NetworkCampus["region"],
          photo: b.photoUrl || "/images/campus/concept-play-area.jpg",
          status: b.status,
          students: b.students,
          teachers: b.teachers,
          classes: b.classes,
          stages: b.stages,
          principal: b.ownerName,
          ownerEmail: b.ownerEmail,
          accent: ACCENT_CYCLE[i % ACCENT_CYCLE.length] ?? "border-t-sky-500",
          db: {
            supabaseUrl: b.supabaseUrl,
            publishableKey: b.publishableKey,
            portalUrl: b.portalUrl || buildBranchLoginUrl(b.slug),
            dbStatus:
              b.setupStage === "live" || b.setupStage === "synced"
                ? "synced"
                : b.supabaseUrl && b.publishableKey
                  ? "connected"
                  : "pending",
            lastSyncedAt: b.lastSyncedAt,
            completedSteps: [],
          },
        }));
        persistCampuses(mapped);
        setBranchSyncNotice(null);
        return;
      }

      setBranchSyncNotice({
        ok: false,
        message: data.message ?? "Could not load branches from Central Admin database.",
      });
    } catch {
      setBranchSyncNotice({
        ok: false,
        message: "Could not reach /api/admin/branches. Showing cached branches.",
      });
    } finally {
      setLoadingBranches(false);
    }

    // Fallback to cached local entries only if DB request failed.
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as NetworkCampus[];
        if (Array.isArray(parsed)) {
          setCampuses(parsed);
          return;
        }
      }
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy) as NetworkCampus[];
        if (Array.isArray(parsed)) {
          const kept = parsed.filter(
            (c) => !LEGACY_PRESET_IDS.has(c.id) || Boolean(c.db?.supabaseUrl?.trim()),
          );
          setCampuses(kept);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        }
      }
    } catch {
      // Ignore storage errors.
    }
  }

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/admin/verify-pin", { cache: "no-store" });
        const data = (await res.json()) as { unlocked?: boolean };
        const unlocked = Boolean(data.unlocked);
        setPinUnlocked(unlocked);
        if (unlocked) {
          void loadBranchesFromDb();
        }
      } catch {
        setPinUnlocked(false);
      } finally {
        setPinChecked(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handlePinSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setPinBusy(true);
    setPinError("");
    try {
      const res = await fetch("/api/admin/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setPinError(data.message ?? "Incorrect Admin PIN.");
        return;
      }
      setPinInput("");
      setPinUnlocked(true);
      void loadBranchesFromDb();
    } catch {
      setPinError("Could not verify PIN. Please retry.");
    } finally {
      setPinBusy(false);
    }
  }

  async function handleLockAdmin() {
    await fetch("/api/admin/verify-pin", { method: "DELETE" }).catch(() => {});
    setPinUnlocked(false);
  }

  function persistCampuses(next: NetworkCampus[]) {
    setCampuses(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors.
    }
  }

  async function handleRemoveBranch(campus: NetworkCampus) {
    const confirmed = window.confirm(
      `Remove "${campus.name}" from the Central Admin dashboard?\n\n(This does NOT delete its separate Supabase database.)`,
    );
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/branches?slug=${encodeURIComponent(campus.slug)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setBranchSyncNotice({
          ok: false,
          message: data.message ?? `Could not delete "${campus.name}" from Central Admin DB.`,
        });
        return;
      }
      const next = campuses.filter((c) => c.id !== campus.id);
      persistCampuses(next);
      if (guideCampusId === campus.id) setGuideCampusId(null);
      setBranchSyncNotice({ ok: true, message: `Removed "${campus.name}" from Central Admin DB.` });
    } catch {
      setBranchSyncNotice({
        ok: false,
        message: `Could not reach server to remove "${campus.name}".`,
      });
    }
  }

  async function handleInviteUser(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setInvBusy(true);
    setInvResult(null);
    const targetBranch =
      invRole !== "central_admin" && invBranchSlug
        ? campuses.find((c) => c.slug === invBranchSlug)
        : undefined;
    try {
      const res = await fetch("/api/admin/invite-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: invName.trim(),
          email: invEmail.trim(),
          role: invRole,
          mode: invMode,
          password: invMode === "set_password" ? invPassword : undefined,
          branchSlug: targetBranch?.slug ?? (invBranchSlug || undefined),
          branchName: targetBranch?.name,
          targetSupabaseUrl: targetBranch?.db?.supabaseUrl || undefined,
          redirectOrigin: getAppOrigin(),
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message: string;
        actionLink?: string;
      };
      setInvResult({
        ok: Boolean(data.ok),
        message: data.message,
        actionLink: data.actionLink,
      });
      if (data.ok) {
        setInvName("");
        setInvEmail("");
        setInvPassword("");
      }
    } catch {
      setInvResult({ ok: false, message: "Could not reach /api/admin/invite-user." });
    } finally {
      setInvBusy(false);
    }
  }

  async function handleAddBranch(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = branchName.trim();
    if (!cleanName) return;
    const slug =
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `campus-${Date.now()}`;
    const portalUrl = buildBranchLoginUrl(slug);
    const ownerName = branchPrincipal.trim() || "Assigned Owner";
    const ownerEmail = branchOwnerEmail.trim().toLowerCase() || `owner@${slug}.centennial.in`;
    const city = branchCity.trim() || branchRegion;

    setAddBusy(true);
    setBranchSyncNotice(null);
    let dbId = `camp-${Date.now()}`;
    try {
      const res = await fetch("/api/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name: cleanName,
          wing: "Preschool Campus",
          stages: "Toddler – Pre Primary",
          photoUrl: "/images/campus/concept-play-area.jpg",
          city,
          state: branchRegion,
          region: branchRegion,
          ownerName,
          ownerEmail,
          portalUrl,
          status: branchStatus,
          setupStage: "pending_db",
        }),
      });
      const data = (await res.json()) as { ok?: boolean; id?: string; message?: string };
      if (!res.ok || !data.ok) {
        setBranchSyncNotice({
          ok: false,
          message: data.message ?? "Could not save new branch to Central Admin database.",
        });
        setAddBusy(false);
        return;
      }
      if (data.id) dbId = data.id;
    } catch {
      setBranchSyncNotice({
        ok: false,
        message: "Could not reach /api/branches to save the new branch.",
      });
      setAddBusy(false);
      return;
    } finally {
      setAddBusy(false);
    }

    const newCampus: NetworkCampus = {
      id: dbId,
      slug,
      name: cleanName,
      wing: "Preschool Campus",
      city,
      state: branchRegion,
      region: branchRegion,
      photo: "/images/campus/concept-play-area.jpg",
      status: branchStatus,
      students: 0,
      teachers: 0,
      classes: 0,
      stages: "Toddler – Pre Primary",
      principal: ownerName,
      ownerEmail,
      accent: "border-t-sky-500",
      db: {
        dbStatus: "pending",
        portalUrl,
        completedSteps: [],
      },
    };
    persistCampuses([newCampus, ...campuses.filter((c) => c.slug !== slug)]);
    setBranchSyncNotice({ ok: true, message: `Saved "${cleanName}" to Central Admin database.` });
    setBranchName("");
    setBranchCity("");
    setBranchPrincipal("");
    setBranchOwnerEmail("");
    setAddOpen(false);
    // Automatically open the Database Setup Guide right after creating the branch!
    setGuideCampusId(dbId);
  }

  function handleSaveDbConnection(
    campusId: string,
    db: BranchDbConnection,
    metrics?: SyncedBranchMetrics,
  ) {
    const target = campuses.find((c) => c.id === campusId);
    const next = campuses.map((c) => {
      if (c.id !== campusId) return c;
      return {
        ...c,
        db,
        status: db.dbStatus === "synced" ? ("Active" as const) : c.status,
        students: metrics ? metrics.active_students : c.students,
        teachers: metrics ? metrics.active_teachers : c.teachers,
        classes: metrics ? metrics.classes_count : c.classes,
      };
    });
    persistCampuses(next);

    if (target) {
      void fetch("/api/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: target.slug,
          name: target.name,
          wing: target.wing,
          stages: target.stages,
          photoUrl: target.photo,
          city: target.city,
          state: target.state,
          region: target.region,
          ownerName: target.principal,
          ownerEmail: target.ownerEmail,
          supabaseUrl: db.supabaseUrl ?? "",
          publishableKey: db.publishableKey ?? "",
          portalUrl: db.portalUrl ?? buildBranchLoginUrl(target.slug),
          status: db.dbStatus === "synced" ? "Active" : target.status,
          setupStage:
            db.dbStatus === "synced"
              ? "live"
              : db.supabaseUrl && db.publishableKey
                ? "connected"
                : "pending_db",
          lastSyncedAt: db.lastSyncedAt ?? new Date().toISOString(),
          metrics,
        }),
      })
        .then(async (res) => {
          const data = (await res.json()) as { ok?: boolean; message?: string };
          if (!res.ok || !data.ok) {
            setBranchSyncNotice({
              ok: false,
              message: data.message ?? "Could not save branch connection to Central Admin DB.",
            });
          } else {
            setBranchSyncNotice({
              ok: true,
              message: `Synced "${target.name}" to Central Admin database.`,
            });
          }
        })
        .catch(() => {
          setBranchSyncNotice({
            ok: false,
            message: "Could not reach /api/branches to save database connection.",
          });
        });
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campuses.filter((c) => {
      if (regionFilter !== "All" && c.region !== regionFilter) return false;
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.city.toLowerCase().includes(q) &&
        !c.state.toLowerCase().includes(q) &&
        !c.principal.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [campuses, search, regionFilter, statusFilter]);

  const totalStudents = campuses.reduce((acc, c) => acc + c.students, 0);
  const totalTeachers = campuses.reduce((acc, c) => acc + c.teachers, 0);
  const totalClasses = campuses.reduce((acc, c) => acc + c.classes, 0);
  const activeCampuses = campuses.filter((c) => c.status === "Active").length;

  if (!pinChecked) {
    return (
      <main className="ww-page flex min-h-screen items-center justify-center p-6">
        <p className="text-sm font-medium text-slate-600">Checking Central Admin access…</p>
      </main>
    );
  }

  if (!pinUnlocked) {
    return (
      <main className="ww-page flex min-h-screen items-center justify-center px-5 py-10">
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={(e) => void handlePinSubmit(e)}
          className="ww-panel w-full max-w-md overflow-hidden bg-white shadow-xl"
        >
          <div className="ww-ribbon-bar h-2 w-full" />
          <div className="space-y-5 p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <span className="ww-brand-mark flex h-12 w-12 items-center justify-center rounded-xl p-0.5">
                <OwlMark className="h-10 w-10" />
              </span>
              <div>
                <h1 className="ww-display text-xl font-bold text-[#1E325C]">
                  The Centennial School
                </h1>
                <p className="text-[11px] font-semibold text-slate-500">Central Admin Hub</p>
              </div>
            </div>
            <div>
              <h2 className="ww-display flex items-center gap-2 text-2xl font-bold text-slate-900">
                <Lock className="h-5 w-5 text-[#9B1C26]" /> Enter Admin PIN
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                This area is protected. Enter your Central Admin PIN to manage school branches and
                live data.
              </p>
            </div>
            <label className="block text-sm font-medium text-slate-700">
              Admin PIN
              <input
                type="password"
                required
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN"
                className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            {pinError && (
              <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {pinError}
              </p>
            )}
            <Button disabled={pinBusy} className="h-12 w-full rounded-xl bg-[#1E325C] text-base hover:bg-[#1E325C]/90">
              {pinBusy ? "Verifying…" : "Unlock Central Admin"}
            </Button>
            <div className="text-center text-xs">
              <Link href="/" className="font-semibold text-slate-500 hover:text-[#1E325C] hover:underline">
                ← Back to Sign In
              </Link>
            </div>
          </div>
        </motion.form>
      </main>
    );
  }

  return (
    <main className="ww-page min-h-screen text-foreground">
      {/* Top Central Admin Header */}
      <header className="sticky top-0 z-20 border-b border-border bg-white/95 backdrop-blur-xs">
        <div className="ww-ribbon-bar h-1.5 w-full" />
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="ww-brand-mark flex h-12 w-12 items-center justify-center rounded-xl p-0.5">
              <OwlMark className="h-10 w-10" />
            </span>
            <div>
              <h1 className="ww-display text-xl font-bold leading-tight text-[#1E325C] sm:text-2xl">
                The Centennial School
              </h1>
              <p className="text-[11px] font-semibold tracking-wide text-slate-500">
                Shriram Centennial Education Foundation · Central Admin Hub
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => void loadBranchesFromDb()}
              disabled={loadingBranches}
              className="rounded-full bg-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingBranches ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)} className="rounded-full">
              <Plus className="h-4 w-4" /> Add School Branch
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setInvResult(null);
                setInviteOpen(true);
              }}
              className="rounded-full"
            >
              <UserPlus className="h-4 w-4" /> Invite User / Admin
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-full bg-white">
              <Link href="/auth/set-password">
                <KeyRound className="h-3.5 w-3.5" /> Set Password
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-full bg-white">
              <Link href="/owner">Open Active Principal Portal</Link>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => void handleLockAdmin()}
              className="rounded-full"
            >
              <Lock className="h-3.5 w-3.5" /> Lock
            </Button>
            <Button asChild size="sm" variant="ghost" className="rounded-full">
              <Link href="/">Sign In</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-7 lg:px-8">
        {branchSyncNotice ? (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              branchSyncNotice.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <span>{branchSyncNotice.message}</span>
            <button
              type="button"
              onClick={() => setBranchSyncNotice(null)}
              className="opacity-70 hover:opacity-100"
              aria-label="Dismiss message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
        {/* Hero Banner */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="overflow-hidden rounded-2xl border border-[#1E325C]/15 bg-[#1E325C] text-white shadow-lg"
        >
          <div className="ww-ribbon-bar h-2 w-full" />
          <div className="flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5" /> Multi-School Network Command
              </span>
              <h2 className="ww-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                All Centennial Campuses in One Place
              </h2>
              <p className="text-sm leading-relaxed text-sky-100/90 sm:text-base">
                Monitor every preschool branch across India, check enrolment and staffing overview,
                and jump directly into any school&apos;s Principal or Teacher dashboard.
              </p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-center backdrop-blur-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                Active Branches
              </p>
              <p className="ww-display text-4xl font-bold text-white">
                {activeCampuses}
                <span className="text-lg text-amber-200">/{campuses.length}</span>
              </p>
              <p className="mt-0.5 text-xs text-sky-100">Centennial Discovery and Play Hub</p>
            </div>
          </div>
        </motion.section>

        {/* Network KPIs */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Schools",
              value: campuses.length,
              sub: `${activeCampuses} active · ${campuses.length - activeCampuses} upcoming`,
              icon: Building2,
              style: "border-t-4 border-t-[#1E325C] bg-sky-50/85",
              iconCls: "text-[#1E325C]",
            },
            {
              label: "Total Enrolled Children",
              value: totalStudents.toLocaleString("en-IN"),
              sub: "Live synced from connected branch DBs",
              icon: Users,
              style: "border-t-4 border-t-emerald-500 bg-emerald-50/85",
              iconCls: "text-emerald-700",
            },
            {
              label: "Total Educators",
              value: totalTeachers,
              sub: "Across active branches",
              icon: GraduationCap,
              style: "border-t-4 border-t-amber-500 bg-amber-50/85",
              iconCls: "text-amber-700",
            },
            {
              label: "Total Class Divisions",
              value: totalClasses,
              sub: "Toddler to Pre Primary",
              icon: Sparkles,
              style: "border-t-4 border-t-[#9B1C26] bg-rose-50/85",
              iconCls: "text-[#9B1C26]",
            },
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
                whileHover={{ y: -3 }}
                className={`ww-panel p-5 ${kpi.style}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-xs ${kpi.iconCls}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {kpi.sub}
                  </span>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-700">{kpi.label}</p>
                <p className="ww-display mt-1 text-3xl font-bold text-[#1E325C]">{kpi.value}</p>
              </motion.div>
            );
          })}
        </section>

        {/* Search & Filters */}
        <section className="ww-panel flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search school, city, state, or principal..."
              className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  regionFilter === region
                    ? "border-[#1E325C] bg-[#1E325C] text-white"
                    : "border-border bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | "Active" | "Upcoming")}
            className="h-10 rounded-xl border border-input bg-white px-3 text-xs font-bold text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Upcoming">Upcoming Only</option>
          </select>
        </section>

        {/* School Cards Grid */}
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((campus, idx) => (
            <motion.article
              key={campus.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.04, 0.35), duration: 0.3 }}
              whileHover={{ y: -4 }}
              className={`ww-panel flex flex-col overflow-hidden border-t-4 bg-white ${campus.accent}`}
            >
              <div className="relative aspect-16/9 w-full overflow-hidden bg-slate-100">
                <img
                  src={campus.photo}
                  alt={campus.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm ${
                    campus.status === "Active"
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-500 text-white"
                  }`}
                >
                  {campus.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-[#9B1C26]">
                    <MapPin className="h-3.5 w-3.5" /> {campus.city}, {campus.state}
                  </p>
                  <h3 className="ww-display mt-1 text-xl font-bold text-[#1E325C]">
                    {campus.name}
                  </h3>
                  <p className="text-xs font-medium text-slate-600">
                    {campus.wing} · {campus.stages}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Owner: <strong className="text-slate-800">{campus.principal}</strong>
                    {campus.ownerEmail ? ` · ${campus.ownerEmail}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        campus.db?.dbStatus === "synced"
                          ? "bg-emerald-100 text-emerald-800"
                          : campus.db?.dbStatus === "connected"
                            ? "bg-sky-100 text-sky-800"
                            : campus.db?.dbStatus === "error"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      <Database className="h-3 w-3" />
                      {campus.db?.dbStatus === "synced"
                        ? "Own DB Synced"
                        : campus.db?.dbStatus === "connected"
                          ? "DB Reachable (Run SQL)"
                          : campus.db?.dbStatus === "error"
                            ? "DB Check Needed"
                            : "Own DB Setup Pending"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                    <div>
                      <p className="ww-display text-lg font-bold text-[#1E325C]">{campus.students}</p>
                      <p className="text-[10px] font-semibold uppercase text-muted-foreground">Children</p>
                    </div>
                    <div>
                      <p className="ww-display text-lg font-bold text-emerald-700">{campus.teachers}</p>
                      <p className="text-[10px] font-semibold uppercase text-muted-foreground">Teachers</p>
                    </div>
                    <div>
                      <p className="ww-display text-lg font-bold text-amber-700">{campus.classes}</p>
                      <p className="text-[10px] font-semibold uppercase text-muted-foreground">Classes</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3.5">
                  <Button asChild size="sm" className="flex-1 rounded-xl">
                    <Link
                      href={`/owner?school=${encodeURIComponent(campus.name)}&branch=${encodeURIComponent(campus.slug)}&adminPreview=1`}
                    >
                      Open Dashboard <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => setGuideCampusId(campus.id)}
                  >
                    <Database className="h-3.5 w-3.5" /> DB Guide
                  </Button>
                  <Button asChild size="sm" variant="ghost" className="rounded-xl">
                    <Link
                      href={`/teacher?school=${encodeURIComponent(campus.name)}&branch=${encodeURIComponent(campus.slug)}&adminPreview=1`}
                    >
                      Teacher
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    aria-label={`Remove ${campus.name}`}
                    onClick={() => handleRemoveBranch(campus)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </motion.article>
          ))}
        </section>

        {filtered.length === 0 && (
          <div className="ww-panel p-10 text-center text-sm text-muted-foreground">
            {campuses.length === 0
              ? "No school branches added yet. Click + Add School Branch to register your first branch."
              : "No campuses match your search. Try resetting the city or status filter."}
          </div>
        )}
      </div>

      {/* Add School Branch Modal */}
      <AnimatePresence>
        {addOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Add new school branch"
            onClick={() => setAddOpen(false)}
          >
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => void handleAddBranch(e)}
              className="ww-panel w-full max-w-md overflow-hidden bg-white shadow-2xl"
            >
              <div className="ww-ribbon-bar h-1.5 w-full" />
              <div className="space-y-4 p-6">
                <div className="flex items-center justify-between">
                  <h3 className="ww-display text-xl font-bold text-[#1E325C]">
                    Add School Branch
                  </h3>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setAddOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <input
                  required
                  placeholder="Branch name (e.g. The Centennial Kids — Jaipur)"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="City"
                    value={branchCity}
                    onChange={(e) => setBranchCity(e.target.value)}
                    className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
                  />
                  <select
                    value={branchRegion}
                    onChange={(e) => setBranchRegion(e.target.value as NetworkCampus["region"])}
                    className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {REGIONS.filter((r) => r !== "All").map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Assigned Owner / Principal Name"
                    value={branchPrincipal}
                    onChange={(e) => setBranchPrincipal(e.target.value)}
                    className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
                  />
                  <select
                    value={branchStatus}
                    onChange={(e) => setBranchStatus(e.target.value as "Active" | "Upcoming")}
                    className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Upcoming">Upcoming</option>
                  </select>
                </div>
                <input
                  required
                  type="email"
                  placeholder="Assigned Owner Email (e.g. owner@branch.in)"
                  value={branchOwnerEmail}
                  onChange={(e) => setBranchOwnerEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                />
                <p className="rounded-lg bg-sky-50 px-3 py-2 text-[11px] text-[#1E325C]">
                  After creating this branch, the <strong>6-step Separate Database Setup Guide</strong> opens automatically so you &amp; the owner can launch and link their isolated Supabase project.
                </p>
                <Button disabled={addBusy} className="h-11 w-full rounded-xl">
                  <Plus className="h-4 w-4" />
                  {addBusy ? "Saving to database…" : "Create Branch & Open DB Guide"}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invite User / Main Admin Modal */}
      <AnimatePresence>
        {inviteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Invite user or main admin"
            onClick={() => setInviteOpen(false)}
          >
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => void handleInviteUser(e)}
              className="ww-panel w-full max-w-md overflow-hidden bg-white shadow-2xl"
            >
              <div className="ww-ribbon-bar h-1.5 w-full" />
              <div className="space-y-4 p-6">
                <div className="flex items-center justify-between">
                  <h3 className="ww-display flex items-center gap-2 text-xl font-bold text-[#1E325C]">
                    <UserPlus className="h-5 w-5 text-[#9B1C26]" /> Create / Invite User
                  </h3>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setInviteOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <input
                  required
                  placeholder="Full name"
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Email address"
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                />
                <select
                  value={invRole}
                  onChange={(e) => setInvRole(e.target.value as "central_admin" | "owner" | "teacher")}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="central_admin">Main Central Admin</option>
                  <option value="owner">Branch Owner / Principal</option>
                  <option value="teacher">Teacher</option>
                </select>
                {invRole !== "central_admin" && (
                  <select
                    value={invBranchSlug}
                    onChange={(e) => setInvBranchSlug(e.target.value)}
                    className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Default Branch (primary database)</option>
                    {campuses.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={invMode === "email_invite" ? "default" : "outline"}
                    onClick={() => setInvMode("email_invite")}
                  >
                    <Mail className="h-3.5 w-3.5" /> Email Setup Link
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={invMode === "set_password" ? "default" : "outline"}
                    onClick={() => setInvMode("set_password")}
                  >
                    <KeyRound className="h-3.5 w-3.5" /> Set Password Now
                  </Button>
                </div>
                {invMode === "set_password" && (
                  <input
                    required
                    type="password"
                    minLength={8}
                    placeholder="Initial password (min 8 characters)"
                    value={invPassword}
                    onChange={(e) => setInvPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  />
                )}
                <p className="rounded-lg bg-sky-50 px-3 py-2 text-[11px] text-[#1E325C]">
                  {invMode === "email_invite"
                    ? "Sends an email notification with a secure one-time link opening /auth/set-password."
                    : "Creates the user immediately with the password you choose. They can update it anytime at /auth/set-password."}
                </p>
                {invResult && (
                  <div
                    className={`space-y-2 rounded-lg border p-3 text-xs font-medium ${
                      invResult.ok
                        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                        : "border-amber-300 bg-amber-50 text-amber-950"
                    }`}
                  >
                    <p>{invResult.message}</p>
                    {invResult.actionLink && (
                      <div className="flex items-center gap-2 rounded bg-white p-2">
                        <input
                          readOnly
                          value={invResult.actionLink}
                          className="min-w-0 flex-1 bg-transparent font-mono text-[10px] text-slate-700 outline-none"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 shrink-0 px-2 text-[11px]"
                          onClick={() => {
                            void navigator.clipboard.writeText(invResult.actionLink ?? "");
                            setCopiedLink(true);
                            setTimeout(() => setCopiedLink(false), 1800);
                          }}
                        >
                          {copiedLink ? "Copied!" : "Copy Link"}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
                <Button disabled={invBusy} className="h-11 w-full rounded-xl">
                  {invBusy
                    ? "Processing…"
                    : invMode === "email_invite"
                      ? "Send Password Setup Email"
                      : "Create User with Password"}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Branch Separate-Database Setup Guide Modal */}
      {(() => {
        const activeGuide = campuses.find((c) => c.id === guideCampusId);
        if (!activeGuide) return null;
        return (
          <BranchDbGuideModal
            open={true}
            onClose={() => setGuideCampusId(null)}
            branchName={activeGuide.name}
            branchSlug={activeGuide.slug}
            ownerName={activeGuide.principal}
            ownerEmail={activeGuide.ownerEmail ?? `owner@${activeGuide.slug}.centennial.in`}
            connection={activeGuide.db ?? {}}
            onSaveConnection={(db, metrics) =>
              handleSaveDbConnection(activeGuide.id, db, metrics)
            }
          />
        );
      })()}
    </main>
  );
}
