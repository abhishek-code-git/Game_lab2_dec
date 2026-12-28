import { NextResponse } from "next/server";

type BranchMetrics = {
  active_students: number;
  active_teachers: number;
  classes_count: number;
  published_games: number;
  sessions_last_7d: number;
  observations_last_30d: number;
  reported_at?: string;
};

function isForbiddenHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }
  // Reject raw RFC1918 / link-local IPv4 ranges
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    const body = (await req.json()) as {
      supabaseUrl?: unknown;
      publishableKey?: unknown;
    };

    const rawUrl = typeof body.supabaseUrl === "string" ? body.supabaseUrl.trim().replace(/\/+$/, "") : "";
    const rawKey = typeof body.publishableKey === "string" ? body.publishableKey.trim() : "";

    if (!rawUrl || !rawKey) {
      return NextResponse.json(
        {
          reachable: false,
          schemaReady: false,
          message: "Please provide both the branch Supabase Project URL and Publishable Key.",
        },
        { status: 400 },
      );
    }

    // Never allow privileged secret keys in browser-submitted payloads
    if (rawKey.startsWith("sb_secret_")) {
      return NextResponse.json(
        {
          reachable: false,
          schemaReady: false,
          message: "Security block: Never enter a secret/service_role key here. Use the Publishable Key (sb_publishable_... or anon key).",
        },
        { status: 400 },
      );
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json(
        { reachable: false, schemaReady: false, message: "Invalid Supabase Project URL format." },
        { status: 400 },
      );
    }

    if (parsed.protocol !== "https:" || isForbiddenHost(parsed.hostname)) {
      return NextResponse.json(
        {
          reachable: false,
          schemaReady: false,
          message: "Only public HTTPS Supabase URLs (e.g. https://<ref>.supabase.co) are permitted.",
        },
        { status: 400 },
      );
    }

    const baseUrl = `${parsed.origin}`;
    const headers: Record<string, string> = {
      apikey: rawKey,
      "Content-Type": "application/json",
    };
    if (!rawKey.startsWith("sb_publishable_")) {
      headers["Authorization"] = `Bearer ${rawKey}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);

    try {
      const rpcRes = await fetch(`${baseUrl}/rest/v1/rpc/get_central_metrics_summary`, {
        method: "POST",
        headers,
        body: "{}",
        signal: controller.signal,
        cache: "no-store",
      });

      if (rpcRes.ok) {
        const data = (await rpcRes.json()) as Partial<BranchMetrics>;
        const metrics: BranchMetrics = {
          active_students: Number(data.active_students ?? 0),
          active_teachers: Number(data.active_teachers ?? 0),
          classes_count: Number(data.classes_count ?? 0),
          published_games: Number(data.published_games ?? 0),
          sessions_last_7d: Number(data.sessions_last_7d ?? 0),
          observations_last_30d: Number(data.observations_last_30d ?? 0),
          reported_at: typeof data.reported_at === "string" ? data.reported_at : new Date().toISOString(),
        };
        return NextResponse.json({
          reachable: true,
          schemaReady: true,
          metrics,
          checkedAt: new Date().toISOString(),
          message: "Connected! Aggregate metrics synced cleanly (zero child PII transferred).",
        });
      }

      if (rpcRes.status === 401 || rpcRes.status === 403) {
        return NextResponse.json({
          reachable: true,
          schemaReady: false,
          checkedAt: new Date().toISOString(),
          message: "Supabase project reached, but the Publishable Key was rejected. Please double-check Project Settings → API.",
        });
      }

      if (rpcRes.status === 404) {
        return NextResponse.json({
          reachable: true,
          schemaReady: false,
          checkedAt: new Date().toISOString(),
          message: "Database reachable! Run supabase/branch-school-schema.sql in its SQL Editor to enable aggregate KPI sync.",
        });
      }

      return NextResponse.json({
        reachable: true,
        schemaReady: false,
        checkedAt: new Date().toISOString(),
        message: `Database responded with HTTP ${rpcRes.status}. Verify branch schema SQL and RPC permissions.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "Connection timed out after 7 seconds. Check that the Supabase project is active."
          : "Could not reach the branch Supabase URL. Check the URL and network.";
      return NextResponse.json({
        reachable: false,
        schemaReady: false,
        checkedAt: new Date().toISOString(),
        message: msg,
      });
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return NextResponse.json(
      { reachable: false, schemaReady: false, message: "Malformed request payload." },
      { status: 400 },
    );
  }
}
