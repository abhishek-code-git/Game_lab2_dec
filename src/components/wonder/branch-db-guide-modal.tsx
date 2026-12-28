"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildBranchLoginUrl, getAppOrigin } from "@/lib/app-url";
import { buildBranchSetupEmailPack } from "@/lib/branch-db";

export type BranchDbConnection = {
  supabaseUrl?: string | undefined;
  publishableKey?: string | undefined;
  portalUrl?: string | undefined;
  dbStatus?: "pending" | "connected" | "synced" | "error" | undefined;
  lastSyncedAt?: string | undefined;
  completedSteps?: string[] | undefined;
};

export type SyncedBranchMetrics = {
  active_students: number;
  active_teachers: number;
  classes_count: number;
  published_games: number;
  sessions_last_7d: number;
  observations_last_30d: number;
};

export function BranchDbGuideModal(props: {
  open: boolean;
  onClose: () => void;
  branchName: string;
  branchSlug: string;
  ownerName: string;
  ownerEmail: string;
  connection: BranchDbConnection;
  onSaveConnection: (next: BranchDbConnection, metrics?: SyncedBranchMetrics) => void;
}): ReactElement | null {
  const [url, setUrl] = useState(props.connection.supabaseUrl ?? "");
  const [pubKey, setPubKey] = useState(props.connection.publishableKey ?? "");
  const [portalUrl, setPortalUrl] = useState(
    props.connection.portalUrl ?? buildBranchLoginUrl(props.branchSlug),
  );
  const [stepsDone, setStepsDone] = useState<string[]>(props.connection.completedSteps ?? []);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    metrics?: SyncedBranchMetrics | undefined;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string>("");
  const [invitingOwner, setInvitingOwner] = useState(false);
  const [inviteStatus, setInviteStatus] = useState<{
    ok: boolean;
    message: string;
    actionLink?: string | undefined;
  } | null>(null);

  if (!props.open) return null;

  const branchEnvVarName = `BRANCH_${props.branchSlug
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")}_SERVICE_ROLE_KEY`;

  const envSnippet = `# Add this ONE server-only secret key on your single standard server (.env.local / hosting env)
# so Central Admin & this branch's Owner can invite/reset users directly from the app:
${branchEnvVarName}=<paste-sb_secret-key-from-this-branch-supabase>

# Public branch reference (automatically synced to Central Admin network_schools via Test & Sync)
# Branch URL: ${url.trim() || `https://${props.branchSlug}.supabase.co`}
# Publishable Key: ${pubKey.trim() || "<paste-branch-publishable-key>"}`;

  const ownerRoleSql = `-- Run inside ${props.branchName}'s Supabase SQL Editor after inviting ${props.ownerEmail}
insert into public.user_roles (user_id, role)
select id, 'owner' from auth.users where email = '${props.ownerEmail}'
on conflict (user_id, role) do nothing;

insert into public.profiles (id, display_name, is_active)
select id, '${props.ownerName.replace(/'/g, "''")}', true
from auth.users where email = '${props.ownerEmail}'
on conflict (id) do update set display_name = excluded.display_name;`;

  const STEPS = [
    {
      id: "step-project",
      title: `1. Create separate Supabase project for "${props.branchName}"`,
      detail: `Recommended project name: centennial-${props.branchSlug} · Region: Mumbai (ap-south-1).`,
    },
    {
      id: "step-schema",
      title: "2. Run supabase/branch-school-schema.sql in its SQL Editor",
      detail: "Creates isolated branch tables, enables strict RLS, and installs the aggregate-only get_central_metrics_summary() RPC.",
    },
    {
      id: "step-keys",
      title: "3. Copy Project URL & Publishable Key from Project Settings → API",
      detail: "Never paste secret/service_role keys into browser forms. Use sb_publishable_... or the public anon key.",
    },
    {
      id: "step-env",
      title: "4. Configure branch hosting environment variables",
      detail: "Deploy on the branch subdomain and paste the .env.local values below into your host.",
    },
    {
      id: "step-test",
      title: "5. Run Live Connection & Aggregate Sync Test below",
      detail: "Verifies HTTPS reachability and pulls zero-PII KPI counts directly into Central Admin.",
    },
    {
      id: "step-owner",
      title: `6. Invite assigned Owner (${props.ownerEmail}) & assign 'owner' role`,
      detail: "Go to Authentication → Users → Invite User, then run the Owner Role SQL snippet below.",
    },
  ] as const;

  function toggleStep(id: string) {
    const next = stepsDone.includes(id)
      ? stepsDone.filter((s) => s !== id)
      : [...stepsDone, id];
    setStepsDone(next);
    props.onSaveConnection({
      ...props.connection,
      supabaseUrl: url.trim(),
      publishableKey: pubKey.trim(),
      portalUrl: portalUrl.trim(),
      completedSteps: next,
    });
  }

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(""), 1800);
    } catch {
      // Clipboard unavailable.
    }
  }

  async function runConnectionTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/branch-health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supabaseUrl: url.trim(),
          publishableKey: pubKey.trim(),
        }),
      });
      const data = (await res.json()) as {
        reachable: boolean;
        schemaReady: boolean;
        message: string;
        metrics?: SyncedBranchMetrics;
        checkedAt?: string;
      };
      const isSynced = Boolean(data.reachable && data.schemaReady && data.metrics);
      const nextStatus: BranchDbConnection["dbStatus"] = isSynced
        ? "synced"
        : data.reachable
          ? "connected"
          : "error";

      setTestResult({
        ok: isSynced,
        message: data.message,
        metrics: data.metrics,
      });

      const nextSteps = isSynced
        ? Array.from(new Set([...stepsDone, "step-keys", "step-test"]))
        : stepsDone;
      setStepsDone(nextSteps);

      props.onSaveConnection(
        {
          supabaseUrl: url.trim(),
          publishableKey: pubKey.trim(),
          portalUrl: portalUrl.trim(),
          dbStatus: nextStatus,
          lastSyncedAt: data.checkedAt ?? new Date().toISOString(),
          completedSteps: nextSteps,
        },
        data.metrics,
      );
    } catch {
      setTestResult({
        ok: false,
        message: "Could not call /api/admin/branch-health. Check network and retry.",
      });
    } finally {
      setTesting(false);
    }
  }

  async function sendOwnerInviteEmail() {
    setInvitingOwner(true);
    setInviteStatus(null);
    try {
      const res = await fetch("/api/admin/invite-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: props.ownerEmail,
          displayName: props.ownerName,
          role: "owner",
          mode: "email_invite",
          branchSlug: props.branchSlug,
          branchName: props.branchName,
          targetSupabaseUrl: url.trim(),
          redirectOrigin: getAppOrigin(),
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string; actionLink?: string };
      setInviteStatus({ ok: Boolean(data.ok), message: data.message, actionLink: data.actionLink });
      if (data.ok) {
        const nextSteps = Array.from(new Set([...stepsDone, "step-owner"]));
        setStepsDone(nextSteps);
        props.onSaveConnection({
          ...props.connection,
          supabaseUrl: url.trim(),
          publishableKey: pubKey.trim(),
          portalUrl: portalUrl.trim(),
          completedSteps: nextSteps,
        });
      }
    } catch {
      setInviteStatus({ ok: false, message: "Could not reach /api/admin/invite-user." });
    } finally {
      setInvitingOwner(false);
    }
  }

  const emailPack = buildBranchSetupEmailPack({
    branchName: props.branchName,
    branchSlug: props.branchSlug,
    ownerName: props.ownerName,
    ownerEmail: props.ownerEmail,
    portalUrl: portalUrl.trim(),
    supabaseUrl: url.trim(),
    publishableKey: pubKey.trim(),
    origin: getAppOrigin() || undefined,
  });
  const mailtoHref = `mailto:${encodeURIComponent(props.ownerEmail)}?subject=${encodeURIComponent(emailPack.subject)}&body=${encodeURIComponent(emailPack.body)}`;

  const pct = Math.round((stepsDone.length / STEPS.length) * 100);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label={`Database setup guide for ${props.branchName}`}
        onClick={props.onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        >
          <div className="ww-ribbon-bar h-2 w-full shrink-0" />
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-6 py-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-0.5 text-[11px] font-bold text-[#1E325C]">
                <Database className="h-3.5 w-3.5" /> Database-per-Owner Setup Guide
              </span>
              <h3 className="ww-display mt-1.5 text-2xl font-bold text-[#1E325C]">
                {props.branchName}
              </h3>
              <p className="text-xs text-slate-600">
                Assigned Owner: <strong className="text-slate-900">{props.ownerName}</strong> ({props.ownerEmail}) · Setup progress:{" "}
                <strong className="text-emerald-700">{pct}%</strong>
              </p>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={props.onClose} aria-label="Close">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-5 overflow-y-auto px-6 py-5">
            {/* Security Note */}
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <p>
                <strong>Strict Data Isolation:</strong> All children&apos;s names, observations, and
                branch records stay solely inside this Owner&apos;s Supabase project. Central Admin
                reads <strong>aggregate counts only</strong> via{" "}
                <code className="rounded bg-white px-1 py-0.5">get_central_metrics_summary()</code>.
              </p>
            </div>

            {/* Direct Branch Login Link */}
            <section className="space-y-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs">
              <p className="font-bold text-[#1E325C]">
                Isolated Branch Login Link (share with this Owner &amp; Teachers)
              </p>
              <p className="text-slate-600">
                Opening this link automatically connects the browser to <strong>{props.branchName}&apos;s</strong>{" "}
                own database so logins never conflict with another branch.
              </p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={buildBranchLoginUrl(props.branchSlug)}
                  className="h-8 min-w-0 flex-1 rounded-lg border border-sky-300 bg-white px-2.5 font-mono text-[11px] text-slate-800"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 shrink-0"
                  onClick={() =>
                    void copyText("branch-login-url", buildBranchLoginUrl(props.branchSlug))
                  }
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedId === "branch-login-url" ? "Copied" : "Copy"}
                </Button>
              </div>
            </section>

            {/* Connection Details Form */}
            <section className="space-y-3 rounded-xl border border-border bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="ww-display text-base font-bold text-[#1E325C]">
                  Branch Database Connection Details
                </h4>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#9B1C26] hover:underline"
                >
                  Open Supabase Dashboard <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Branch Supabase Project URL
                  <input
                    type="url"
                    placeholder="https://xxxxx.supabase.co"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Branch Portal Subdomain (optional)
                  <input
                    type="url"
                    placeholder="https://your-production-domain.com/?branch=panipat"
                    value={portalUrl}
                    onChange={(e) => setPortalUrl(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold text-slate-700">
                Branch Publishable Key (public `sb_publishable_...` or `anon` key — never secret key)
                <input
                  type="text"
                  placeholder="sb_publishable_..."
                  value={pubKey}
                  onChange={(e) => setPubKey(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 font-mono text-xs"
                />
              </label>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  disabled={testing || !url.trim() || !pubKey.trim()}
                  onClick={() => void runConnectionTest()}
                >
                  {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Test Live Connection &amp; Sync Metrics
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="bg-white"
                  onClick={() =>
                    props.onSaveConnection({
                      ...props.connection,
                      supabaseUrl: url.trim(),
                      publishableKey: pubKey.trim(),
                      portalUrl: portalUrl.trim(),
                      completedSteps: stepsDone,
                    })
                  }
                >
                  Save Details
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={invitingOwner}
                  onClick={() => void sendOwnerInviteEmail()}
                >
                  {invitingOwner ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  Send Owner Invite Email
                </Button>
                <Button asChild type="button" size="sm" variant="outline" className="bg-white">
                  <a href={mailtoHref}>
                    <ExternalLink className="h-3.5 w-3.5" /> Email Full DB Setup Pack
                  </a>
                </Button>
              </div>

              {inviteStatus && (
                <div
                  className={`space-y-2 rounded-lg border p-3 text-xs font-medium ${
                    inviteStatus.ok
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-amber-300 bg-amber-50 text-amber-950"
                  }`}
                >
                  <p>{inviteStatus.message}</p>
                  {inviteStatus.actionLink && (
                    <div className="flex items-center gap-2 rounded bg-white p-2">
                      <input
                        readOnly
                        value={inviteStatus.actionLink}
                        className="min-w-0 flex-1 bg-transparent font-mono text-[10px] text-slate-700 outline-none"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 shrink-0 px-2 text-[11px]"
                        onClick={() => void copyText("invite-link", inviteStatus.actionLink ?? "")}
                      >
                        {copiedId === "invite-link" ? "Copied!" : "Copy Link"}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {testResult && (
                <div
                  className={`rounded-lg border p-3 text-xs ${
                    testResult.ok
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-amber-300 bg-amber-50 text-amber-950"
                  }`}
                >
                  <p className="font-bold">{testResult.message}</p>
                  {testResult.metrics && (
                    <p className="mt-1 font-medium">
                      Synced counts — Children: <strong>{testResult.metrics.active_students}</strong> ·
                      Teachers: <strong>{testResult.metrics.active_teachers}</strong> · Classes:{" "}
                      <strong>{testResult.metrics.classes_count}</strong> · Sessions (7d):{" "}
                      <strong>{testResult.metrics.sessions_last_7d}</strong>
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Step-by-Step Checklist */}
            <section className="space-y-2">
              <h4 className="ww-display text-base font-bold text-[#1E325C]">
                6-Step Setup Checklist for Owner &amp; IT Team
              </h4>
              <div className="space-y-2">
                {STEPS.map((st) => {
                  const done = stepsDone.includes(st.id);
                  return (
                    <label
                      key={st.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                        done ? "border-emerald-200 bg-emerald-50/60" : "border-border bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleStep(st.id)}
                        className="mt-1 h-4 w-4 accent-[#1E325C]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-bold ${done ? "text-emerald-900 line-through" : "text-slate-900"}`}>
                          {st.title}
                        </p>
                        <p className="text-xs text-slate-600">{st.detail}</p>
                      </div>
                      {done && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />}
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Ready-to-copy Snippets */}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-slate-900 p-3.5 text-slate-100">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-300">Branch .env.local</span>
                  <button
                    type="button"
                    onClick={() => void copyText("env", envSnippet)}
                    className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold hover:bg-white/20"
                  >
                    <Copy className="h-3 w-3" /> {copiedId === "env" ? "Copied!" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] text-slate-200">
                  {envSnippet}
                </pre>
              </div>

              <div className="rounded-xl border border-border bg-slate-900 p-3.5 text-slate-100">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300">Assign Owner Role SQL</span>
                  <button
                    type="button"
                    onClick={() => void copyText("sql", ownerRoleSql)}
                    className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold hover:bg-white/20"
                  >
                    <Copy className="h-3 w-3" /> {copiedId === "sql" ? "Copied!" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] text-slate-200">
                  {ownerRoleSql}
                </pre>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
