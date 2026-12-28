import "server-only";
import { type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import {
  createScopedAdminClient,
  createScopedUserClient,
  detectAnonKeyMistake,
  resolveBranchServerConfig,
  type ResolvedBranchConfig,
} from "@/lib/server-branch-resolver";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing server environment variable: ${name}`);
  return value;
}

let _admin: SupabaseClient<Database> | undefined;

/** Service-role client for the default Branch DB. Bypasses RLS — server-only. */
export function getSupabaseAdmin(): SupabaseClient<Database> {
  if (!_admin) {
    const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
    const serviceKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
    _admin = createScopedAdminClient(url, serviceKey);
  }
  return _admin;
}

/** Returns a service-role admin client scoped to the specific resolved branch DB. */
export function requireBranchAdmin(branch: ResolvedBranchConfig): SupabaseClient<Database> {
  if (!branch.supabaseUrl) {
    throw new Error(`Branch "${branch.name}" is missing its Supabase Project URL.`);
  }
  if (!branch.serviceRoleKey) {
    throw new Error(
      `Missing server env var ${branch.serviceRoleEnvVar} for branch "${branch.name}" (${branch.host}). Add ${branch.serviceRoleEnvVar}=<that-branch-sb_secret-key> to .env.local (or server hosting env) and restart the server.`,
    );
  }
  if (detectAnonKeyMistake(branch.serviceRoleKey)) {
    throw new Error(
      `${branch.serviceRoleEnvVar} is set to a public/anon key instead of a service_role/sb_secret key. Copy the secret key from ${branch.host}'s Supabase Dashboard → Settings → API Keys and restart the server.`,
    );
  }
  return createScopedAdminClient(branch.supabaseUrl, branch.serviceRoleKey);
}

/**
 * Verifies the caller's Supabase access token against the exact branch DB it belongs to
 * (supporting unlimited branches on one standard server) and returns a user-scoped client
 * (RLS enforced), userId, and resolved branch config.
 */
export async function requireSupabaseUser(
  accessToken: string | null | undefined,
  branchSlug?: string | undefined,
) {
  if (!accessToken || accessToken.split(".").length !== 3) {
    throw new Error("Unauthorized: sign in again.");
  }

  const branch = await resolveBranchServerConfig({ branchSlug, accessToken });
  if (!branch.supabaseUrl || !branch.publishableKey) {
    throw new Error(
      `Branch "${branch.name}" is missing its Supabase URL or publishable key in Central Admin network_schools.`,
    );
  }

  const supabase = createScopedUserClient(branch.supabaseUrl, branch.publishableKey, accessToken);
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error || !data?.user?.id) {
    throw new Error("Unauthorized: invalid token.");
  }
  return { supabase, userId: data.user.id, branch };
}
