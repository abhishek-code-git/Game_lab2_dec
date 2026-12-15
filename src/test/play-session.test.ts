import { afterEach, describe, expect, it } from "vitest";
import {
  createPlaySessionSnapshot,
  queuePlaySessionWrite,
  readActivePlaySession,
  readOfflinePlayCatalog,
  readPendingPlaySessionWrites,
  saveOfflinePlayCatalog,
} from "@/lib/play-session";

afterEach(() =>{  localStorage.clear(); });

function createSession(): ReturnType<typeof createPlaySessionSnapshot> {
  return createPlaySessionSnapshot({
      id: "session-1",
      classId: "class-1",
      gameId: "game-1",
      gameSlug: "find-colour",
      ageGroup: "2-3",
      language: "en",
      teacherId: "teacher-1",
      startedAt: "2026-12-01T12:00:00.000Z",
    });
}

describe("offline learning sessions", () => {
  it("creates a teacher-led local session with the selected class, activity, age, and language", () => {
    expect(createSession()).toMatchObject({
      id: "session-1",
      class_id: "class-1",
      game_id: "game-1",
      game_slug: "find-colour",
      age_group: "2-3",
      teacher_id: "teacher-1",
      language: "en",
      mode: "teacher_led",
      status: "live",
    });
  });

  it("keeps one latest pending write per session and restores the active session", () => {
    queuePlaySessionWrite(createSession());
    queuePlaySessionWrite({ ...createSession(), status: "paused", paused_total_ms: 1200 });

    expect(readPendingPlaySessionWrites()).toHaveLength(1);
    expect(readPendingPlaySessionWrites()[0]?.status).toBe("paused");
    expect(readActivePlaySession()?.id).toBe("session-1");
  });

  it("caches only published activities and keeps the catalog scoped to the signed-in adult", () => {
    saveOfflinePlayCatalog(
      "teacher-1",
      [{ id: "class-1", name: "Seedlings", age_group: "2-3" }],
      [
        {
          id: "game-1",
          slug: "find-colour",
          title_en: "Find a colour",
          title_hi: "रंग खोजें",
          est_minutes: 5,
          status: "published",
        },
        {
          id: "game-2",
          slug: "draft",
          title_en: "Draft",
          title_hi: "मसौदा",
          est_minutes: 4,
          status: "draft",
        },
      ],
    );

    expect(readOfflinePlayCatalog("teacher-1").games.map((game) => game.id)).toEqual(["game-1"]);
    expect(readOfflinePlayCatalog("teacher-2").classes).toEqual([]);
  });
});
