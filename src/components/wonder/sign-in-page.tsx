"use client";

import { useEffect, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "@/hooks/use-navigate";
import { ArrowRight, Brain, HeartHandshake, MessageCircle, Palette, Puzzle, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  setActiveBranchConfig,
  supabase,
  type ActiveBranchConfig,
} from "@/integrations/supabase/client";
import { getTimeGreeting, uiCopy } from "@/lib/i18n";
import { ensureDemoSeed } from "@/lib/teachers.functions";
import { OwlMark } from "@/components/wonder/shared";

const SKILL_BADGE_STYLES = [
  { icon: Brain, bg: "bg-sky-100", border: "border-sky-300", text: "text-sky-900", iconColor: "text-sky-600" },
  { icon: Puzzle, bg: "bg-emerald-100", border: "border-emerald-300", text: "text-emerald-900", iconColor: "text-emerald-600" },
  { icon: HeartHandshake, bg: "bg-rose-100", border: "border-rose-300", text: "text-rose-900", iconColor: "text-rose-600" },
  { icon: MessageCircle, bg: "bg-amber-100", border: "border-amber-300", text: "text-amber-900", iconColor: "text-amber-600" },
  { icon: Star, bg: "bg-violet-100", border: "border-violet-300", text: "text-violet-900", iconColor: "text-violet-600" },
  { icon: Palette, bg: "bg-orange-100", border: "border-orange-300", text: "text-orange-900", iconColor: "text-orange-600" },
] as const;

export function SignInPage(): ReactElement {
  const navigate = useNavigate();
  const runSeed = ensureDemoSeed;
  const [greeting, setGreeting] = useState<string>("Welcome");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedBranchSlug, setSelectedBranchSlug] = useState<string>("default");
  const [activeBranchName, setActiveBranchName] = useState<string>("");
  const [hasBranchParam, setHasBranchParam] = useState<boolean>(false);
  const [branchError, setBranchError] = useState<string>("");
  const t = uiCopy.en;

  useEffect(() => {
    let mounted = true;

    // If Supabase falls back to the Site URL (/) with an invite/recovery token hash,
    // forward immediately to /auth/set-password preserving both query and hash.
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      if (hash && /access_token=/i.test(hash) && /type=(recovery|invite|signup)/i.test(hash)) {
        window.location.replace(`/auth/set-password${window.location.search}${hash}`);
        return;
      }
    }

    const resolveUrlBranch = async () => {
      const params = new URLSearchParams(window.location.search);
      const urlBranch = params.get("branch")?.trim().toLowerCase() ?? "";
      setHasBranchParam(Boolean(urlBranch && urlBranch !== "default"));

      // No ?branch= parameter -> always connect to the Default Branch (hides all other branches).
      if (!urlBranch || urlBranch === "default") {
        setActiveBranchConfig(null);
        if (!mounted) return;
        setSelectedBranchSlug("default");
        setActiveBranchName("");
        setBranchError("");
        return;
      }

      // Single-branch lookup by URL slug only (never enumerates other schools).
      let matched: ActiveBranchConfig | null = null;
      try {
        const res = await fetch(`/api/branches?slug=${encodeURIComponent(urlBranch)}`);
        if (res.ok) {
          const data = (await res.json()) as { branch?: ActiveBranchConfig | null };
          if (data.branch?.slug && data.branch.supabaseUrl && data.branch.publishableKey) {
            matched = data.branch;
          }
        }
      } catch {
        // Fall through to local single-slug lookup.
      }

      if (!matched) {
        try {
          const raw = window.localStorage.getItem("centennial-network-campuses-v3");
          if (raw) {
            const parsed = JSON.parse(raw) as Array<{
              slug?: string;
              name?: string;
              db?: { supabaseUrl?: string; publishableKey?: string };
            }>;
            const local = parsed.find((c) => c.slug?.trim().toLowerCase() === urlBranch);
            const url = local?.db?.supabaseUrl?.trim().replace(/\/+$/, "") ?? "";
            const key = local?.db?.publishableKey?.trim() ?? "";
            if (local && /^https?:\/\//.test(url) && key.length > 10 && !key.startsWith("sb_secret_")) {
              matched = { slug: urlBranch, name: local.name ?? urlBranch, supabaseUrl: url, publishableKey: key };
            }
          }
        } catch {
          // Ignore storage errors.
        }
      }

      if (!mounted) return;
      if (matched) {
        setActiveBranchConfig(matched);
        setSelectedBranchSlug(matched.slug);
        setActiveBranchName(matched.name);
        setBranchError("");
      } else {
        setActiveBranchConfig(null);
        setSelectedBranchSlug("default");
        setActiveBranchName("");
        setBranchError("School link not recognized. Please open the official login link provided by your school.");
      }
    };

    void resolveUrlBranch();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const updateGreeting = () => {
      setGreeting(getTimeGreeting("en"));
    };
    updateGreeting();
    const timer = window.setInterval(updateGreeting, 60_000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const showDemo = process.env["NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS"] === "true";
    if (!showDemo) return;
    void (async () => {
      try {
        await runSeed();
      } catch {
        // Non-blocking: demo seeding is optional in local dev.
      }
    })();
  }, [runSeed]);

  async function submit(event: SyntheticEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error !== null) {
      if (/invalid login credentials/i.test(error.message)) {
        setMessage(
          "Invalid email or password. If you were invited by email link, open your setup link first (or ask your Principal/Owner for a new reset link).",
        );
      } else {
        setMessage(error.message);
      }
      setBusy(false);
      return;
    }
    if (data.user !== null) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_active")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profile?.is_active === false) {
        await supabase.auth.signOut();
        setMessage("This account is inactive. Please ask the school owner to reactivate it.");
        setBusy(false);
        return;
      }
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);
      if (rolesError !== null) {
        await supabase.auth.signOut();
        setMessage(`Could not read user_roles from database: ${rolesError.message}`);
        setBusy(false);
        return;
      }
      const normalizedRoles = (roles ?? []).map((item) => item.role.trim().toLowerCase());
      if (normalizedRoles.includes("owner") || normalizedRoles.includes("principal")) {
        await navigate({ to: "/owner" });
      } else if (normalizedRoles.includes("teacher")) {
        await navigate({ to: "/teacher" });
      } else {
        await supabase.auth.signOut();
        setMessage(
          `Signed in as ${data.user.email ?? "user"} (ID: ${data.user.id}), but no row was found in public.user_roles for this user ID in the connected Supabase database. Assign 'owner', 'principal', or 'teacher' in public.user_roles.`,
        );
      }
    }
    setBusy(false);
  }

  return (
    <main className="ww-page flex min-h-screen items-center px-5 py-10 lg:px-14">
      <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.08fr_.92fr] lg:items-center">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-xl"
        >
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border bg-white shadow-xs">
              <OwlMark className="h-14 w-14" />
            </div>
            <div>
              <p className="ww-display text-xl font-bold leading-tight text-[#1E325C] sm:text-2xl">
                {t.brand}
              </p>
              <p className="text-xs font-semibold tracking-wide text-slate-600">
                {t.foundation}
              </p>
            </div>
          </div>

          <p
            suppressHydrationWarning
            className="inline-flex items-center gap-2 rounded-full border border-[#1E325C]/15 bg-white px-3.5 py-1 text-xs font-bold text-[#1E325C] shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#9B1C26]" />
            {greeting}
          </p>

          <h1 className="ww-display mt-4 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
            {t.learningLab}
          </h1>

          <p className="mt-3 max-w-lg text-lg font-semibold text-[#9B1C26]">
            {t.subtitle}
          </p>

          <div className="relative mt-6">
            <div
              aria-hidden="true"
              className="absolute -bottom-2 -right-2 h-full w-full rounded-2xl bg-amber-300/60"
            />
            <div
              aria-hidden="true"
              className="absolute -left-2 -top-2 h-16 w-16 rounded-tl-2xl border-l-4 border-t-4 border-[#1E325C]"
            />
            <div className="relative overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md">
              <img
                src="/images/campus/concept-classroom.jpg"
                alt="The Centennial School recommended preschool classroom"
                className="aspect-16/9 w-full object-cover"
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {t.chips.map((item, idx) => {
              const style = SKILL_BADGE_STYLES[idx % SKILL_BADGE_STYLES.length] ?? SKILL_BADGE_STYLES[0];
              const Icon = style.icon;
              return (
                <motion.span
                  key={item}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * idx, duration: 0.25 }}
                  whileHover={{ y: -2 }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-bold shadow-xs ${style.bg} ${style.border} ${style.text}`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${style.iconColor}`} />
                  <span>{item}</span>
                </motion.span>
              );
            })}
          </div>

          <p className="mt-6 max-w-md text-xs font-medium text-slate-600">{t.safe}</p>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="ww-panel mx-auto w-full max-w-md overflow-hidden bg-white shadow-xl"
        >
          <div className="ww-ribbon-bar h-2 w-full" />
          <div className="p-7 sm:p-9">
            <div>
              <p className="text-sm font-bold text-[#1E325C]">{t.brand}</p>
              <p className="text-[11px] font-semibold text-slate-500">{t.foundation}</p>
              <p className="mt-0.5 text-xs font-semibold text-[#9B1C26]">{t.learningLab}</p>
              <h2 className="ww-display mt-3 text-3xl text-slate-900">
                {t.signIn}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{t.today}</p>
            </div>
            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                void submit(event);
              }}
            >
            {activeBranchName ? (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-[#1E325C]">
                {activeBranchName}
              </p>
            ) : null}
            {branchError ? (
              <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {branchError}
              </p>
            ) : null}
            <label className="block text-sm font-medium">
              {t.email}
              <input
                className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus:ring-2 focus:ring-ring"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
                required
                autoComplete="email"
              />
            </label>
            <label className="block text-sm font-medium">
              {t.password}
              <input
                className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus:ring-2 focus:ring-ring"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                required
                minLength={8}
                autoComplete="current-password"
              />
            </label>
            {message !== "" && (
              <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm text-foreground">
                {message}
              </p>
            )}
            <Button className="h-12 w-full text-base" disabled={busy}>
              {busy ? "…" : t.enter}
              <ArrowRight />
            </Button>
            <div className="text-right text-xs">
              <a
                href={
                  selectedBranchSlug !== "default"
                    ? `/auth/set-password?branch=${encodeURIComponent(selectedBranchSlug)}`
                    : "/auth/set-password"
                }
                className="font-semibold text-[#1E325C] hover:text-[#9B1C26] hover:underline"
              >
                Set or reset password?
              </a>
            </div>
          </form>

            {process.env["NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS"] === "true" && (
              <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs">
                <p className="font-semibold text-foreground">Demo accounts</p>
                <div className="mt-2 space-y-2 text-muted-foreground">
                  <div className="flex items-center justify-between gap-2">
                    <span>
                      Owner: <strong className="text-foreground">owner@wonderworld.demo</strong>
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        setEmail("owner@wonderworld.demo");
                        setPassword("WonderLab#2026!");
                      }}
                    >
                      Use
                    </Button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>
                      Teacher: <strong className="text-foreground">teacher@wonderworld.demo</strong>
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        setEmail("teacher@wonderworld.demo");
                        setPassword("WonderLab#2026!");
                      }}
                    >
                      Use
                    </Button>
                  </div>
                  <p>
                    Password: <strong className="text-foreground">WonderLab#2026!</strong>
                  </p>
                </div>
              </div>
            )}
            {!hasBranchParam && selectedBranchSlug === "default" && (
              <div className="mt-4 text-center text-xs">
                <a
                  href="/admin"
                  className="inline-flex items-center gap-1 font-bold text-[#1E325C] hover:text-[#9B1C26] hover:underline"
                >
                  Open Central Admin (All Schools) →
                </a>
              </div>
            )}
          </div>
        </motion.section>
      </div>
    </main>
  );
}