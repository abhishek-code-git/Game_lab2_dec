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

function toSessionInsert(snapshot: PlaySessionSnapshot): SessionInsert {
  const {
    game_slug: _gameSlug,
    game_config: _gameConfig,
    age_group: _ageGroup,
    pin_hash: _pinHash,
    focus_student_id: _focusStudentId,
    student_ids: _studentIds,
    ...session
  } = snapshot;
  return session;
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

export async function syncPendingPlayWrites(): Promise<void> {
  const storage = browserStorage();
  if (storage === null || (typeof navigator !== "undefined" && !navigator.onLine)) {
    return;
  }

  const pendingSessions = readPendingStarts();
  const sessionResults = await Promise.all(
    pendingSessions.map(async (snapshot) => {
      const { error: sessionError } = await supabase
        .from("sessions")
        .upsert(toSessionInsert(snapshot), { onConflict: "id" });
      if (sessionError !== null) {
        return { id: snapshot.id, error: sessionError };
      }
      if (snapshot.student_ids.length > 0) {
        const participants = snapshot.student_ids.map((studentId) => ({
          session_id: snapshot.id,
          student_id: studentId,
        }));
        const { error: participantError } = await supabase
          .from("session_students")
          .upsert(participants, { onConflict: "session_id,student_id" });
        return { id: snapshot.id, error: participantError };
      }
      return { id: snapshot.id, error: null };
    }),
  );
  if (sessionResults.some((result) => result.error !== null)) {
    return;
  }
  if (sessionResults.length > 0) {
    const savedIds = new Set(sessionResults.map((result) => result.id));
    writePendingStarts(readPendingStarts().filter((row) => !savedIds.has(row.id)));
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
    if (error !== null) {
      return;
    }
    storage.removeItem(PENDING_RESPONSES_KEY);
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
    }
  } catch {
    storage.removeItem(PENDING_END_KEY);
  }
}