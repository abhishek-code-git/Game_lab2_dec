"use client";

import { useEffect, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAppOrigin } from "@/lib/app-url";
import { setActiveBranchConfig, supabase, type ActiveBranchConfig } from "@/integrations/supabase/client";
import { OwlMark } from "@/components/wonder/shared";

export function SetPasswordPage(): ReactElement {
  const router = useRouter();
  const [hasSession, setHasSession] = useState(false);
  const [checking, setChecking] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [emailForLink, setEmailForLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [doneMessage, setDoneMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        // Match ?branch=<slug> (or user_metadata.branch_slug inside an implicit recovery hash)
        // so invite/reset links always open against that branch's own database.
        let hashAccessToken = "";
        let hashRefreshToken = "";
        if (typeof window !== "undefined") {
          const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
          hashAccessToken = hashParams.get("access_token") ?? "";
          hashRefreshToken = hashParams.get("refresh_token") ?? "";

          let branchSlug =
            new URLSearchParams(window.location.search).get("branch")?.trim().toLowerCase() ?? "";

          // Infer branch_slug from the recovery JWT payload if Supabase stripped query params.
          if (!branchSlug && hashAccessToken.split(".").length === 3) {
            try {
              const part = hashAccessToken.split(".")[1];
              if (part) {
                const payload = JSON.parse(
                  atob(part.replace(/-/g, "+").replace(/_/g, "/")),
                ) as { user_metadata?: { branch_slug?: unknown } };
                if (typeof payload.user_metadata?.branch_slug === "string") {
                  branchSlug = payload.user_metadata.branch_slug.trim().toLowerCase();
                }
              }
            } catch {
              // Ignore malformed token payload.
            }
          }

          if (branchSlug && branchSlug !== "default") {
            let matched: ActiveBranchConfig | undefined;
            try {
              const res = await fetch(`/api/branches?slug=${encodeURIComponent(branchSlug)}`);
              if (res.ok) {
                const payload = (await res.json()) as { branch?: ActiveBranchConfig | null };
                if (payload.branch?.slug && payload.branch.supabaseUrl && payload.branch.publishableKey) {
                  matched = payload.branch;
                }
              }
            } catch {
              // Ignore network error.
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
                  const local = parsed.find((c) => c.slug?.toLowerCase() === branchSlug);
                  if (local?.db?.supabaseUrl && local.db.publishableKey) {
                    matched = {
                      slug: local.slug ?? branchSlug,
                      name: local.name ?? branchSlug,
                      supabaseUrl: local.db.supabaseUrl,
                      publishableKey: local.db.publishableKey,
                    };
                  }
                }
              } catch {
                // Ignore storage error.
              }
            }
            setActiveBranchConfig(matched ?? null);
          } else {
            setActiveBranchConfig(null);
          }
        }

        // Explicitly hydrate Supabase session when arriving via #access_token=...&refresh_token=...
        if (hashAccessToken && hashRefreshToken) {
          const { data: setRes, error: setErr } = await supabase.auth.setSession({
            access_token: hashAccessToken,
            refresh_token: hashRefreshToken,
          });
          if (!setErr && setRes.session?.user && active) {
            setHasSession(true);
            setUserEmail(setRes.session.user.email ?? "");
            // Remove sensitive tokens from the URL bar once hydrated.
            window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
            return;
          }
        }

        const { data } = await supabase.auth.getSession();
        if (!active) return;
        if (data.session?.user) {
          setHasSession(true);
          setUserEmail(data.session.user.email ?? "");
        }
      } catch {
        // Ignore session check errors if env isn't ready yet.
      } finally {
        if (active) setChecking(false);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setHasSession(true);
        setUserEmail(session.user.email ?? "");
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleSetPassword(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");
    setDoneMessage("");
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please re-enter them carefully.");
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setDoneMessage("Your password has been saved! Taking you to your portal...");
      setTimeout(() => {
        router.push("/");
      }, 1400);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSendSetupLink(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");
    setDoneMessage("");
    const clean = emailForLink.trim().toLowerCase();
    if (!clean) return;
    setBusy(true);
    try {
      const resetOpts: { redirectTo?: string } = {};
      const origin = getAppOrigin();
      if (origin) {
        const branchSlug =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("branch")?.trim().toLowerCase()
            : "";
        const branchQuery =
          branchSlug && branchSlug !== "default" ? `?branch=${encodeURIComponent(branchSlug)}` : "";
        resetOpts.redirectTo = `${origin}/auth/set-password${branchQuery}`;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(clean, resetOpts);
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setDoneMessage(
        `We sent a password setup link to ${clean}. Open that email to choose your new password.`,
      );
      setEmailForLink("");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not send setup email.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ww-page flex min-h-screen items-center justify-center px-5 py-10">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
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
              <p className="text-[11px] font-semibold text-slate-500">
                Shriram Centennial Education Foundation
              </p>
            </div>
          </div>

          <div>
            <h2 className="ww-display flex items-center gap-2 text-2xl font-bold text-slate-900">
              <KeyRound className="h-5 w-5 text-[#9B1C26]" />
              {hasSession ? "Create Your Password" : "Request Password Setup Link"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasSession
                ? `Choose a secure password for ${userEmail || "your account"}.`
                : "Enter your invited email address and we will send you a secure one-time link to set or reset your password."}
            </p>
          </div>

          {checking ? (
            <p className="py-4 text-center text-sm text-muted-foreground">Checking your invite link…</p>
          ) : hasSession ? (
            <form onSubmit={(e) => void handleSetPassword(e)} className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                New password (min 8 characters)
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  autoComplete="new-password"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Confirm new password
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  autoComplete="new-password"
                />
              </label>
              {errorMessage && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {errorMessage}
                </p>
              )}
              {doneMessage && (
                <p role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {doneMessage}
                </p>
              )}
              <Button disabled={busy} className="h-11 w-full rounded-xl">
                {busy ? "Saving…" : "Save Password & Continue"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleSendSetupLink(e)} className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Email address
                <input
                  type="email"
                  required
                  placeholder="name@school.in"
                  value={emailForLink}
                  onChange={(e) => setEmailForLink(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  autoComplete="email"
                />
              </label>
              {errorMessage && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {errorMessage}
                </p>
              )}
              {doneMessage && (
                <p role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {doneMessage}
                </p>
              )}
              <Button disabled={busy} className="h-11 w-full rounded-xl">
                <Mail className="h-4 w-4" />
                {busy ? "Sending…" : "Send Password Setup Email"}
              </Button>
            </form>
          )}

          <div className="border-t border-border pt-3 text-center text-xs">
            <Link href="/" className="font-semibold text-[#1E325C] hover:underline">
              ← Back to Sign In
            </Link>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
