import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function isOpaqueKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

export function detectAnonKeyMistake(key: string): boolean {
  if (key.startsWith("sb_publishable_")) return true;
  if (key.startsWith("eyJ")) {
    const parts = key.split(".");
    if (parts.length === 3 && parts[1]) {
      try {
        const parsed = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
          role?: unknown;
        };
        if (parsed.role === "anon") return true;
      } catch {
        // Not a readable JWT; let Supabase validate it.
      }
    }
  }
  return false;
}

export function createServerKeyFetch(apiKey: string): typeof fetch {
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

/**
 * Normalizes a branch slug to its server-only secret env variable name.
 * Example: "panipat-tdi" -> "BRANCH_PANIPAT_TDI_SERVICE_ROLE_KEY"
 */
export function toBranchEnvVarName(slug: string): string {
  const normalized = slug
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `BRANCH_${normalized || "DEFAULT"}_SERVICE_ROLE_KEY`;
}

function safeHost(url: string): string {
  try {
    return url ? new URL(url).hostname.toLowerCase() : "";
  } catch {
    return "";
  }
}

function getCentralAdminClient(): SupabaseClient | null {
  const url =
    process.env["CENTRAL_SUPABASE_URL"] || process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"];
  const key =
    process.env["CENTRAL_SUPABASE_SERVICE_ROLE_KEY"] ||
    process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  return createClient(url, key, {
    global: { fetch: createServerKeyFetch(key) },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

export type ResolvedBranchConfig = {
  slug: string;
  name: string;
  supabaseUrl: string;
  host: string;
  publishableKey: string;
  serviceRoleKey: string | null;
  serviceRoleEnvVar: string;
};

/**
 * Resolves ANY registered branch's Supabase project on this ONE standard server.
 *
 * Security model:
 * - Public connection info (`supabaseUrl`, `publishableKey`) is read from Central Admin's
 *   `network_schools` registry (or `.env.local` for the default branch).
 * - Secret `service_role` / `sb_secret_` keys are read ONLY from server environment vars:
 *     1) `BRANCH_<SLUG>_SERVICE_ROLE_KEY` (per-branch secret key)
 *     2) `SUPABASE_SERVICE_ROLE_KEY` (fallback ONLY when host matches NEXT_PUBLIC_SUPABASE_URL)
 * - No secret key is ever stored in the browser or inside any database table.
 */
export async function resolveBranchServerConfig(opts: {
  branchSlug?: string | undefined;
  targetSupabaseUrl?: string | undefined;
  accessToken?: string | null | undefined;
}): Promise<ResolvedBranchConfig> {
  const envDefaultUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const envDefaultPubKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  const envDefaultServiceKey = (process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "").trim();
  const envDefaultHost = safeHost(envDefaultUrl);

  const requestedSlug = (opts.branchSlug ?? "").trim().toLowerCase();
  const requestedUrl = (opts.targetSupabaseUrl ?? "").trim().replace(/\/+$/, "");
  let tokenHost = "";
  if (opts.accessToken && opts.accessToken.split(".").length === 3) {
    try {
      const part = opts.accessToken.split(".")[1];
      if (part) {
        const parsed = JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as {
          iss?: unknown;
        };
        if (typeof parsed.iss === "string") tokenHost = safeHost(parsed.iss);
      }
    } catch {
      // Ignore malformed token here; auth.getUser() will reject it.
    }
  }

  let slug = requestedSlug && requestedSlug !== "default" ? requestedSlug : "default";
  let name = slug === "default" ? "Default Branch" : slug;
  let supabaseUrl = requestedUrl || envDefaultUrl;
  let publishableKey = envDefaultPubKey;

  // Lookup public branch info in Central Admin's network_schools registry when needed.
  const central = getCentralAdminClient();
  if (central && (slug !== "default" || requestedUrl || (tokenHost && tokenHost !== envDefaultHost))) {
    try {
      const { data } = await central
        .from("network_schools")
        .select("slug,name,branch_supabase_url,branch_publishable_key")
        .not("branch_supabase_url", "is", null)
        .not("branch_publishable_key", "is", null);

      const rows = (data ?? []) as Array<{
        slug?: string | null;
        name?: string | null;
        branch_supabase_url?: string | null;
        branch_publishable_key?: string | null;
      }>;

      const wantedHost = safeHost(requestedUrl) || tokenHost;
      const matched =
        (slug !== "default"
          ? rows.find((r) => (r.slug ?? "").trim().toLowerCase() === slug)
          : undefined) ??
        (wantedHost
          ? rows.find((r) => safeHost(r.branch_supabase_url ?? "") === wantedHost)
          : undefined);

      if (matched?.branch_supabase_url && matched.branch_publishable_key) {
        slug = (matched.slug ?? slug).trim().toLowerCase();
        name = (matched.name ?? name).trim();
        supabaseUrl = matched.branch_supabase_url.trim().replace(/\/+$/, "");
        publishableKey = matched.branch_publishable_key.trim();
      }
    } catch {
      // Fall back to explicit requestedUrl / default env values.
    }
  }

  const targetHost = safeHost(supabaseUrl);
  const perBranchEnvVar = slug !== "default" ? toBranchEnvVarName(slug) : "SUPABASE_SERVICE_ROLE_KEY";
  const perBranchKey = slug !== "default" ? (process.env[perBranchEnvVar] ?? "").trim() : "";

  let serviceRoleKey: string | null = null;
  let serviceRoleEnvVar = perBranchEnvVar;

  if (perBranchKey) {
    serviceRoleKey = perBranchKey;
    serviceRoleEnvVar = perBranchEnvVar;
  } else if (targetHost && envDefaultHost && targetHost === envDefaultHost && envDefaultServiceKey) {
    serviceRoleKey = envDefaultServiceKey;
    serviceRoleEnvVar = "SUPABASE_SERVICE_ROLE_KEY";
  }

  return {
    slug,
    name,
    supabaseUrl,
    host: targetHost,
    publishableKey,
    serviceRoleKey,
    serviceRoleEnvVar,
  };
}

export function createScopedAdminClient(
  supabaseUrl: string,
  serviceRoleKey: string,
): SupabaseClient<Database> {
  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    global: { fetch: createServerKeyFetch(serviceRoleKey) },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

export function createScopedUserClient(
  supabaseUrl: string,
  publishableKey: string,
  accessToken: string,
): SupabaseClient<Database> {
  return createClient<Database>(supabaseUrl, publishableKey, {
    global: {
      fetch: createServerKeyFetch(publishableKey),
      headers: { Authorization: `Bearer ${accessToken}` },
    },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}
