import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabase as branchSupabase } from "@/integrations/supabase/client";

/**
 * Dual-Database Client Architecture:
 *
 * 1) Branch Academic DB (`getBranchDb()`):
 *    Points at THIS school's dedicated Supabase project via:
 *      - NEXT_PUBLIC_SUPABASE_URL
 *      - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 *    Stores ONLY private academic/school data: students, teachers, classes,
 *    sessions, observations, portfolios, devices, announcements.
 *
 * 2) Main Admin Master DB (`getMasterDb()`):
 *    Points at the Central Admin Supabase project via:
 *      - NEXT_PUBLIC_CENTRAL_SUPABASE_URL
 *      - NEXT_PUBLIC_CENTRAL_SUPABASE_PUBLISHABLE_KEY
 *    Stores ALL master games (`master_games`), curriculum plans, and the
 *    central multi-school registry. Every branch reads games from here
 *    without duplicating the game catalog inside each branch DB.
 *
 *    When dedicated Central env vars are not set yet (single-DB dev mode),
 *    `getMasterDb()` falls back seamlessly to the active default DB client.
 */

function isOpaqueKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function makeFetch(apiKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (isOpaqueKey(apiKey) && headers.get("Authorization") === `Bearer ${apiKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", apiKey);
    return fetch(input, { ...init, headers });
  };
}

let _masterClient: SupabaseClient | null = null;

export function hasDedicatedMasterDb(): boolean {
  return Boolean(
    process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"] &&
      process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_PUBLISHABLE_KEY"],
  );
}

/** Returns the active Branch Academic DB client (isolated per school owner). */
export function getBranchDb(): SupabaseClient<Database> {
  return branchSupabase;
}

/** Returns the Main Admin Master DB client (read-only published games & curriculum). */
export function getMasterDb(): SupabaseClient {
  const centralUrl = process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"];
  const centralKey = process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_PUBLISHABLE_KEY"];
  if (!centralUrl || !centralKey) {
    return branchSupabase as unknown as SupabaseClient;
  }
  if (!_masterClient) {
    _masterClient = createClient(centralUrl, centralKey, {
      global: { fetch: makeFetch(centralKey) },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return _masterClient;
}
