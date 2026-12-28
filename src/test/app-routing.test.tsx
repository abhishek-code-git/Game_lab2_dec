import { describe, expect, it } from "vitest";

// Every public route must exist as an App Router page that exports a component and metadata.
describe("App routing", () => {
  it.each([
    ["/", () => import("@/app/page")],
    ["/play", () => import("@/app/play/page")],
    ["/teacher", () => import("@/app/teacher/page")],
    ["/owner", () => import("@/app/owner/page")],
    ["/owner/qa", () => import("@/app/owner/qa/page")],
    ["/admin", () => import("@/app/admin/page")],
    ["/auth/set-password", () => import("@/app/auth/set-password/page")],
  ])("%s has a page with metadata", async (_route, load) => {
    const mod = await load();
    expect(typeof mod.default).toBe("function");
    expect(mod.metadata?.title).toBeTruthy();
  }, 120_000);
});
