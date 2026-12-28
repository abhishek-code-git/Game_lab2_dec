import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CATALOG_DATA } from "@/lib/game-catalog-data";

/**
 * GET /api/master/games
 * Single Master Game Catalog endpoint served from the Main Admin Master DB.
 * Every branch app fetches published games from here so Main Admin updates
 * games ONCE and all schools receive them instantly — while every branch keeps
 * its own students, teachers, and sessions inside its isolated Academic DB.
 */
export async function GET(): Promise<NextResponse> {
  const masterUrl =
    process.env["CENTRAL_SUPABASE_URL"] ||
    process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"] ||
    process.env.NEXT_PUBLIC_SUPABASE_URL;
  const masterKey =
    process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_PUBLISHABLE_KEY"] ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (masterUrl && masterKey) {
    const client = createClient(masterUrl, masterKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Prefer dedicated master_games table on Central Admin DB
    const masterRes = await client
      .from("master_games")
      .select("id,slug,title_en,title_hi,topic,category,age_min,age_max,status,config,version,updated_at")
      .eq("status", "published")
      .order("age_min", { ascending: true });

    if (!masterRes.error && Array.isArray(masterRes.data) && masterRes.data.length > 0) {
      return NextResponse.json({
        source: "central_master_games",
        count: masterRes.data.length,
        games: masterRes.data,
      });
    }

    // Fallback to legacy `games` table in single-DB setups
    const legacyRes = await client
      .from("games")
      .select("*")
      .eq("status", "published")
      .order("age_min", { ascending: true });

    if (!legacyRes.error && Array.isArray(legacyRes.data) && legacyRes.data.length > 0) {
      return NextResponse.json({
        source: "default_games_table",
        count: legacyRes.data.length,
        games: legacyRes.data,
      });
    }
  }

  // Final resilient fallback so classroom games always stay playable
  return NextResponse.json({
    source: "bundled_catalog",
    count: CATALOG_DATA.length,
    games: CATALOG_DATA.map((entry) => ({
      id: entry.slug,
      slug: entry.slug,
      title_en: entry.en,
      title_hi: entry.hi,
      topic: entry.category,
      category: entry.category,
      age_min: entry.min,
      age_max: entry.max,
      status: "published",
      config: { themes: entry.themes, icon: entry.icon, featured: entry.featured },
    })),
  });
}
