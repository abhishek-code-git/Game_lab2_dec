import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing server environment variable: ${name}`);
  return value;
}

let _admin: SupabaseClient<Database> | undefined;

/** Service-role client. Bypasses RLS — only call from Server Actions / route handlers. */
export function getSupabaseAdmin(): SupabaseClient<Database> {
  if (!_admin) {
    _admin = createClient<Database>(
      requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
      requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
      { auth: { persistSession: false, autoRefreshToken: false, storage: undefined } },
    );
  }
  return _admin;
}

/**
 * Verifies the caller's Supabase access token and returns a client scoped to that user
 * (so RLS applies) together with the user id.
 */
export async function requireSupabaseUser(accessToken: string | null | undefined) {
  if (!accessToken || accessToken.split(".").length !== 3) {
    throw new Error("Unauthorized: sign in again.");
  }
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = requireEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const supabase = createClient<Database>(url, key, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
  const { data, error } = await supabase.auth.getClaims(accessToken);
  if (error || !data?.claims?.sub) throw new Error("Unauthorized: invalid token.");
  return { supabase, userId: data.claims.sub };
}
