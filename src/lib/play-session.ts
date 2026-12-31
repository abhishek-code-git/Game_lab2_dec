import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";

export type PlayLanguage = "en" | "hi";
export type PlayAgeGroup = "2-3" | "3-4" | "4-6";
export type PlayMode = "solo" | "pairs" | "teacher_led";
type SessionInsert = Database["public"]["Tables"]["sessions"]["Insert"];
type ResponseInsert = Database["public"]["Tables"]["responses"]["Insert"];
type GameConfig = NonNullable<Json>;
type PendingResponse = {
  id: string;
  session_id: string;
  student_id: string | null;
  task_index: number;
  attempts: number;
  correct: boolean;
  time_ms: number;
  skill_tag: string;
  skill_domain: string | null;
  metrics: NonNullable<Json>;
};
type ClassRow = Database["public"]["Tables"]["classes"]["Row"];
type GameRow = Database["public"]["Tables"]["games"]["Row"];

export type PlayClassOption = Pick<ClassRow, "id" | "name" | "age_group">;
export type PlayGameOption = Pick<
  GameRow,
  "id" | "slug" | "title_en" | "title_hi" | "est_minutes" | "offline_capable" | "config"
>;
export type OfflinePlayCatalog = {
  classes: Array<PlayClassOption>;
  games: Array<PlayGameOption>;
};
export type PlaySessionSnapshot = {
  id: string;
  class_id: string;
  completed: boolean;
  ended_at: string | null;
  game_id: string;
  game_slug: string;
  game_config: Json;
  age_group: PlayAgeGroup;
  language: PlayLanguage;
  mode: PlayMode;
  paused_total_ms: number;
  pin_hash: string | null;
  focus_student_id: string | null;
  student_ids: Array<string>;
  started_at: string;
  status: "live" | "paused" | "ended";
  teacher_id: string;
};

type SessionEnd = { id: string; completed: boolean; ended_at: string };
type PublishedGameOption = Omit<PlayGameOption, "offline_capable" | "config"> & {
  status: string;
  offline_capable?: boolean;
  config?: GameConfig;
};

const ACTIVE_KEY = "wonder-world-active-session-v2";
const LEGACY_ACTIVE_KEY = "wonder-world-active-session-v1";
const PENDING_SESSIONS_KEY = "wonder-world-pending-session-writes-v2";
const LEGACY_PENDING_SESSIONS_KEY = "wonder-world-pending-session-writes-v1";
const PENDING_RESPONSES_KEY = "wonder-world-pending-responses-v1";
const PENDING_END_KEY = "wonder-world-pending-end-v1";

const jsonSchema: z.ZodType<Json> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonSchema),
    z.record(z.string(), jsonSchema),
  ]),
);
const gameConfigSchema: z.ZodType<GameConfig> = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(jsonSchema),
  z.record(z.string(), jsonSchema),
]);

const playSessionSnapshotSchema: z.ZodType<PlaySessionSnapshot> = z.object({
  id: z.string().min(1),
  class_id: z.string().min(1),
  completed: z.boolean().default(false),
  ended_at: z.string().nullable().default(null),
  game_id: z.string().min(1),
  game_slug: z.string(),
  game_config: jsonSchema.default({}),
  age_group: z.enum(["2-3", "3-4", "4-6"]),
  language: z.enum(["en", "hi"]),
  mode: z.enum(["solo", "pairs", "teacher_led"]).default("teacher_led"),
  paused_total_ms: z.number().default(0),
  pin_hash: z.string().nullable().default(null),
  focus_student_id: z.string().min(1).nullable().default(null),
  student_ids: z.array(z.string().min(1)).default([]),
  started_at: z.string(),
  status: z.enum(["live", "paused", "ended"]),
  teacher_id: z.string().min(1),
});

const playClassOptionSchema: z.ZodType<PlayClassOption> = z.object({
  id: z.string(),
  name: z.string(),
  age_group: z.string(),
});

const playGameOptionSchema: z.ZodType<PlayGameOption> = z.object({
  id: z.string(),
  slug: z.string(),
  title_en: z.string(),
  title_hi: z.string(),
  est_minutes: z.number(),
  offline_capable: z.boolean(),
  config: gameConfigSchema,
});

const offlineCatalogSchema: z.ZodType<OfflinePlayCatalog> = z.object({
  classes: z.array(playClassOptionSchema),
  games: z.array(playGameOptionSchema),
});

const pendingResponseSchema: z.ZodType<PendingResponse> = z.object({
  id: z.string().uuid(),
  session_id: z.string().uuid(),
  student_id: z.string().uuid().nullable(),
  task_index: z.number().int().nonnegative(),
  attempts: z.number().int().positive(),
  correct: z.boolean(),
  time_ms: z.number().int().nonnegative(),
  skill_tag: z.string().min(1),
  skill_domain: z.string().nullable().default(null),
  metrics: gameConfigSchema.default({}),
});

const pendingResponsesSchema: z.ZodType<Array<PendingResponse>> = z.array(pendingResponseSchema);
const sessionEndSchema: z.ZodType<SessionEnd> = z.object({
  id: z.string().uuid(),
  completed: z.boolean(),
  ended_at: z.string(),
});
const pendingSessionEndSchema: z.ZodType<SessionEnd> = z.union([
  z.string().uuid().transform((id): SessionEnd => ({
    id,
    completed: true,
    ended_at: new Date().toISOString(),
  })),
  sessionEndSchema,
]);

function catalogKey(userId: string): string {
  return `wonder-world-play-catalog-v2-${userId}`;
}

function browserStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function emptyOfflinePlayCatalog(): OfflinePlayCatalog {
  return { classes: [], games: [] };
}

function readPendingStarts(): Array<PlaySessionSnapshot> {
  const storage = browserStorage();
  if (storage === null) {
    return [];
  }
  try {
    const stored = storage.getItem(PENDING_SESSIONS_KEY) ?? storage.getItem(LEGACY_PENDING_SESSIONS_KEY) ?? "[]";
    const parsed = z.array(playSessionSnapshotSchema).safeParse(JSON.parse(stored));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function writePendingStarts(rows: Array<PlaySessionSnapshot>): void {
  browserStorage()?.setItem(PENDING_SESSIONS_KEY, JSON.stringify(rows));
}

export function readPendingPlaySessionWrites(): Array<PlaySessionSnapshot> {
  return readPendingStarts();
}

export function createPlaySessionSnapshot(input: {
  id: string;
  classId: string;
  gameId: string;
  gameSlug: string;
  gameConfig?: Json;
  ageGroup: PlayAgeGroup;
  language: PlayLanguage;
  mode?: PlayMode;
  pinHash?: string | null;
  focusStudentId?: string | null;
  studentIds?: Array<string>;
  teacherId: string;
  startedAt: string;
}): PlaySessionSnapshot {
  return {
    id: input.id,
    class_id: input.classId,
    completed: false,
    ended_at: null,
    game_id: input.gameId,
    game_slug: input.gameSlug,
    game_config: input.gameConfig ?? {},
    age_group: input.ageGroup,
    language: input.language,
    mode: input.mode ?? "teacher_led",
    paused_total_ms: 0,
    pin_hash: input.pinHash ?? null,
    focus_student_id: input.focusStudentId ?? null,
    student_ids: input.studentIds ?? [],
    started_at: input.startedAt,
    status: "live",
    teacher_id: input.teacherId,
  };
}

export function saveActivePlaySession(snapshot: PlaySessionSnapshot): void {
  browserStorage()?.setItem(ACTIVE_KEY, JSON.stringify(snapshot));
}

export function readActivePlaySession(): PlaySessionSnapshot | null {
  const storage = browserStorage();
  if (storage === null) {
    return null;
  }
  try {
    const stored = storage.getItem(ACTIVE_KEY) ?? storage.getItem(LEGACY_ACTIVE_KEY) ?? "null";
    const parsed = playSessionSnapshotSchema.safeParse(JSON.parse(stored));
    return parsed.success && parsed.data.status !== "ended" ? parsed.data : null;
  } catch {
    return null;
  }
}

export function clearActivePlaySession(): void {
  const storage = browserStorage();
  storage?.removeItem(ACTIVE_KEY);
  storage?.removeItem(LEGACY_ACTIVE_KEY);
}

export function responseIdForTask(sessionId: string, taskIndex: number, studentId: string | null): string {
  const storage = browserStorage();
  const key = `wonder-world-response-id-v1-${sessionId}-${studentId ?? "group"}-${taskIndex}`;
  const existing = storage?.getItem(key) ?? null;
  if (existing !== null && z.string().uuid().safeParse(existing).success) {
    return existing;
  }
  const id = crypto.randomUUID();
  storage?.setItem(key, id);
  return id;
}

export function saveOfflinePlayCatalog(
  userId: string,
  classes: Array<PlayClassOption>,
  games: Array<PublishedGameOption>,
): void {
  const publishedOfflineGames = games.flatMap((game) =>
    game.status === "published" && game.offline_capable !== false
      ? [{
          id: game.id,
          slug: game.slug,
          title_en: game.title_en,
          title_hi: game.title_hi,
          est_minutes: game.est_minutes,
          offline_capable: true,
          config: game.config ?? {},
        }]
      : [],
  );
  browserStorage()?.setItem(
    catalogKey(userId),
    JSON.stringify({ classes, games: publishedOfflineGames }),
  );
}

export function readOfflinePlayCatalog(userId: string): OfflinePlayCatalog {
  const storage = browserStorage();
  if (storage === null) {
    return emptyOfflinePlayCatalog();
  }
  try {
    const parsed = offlineCatalogSchema.safeParse(
      JSON.parse(storage.getItem(catalogKey(userId)) ?? "null"),
    );
    return parsed.success ? parsed.data : emptyOfflinePlayCatalog();
  } catch {
    return emptyOfflinePlayCatalog();
  }
}

export function queuePlaySessionWrite(snapshot: PlaySessionSnapshot): void {
  const rows = readPendingStarts();
  const existingIndex = rows.findIndex((row) => row.id === snapshot.id);
  if (existingIndex < 0) {
    rows.push(snapshot);
  } else {
    rows[existingIndex] = snapshot;
  }
  writePendingStarts(rows);
  saveActivePlaySession(snapshot);
}

export function queuePlayResponse(response: ResponseInsert): void {
  const storage = browserStorage();
  if (storage === null) {
    return;
  }
  const parsedResponse = pendingResponseSchema.safeParse({
    id: response.id ?? crypto.randomUUID(),
    session_id: response.session_id,
    student_id: response.student_id ?? null,
    task_index: response.task_index,
    attempts: response.attempts ?? 1,
    correct: response.correct ?? false,
    time_ms: response.time_ms ?? 0,
    skill_tag: response.skill_tag,
    skill_domain: response.skill_domain ?? null,
    metrics: response.metrics ?? {},
  });
  if (!parsedResponse.success) {
    return;
  }
  try {
    const parsedRows = pendingResponsesSchema.safeParse(
      JSON.parse(storage.getItem(PENDING_RESPONSES_KEY) ?? "[]"),
    );
    const rows = parsedRows.success ? parsedRows.data : [];
    const pending = rows.filter((row) => row.id !== parsedResponse.data.id);
    pending.push(parsedResponse.data);
    storage.setItem(PENDING_RESPONSES_KEY, JSON.stringify(pending));
  } catch {
    storage.setItem(PENDING_RESPONSES_KEY, JSON.stringify([parsedResponse.data]));
  }
}

export function queuePlaySessionEnd(end: SessionEnd): void {
  browserStorage()?.setItem(PENDING_END_KEY, JSON.stringify(end));
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_RE.test(value.trim());
}

function getPgErrorCode(error: { code?: string; message?: string } | null): string {
  return String(error?.code ?? "");
}

function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  const code = getPgErrorCode(error);
  const msg = String(error?.message ?? "").toLowerCase();
  return (
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("could not find") ||
    msg.includes("column") && msg.includes("does not exist")
  );
}

function isGameFkOrUuidError(error: { code?: string; message?: string } | null): boolean {
  const code = getPgErrorCode(error);
  const msg = String(error?.message ?? "").toLowerCase();
  return (
    code === "23503" ||
    code === "22P02" ||
    msg.includes("game_id") ||
    msg.includes("foreign key") ||
    msg.includes("invalid input syntax for type uuid")
  );
}

async function resolveBranchGameId(
  preferredId: string | null | undefined,
  gameSlug: string | null | undefined,
): Promise<{ gameId: string | null; fallbackSlug: string | null }> {
  const slug = gameSlug?.trim() || null;
  // 1. If we already have a slug, prefer checking branch `public.games` by slug so
  //    we match the branch DB FK even when catalog came from Central `master_games`.
  if (slug) {
    try {
      const { data: bySlug } = await supabase
        .from("games")
        .select("id")
        .eq("slug", slug)
        .limit(1)
        .maybeSingle();
      if (bySlug?.id && isUuid(bySlug.id)) {
        return { gameId: bySlug.id, fallbackSlug: slug };
      }
    } catch {
      // Ignore lookup failures and fall back below.
    }
  }
  // 2. If preferredId is a valid UUID, try it directly.
  if (isUuid(preferredId)) {
    return { gameId: preferredId, fallbackSlug: slug };
  }
  // 3. Otherwise leave null first (caller can try any branch game if game_id is NOT NULL).
  return { gameId: null, fallbackSlug: slug };
}

async function findAnyBranchGameId(): Promise<string | null> {
  try {
    const { data } = await supabase.from("games").select("id").limit(1).maybeSingle();
    return data?.id && isUuid(data.id) ? data.id : null;
  } catch {
    return null;
  }
}

export type UpsertSessionInput = {
  id: string;
  class_id: string;
  teacher_id: string;
  game_id?: string | null;
  game_slug?: string | null;
  language?: PlayLanguage;
  mode?: PlayMode;
  started_at: string;
  ended_at?: string | null;
  completed?: boolean;
  status?: "live" | "paused" | "ended";
  paused_total_ms?: number;
  student_ids?: Array<string>;
};

/**
 * Schema- and FK-resilient session writer.
 * Works across both:
 *  - Legacy branch DBs (`language`, `mode`, `status`, `game_id NOT NULL REFERENCES public.games`)
 *  - Hub-and-spoke branch DBs (`game_slug`, `play_mode`, `summary`, nullable `game_id`)
 * Ensures Teacher game plays always appear in the respective Owner's database.
 */
export async function upsertSessionRecord(
  input: UpsertSessionInput,
): Promise<{ ok: boolean; error: string | null; resolvedGameId: string | null }> {
  if (!isUuid(input.id) || !isUuid(input.class_id) || !isUuid(input.teacher_id)) {
    return { ok: false, error: "Invalid session identifiers.", resolvedGameId: null };
  }

  const { gameId: resolvedInitial, fallbackSlug } = await resolveBranchGameId(
    input.game_id,
    input.game_slug,
  );
  const candidateGameIds: Array<string | null> = [];
  if (resolvedInitial) candidateGameIds.push(resolvedInitial);
  if (isUuid(input.game_id) && input.game_id !== resolvedInitial) {
    candidateGameIds.push(input.game_id);
  }
  // Try null game_id (allowed in branch-school-schema.sql) and then any branch game row.
  candidateGameIds.push(null);

  let anyBranchGameLoaded = false;
  let lastError: { code?: string; message?: string } | null = null;

  for (let i = 0; i < candidateGameIds.length; i += 1) {
    let candidateGameId = candidateGameIds[i] ?? null;
    if (candidateGameId === null && !anyBranchGameLoaded) {
      anyBranchGameLoaded = true;
      const anyId = await findAnyBranchGameId();
      if (anyId && !candidateGameIds.includes(anyId)) {
        candidateGameIds.push(anyId);
      }
    }

    const payloads: Array<Record<string, unknown>> = [
      // 1) Full legacy schema (with game_slug if available)
      {
        id: input.id,
        class_id: input.class_id,
        teacher_id: input.teacher_id,
        game_id: candidateGameId,
        ...(fallbackSlug ? { game_slug: fallbackSlug } : {}),
        language: input.language ?? "en",
        mode: input.mode ?? "teacher_led",
        started_at: input.started_at,
        status: input.status ?? (input.completed ? "ended" : "live"),
        completed: input.completed ?? false,
        ended_at: input.ended_at ?? null,
        paused_total_ms: input.paused_total_ms ?? 0,
      },
      // 2) Legacy schema without game_slug
      {
        id: input.id,
        class_id: input.class_id,
        teacher_id: input.teacher_id,
        game_id: candidateGameId,
        language: input.language ?? "en",
        mode: input.mode ?? "teacher_led",
        started_at: input.started_at,
        status: input.status ?? (input.completed ? "ended" : "live"),
        completed: input.completed ?? false,
        ended_at: input.ended_at ?? null,
        paused_total_ms: input.paused_total_ms ?? 0,
      },
      // 3) Branch-school schema (`play_mode`, `game_slug`, `summary`)
      {
        id: input.id,
        class_id: input.class_id,
        teacher_id: input.teacher_id,
        game_id: candidateGameId,
        game_slug: fallbackSlug,
        play_mode: input.mode ?? "teacher_led",
        started_at: input.started_at,
        completed: input.completed ?? false,
        ended_at: input.ended_at ?? null,
        summary: {
          language: input.language ?? "en",
          ...(fallbackSlug ? { game_slug: fallbackSlug } : {}),
          ...(input.status ? { status: input.status } : {}),
        },
      },
      // 4) Ultra-minimal fallback
      {
        id: input.id,
        class_id: input.class_id,
        teacher_id: input.teacher_id,
        game_id: candidateGameId,
        started_at: input.started_at,
        completed: input.completed ?? false,
        ended_at: input.ended_at ?? null,
      },
    ];

    let shouldTryNextGameId = false;
    for (const payload of payloads) {
      if (payload["game_id"] === null && candidateGameIds.length > i + 1) {
        // Still try null once in case branch DB allows nullable game_id.
      }
      const { error } = await supabase
        .from("sessions")
        .upsert(payload as unknown as SessionInsert, { onConflict: "id" });
      if (!error) {
        if (input.student_ids && input.student_ids.length > 0) {
          const validStudentIds = input.student_ids.filter((sid) => isUuid(sid));
          if (validStudentIds.length > 0) {
            await supabase.from("session_students").upsert(
              validStudentIds.map((sid) => ({ session_id: input.id, student_id: sid })),
              { onConflict: "session_id,student_id" },
            );
          }
        }
        return { ok: true, error: null, resolvedGameId: candidateGameId };
      }
      lastError = error;
      if (isMissingColumnError(error)) {
        // Try the next column shape for this same game_id.
        continue;
      }
      if (isGameFkOrUuidError(error)) {
        shouldTryNextGameId = true;
        break;
      }
      // Permission/RLS or network error: stop immediately so caller can queue offline.
      return { ok: false, error: error.message ?? "Could not save session.", resolvedGameId: null };
    }
    if (!shouldTryNextGameId && lastError && !isMissingColumnError(lastError)) {
      break;
    }
  }

  return {
    ok: false,
    error: lastError?.message ?? "Could not save session.",
    resolvedGameId: null,
  };
}

export async function syncPendingPlayWrites(): Promise<void> {
  const storage = browserStorage();
  if (storage === null || (typeof navigator !== "undefined" && !navigator.onLine)) {
    return;
  }

  const pendingSessions = readPendingStarts();
  if (pendingSessions.length > 0) {
    const savedIds = new Set<string>();
    for (const snapshot of pendingSessions) {
      const res = await upsertSessionRecord({
        id: snapshot.id,
        class_id: snapshot.class_id,
        teacher_id: snapshot.teacher_id,
        game_id: snapshot.game_id,
        game_slug: snapshot.game_slug,
        language: snapshot.language,
        mode: snapshot.mode,
        started_at: snapshot.started_at,
        ended_at: snapshot.ended_at,
        completed: snapshot.completed,
        status: snapshot.status,
        paused_total_ms: snapshot.paused_total_ms,
        student_ids: snapshot.student_ids,
      });
      if (res.ok) {
        savedIds.add(snapshot.id);
      }
    }
    if (savedIds.size > 0) {
      writePendingStarts(readPendingStarts().filter((row) => !savedIds.has(row.id)));
    }
  }

  let pendingResponses: Array<PendingResponse> = [];
  try {
    const parsed = pendingResponsesSchema.safeParse(
      JSON.parse(storage.getItem(PENDING_RESPONSES_KEY) ?? "[]"),
    );
    if (parsed.success) {
      pendingResponses = parsed.data;
    } else {
      storage.removeItem(PENDING_RESPONSES_KEY);
    }
  } catch {
    storage.removeItem(PENDING_RESPONSES_KEY);
  }
  if (pendingResponses.length > 0) {
    const { error } = await supabase
      .from("responses")
      .upsert(pendingResponses, { onConflict: "id" });
    if (error === null) {
      storage.removeItem(PENDING_RESPONSES_KEY);
    }
  }

  const pendingEnd = storage.getItem(PENDING_END_KEY);
  if (pendingEnd === null || pendingEnd.length === 0) {
    return;
  }
  try {
    const parsedEnd = pendingSessionEndSchema.safeParse(JSON.parse(pendingEnd));
    if (!parsedEnd.success) {
      storage.removeItem(PENDING_END_KEY);
      return;
    }
    const end = parsedEnd.data;
    const { error } = await supabase
      .from("sessions")
      .update({ status: "ended", completed: end.completed, ended_at: end.ended_at })
      .eq("id", end.id);
    if (error === null) {
      storage.removeItem(PENDING_END_KEY);
    } else if (isMissingColumnError(error)) {
      const retry = await supabase
        .from("sessions")
        .update({ completed: end.completed, ended_at: end.ended_at })
        .eq("id", end.id);
      if (retry.error === null) {
        storage.removeItem(PENDING_END_KEY);
      }
    }
  } catch {
    storage.removeItem(PENDING_END_KEY);
  }
}