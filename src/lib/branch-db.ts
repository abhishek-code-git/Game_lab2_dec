import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type BranchEnvConfig = {
  supabaseUrl: string;
  publishableKey: string;
};

/**
 * Returns the active Supabase database configuration for this deployment.
 * In a Database-per-Branch setup, each branch deployment points its own
 * NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY at that
 * owner's isolated Supabase project so all student data stays inside it.
 */
export function getActiveBranchEnv(): BranchEnvConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { supabaseUrl: url, publishableKey: key };
}

/**
 * Creates a fresh, isolated Supabase client targeting a specific branch's own database.
 * Uses only the public publishable key so Row Level Security (RLS) always applies.
 */
export function createBranchSupabaseClient(config: BranchEnvConfig): SupabaseClient<Database> {
  const isOpaque = config.publishableKey.startsWith("sb_publishable_");
  return createClient<Database>(config.supabaseUrl, config.publishableKey, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((value, key) => headers.set(key, value));
        }
        if (isOpaque && headers.get("Authorization") === `Bearer ${config.publishableKey}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", config.publishableKey);
        return fetch(input, { ...init, headers });
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Builds the complete shareable setup email text for a newly created branch owner
 * so they can configure their own isolated database and access all games & functions.
 */
export function buildBranchSetupEmailPack(params: {
  branchName: string;
  branchSlug: string;
  ownerName: string;
  ownerEmail: string;
  portalUrl?: string | undefined;
  supabaseUrl?: string | undefined;
  publishableKey?: string | undefined;
  origin?: string | undefined;
}): { subject: string; body: string } {
  const origin = (params.origin ?? process.env["NEXT_PUBLIC_APP_URL"] ?? "").trim().replace(/\/+$/, "");
  const portal =
    params.portalUrl?.trim() ||
    (origin ? `${origin}/?branch=${encodeURIComponent(params.branchSlug)}` : `/?branch=${encodeURIComponent(params.branchSlug)}`);
  const setPwUrl = params.origin ? `${params.origin}/auth/set-password` : `${portal}/auth/set-password`;
  const dbUrl = params.supabaseUrl?.trim() || `https://${params.branchSlug}.supabase.co`;
  const pubKey = params.publishableKey?.trim() || "<paste-your-publishable-key>";

  const subject = `Welcome to The Centennial School — Branch & Database Setup Guide (${params.branchName})`;
  const body = [
    `Dear ${params.ownerName},`,
    "",
    `Your branch "${params.branchName}" has been created on The Centennial School — Centennial Discovery and Play Hub.`,
    "All games, Teacher Dashboard, Principal Dashboard, Classroom Mode, and student data will run inside your own isolated Supabase database so your school's records stay private and fully under your control.",
    "",
    "STEP 1: Set your login password",
    `Open: ${setPwUrl}`,
    `Email: ${params.ownerEmail}`,
    "",
    "STEP 2: Create your branch Supabase database",
    "1. Go to https://supabase.com/dashboard -> New Project",
    `2. Name: centennial-${params.branchSlug} (Region: Mumbai ap-south-1)`,
    "3. Open SQL Editor and run: supabase/branch-school-schema.sql",
    "4. Copy Project URL and Publishable Key (Project Settings -> API)",
    "",
    "STEP 3: Connect your branch deployment (.env.local)",
    "# Your Branch Academic DB (students, teachers, classes, sessions)",
    `NEXT_PUBLIC_SUPABASE_URL=${dbUrl}`,
    `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${pubKey}`,
    "# Main Admin Master DB (read-only — automatically delivers all games & curriculum)",
    "NEXT_PUBLIC_CENTRAL_SUPABASE_URL=<central-admin-supabase-url>",
    "NEXT_PUBLIC_CENTRAL_SUPABASE_PUBLISHABLE_KEY=<central-admin-publishable-key>",
    "",
    "STEP 4: Share ONLY your Project URL + Publishable Key back with Central Admin",
    "(Never share your service_role / secret key.)",
    "",
    "Warm regards,",
    "The Centennial School — Shriram Centennial Education Foundation",
    "Central Admin Team",
  ].join("\n");

  return { subject, body };
}
