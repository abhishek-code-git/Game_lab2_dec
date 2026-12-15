import { describe, expect, it } from "vitest";
import { buildGameTasks } from "@/lib/game-engine";

describe("learning game rounds", () => {
  it("keeps younger-child rounds short and adapts older rounds", () => {
    expect(buildGameTasks("find-colour", "en", "2-3")).toHaveLength(3);
    expect(buildGameTasks("find-colour", "hi", "4-6")).toHaveLength(5);
  });
});
