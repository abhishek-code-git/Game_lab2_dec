import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

export type ActiveBranchConfig = {
  slug: string;
  name: string;
  supabaseUrl: string;
  publishableKey: string;
};

export const ACTIVE_BRANCH_STORAGE_KEY = "centennial-active-branch-db";

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

// New Supabase API keys are opaque strings, not bearer JWTs, so they must only go in `apikey`.
function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

export function getDefaultBranchEnv(): { supabaseUrl: string; publishableKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { supabaseUrl: normalizeUrl(url), publishableKey: key.trim() };
}

export function getActiveBranchConfig(): ActiveBranchConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_BRANCH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveBranchConfig>;
    if (
      typeof parsed.supabaseUrl === "string" &&
      /^https?:\/\//.test(parsed.supabaseUrl) &&
      typeof parsed.publishableKey === "string" &&
      parsed.publishableKey.trim().length > 10 &&
      !parsed.publishableKey.trim().startsWith("sb_secret_")
    ) {
      return {
        slug: typeof parsed.slug === "string" && parsed.slug ? parsed.slug : "custom",
        name: typeof parsed.name === "string" && parsed.name ? parsed.name : "Branch Database",
        supabaseUrl: normalizeUrl(parsed.supabaseUrl),
        publishableKey: parsed.publishableKey.trim(),
      };
    }
  } catch {
    // Ignore malformed localStorage state.
  }
  return null;
}

export function setActiveBranchConfig(config: ActiveBranchConfig | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!config) {
      window.localStorage.removeItem(ACTIVE_BRANCH_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        ACTIVE_BRANCH_STORAGE_KEY,
        JSON.stringify({
          slug: config.slug,
          name: config.name,
          supabaseUrl: normalizeUrl(config.supabaseUrl),
          publishableKey: config.publishableKey.trim(),
        }),
      );
    }
  } catch {
    // Ignore storage errors.
  }
}

export function getActiveBranchHost(): string {
  const active = getActiveBranchConfig();
  const url = active?.supabaseUrl ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  try {
    return url ? new URL(url).hostname : "";
  } catch {
    return url;
  }
}

const _clients = new Map<string, SupabaseClient<Database>>();

function getOrCreateClient(
  url: string,
  key: string,
  storageKey?: string,
): SupabaseClient<Database> {
  const cacheKey = `${normalizeUrl(url)}::${key}::${storageKey ?? "default"}`;
  const existing = _clients.get(cacheKey);
  if (existing) return existing;

  const authOptions: {
    persistSession: boolean;
    autoRefreshToken: boolean;
    storageKey?: string;
  } = {
    persistSession: typeof window !== "undefined",
    autoRefreshToken: typeof window !== "undefined",
  };
  if (storageKey) {
    authOptions.storageKey = storageKey;
  }

  const client = createClient<Database>(normalizeUrl(url), key, {
    global: { fetch: createSupabaseFetch(key) },
    auth: authOptions,
  });
  _clients.set(cacheKey, client);
  return client;
}

function resolveActiveClient(): SupabaseClient<Database> {
  const active = getActiveBranchConfig();
  if (active) {
    // Isolated auth storageKey per branch ensures Branch A and Branch B sessions never collide.
    const safeSlug = active.slug.toLowerCase().replace(/[^a-z0-9_-]/g, "-") || "branch";
    return getOrCreateClient(
      active.supabaseUrl,
      active.publishableKey,
      `sb-branch-${safeSlug}-auth-token`,
    );
  }

  // NEXT_PUBLIC_* values are inlined at build time and must be referenced literally.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    const missing = [
      ...(!url ? ["NEXT_PUBLIC_SUPABASE_URL"] : []),
      ...(!key ? ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] : []),
    ];
    throw new Error(`Missing Supabase environment variable(s): ${missing.join(", ")}.`);
  }
  return getOrCreateClient(url, key);
}

// Lazy dynamic Proxy: routes every query & auth call to the currently selected Branch DB
// without mixing sessions or data across individual branch databases.
export const supabase = new Proxy({} as SupabaseClient<Database>, {
  get(_, prop, receiver) {
    const client = resolveActiveClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
