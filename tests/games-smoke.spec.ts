import { test, expect, type Page } from "@playwright/test";
import { CATALOG_DATA } from "../src/lib/game-catalog-data";

async function mockOwnerSession(page: Page) {
  await page.addInitScript(() => {
    const fakeSession = {
      access_token: "mock-access-token",
      token_type: "bearer",
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      refresh_token: "mock-refresh-token",
      user: {
        id: "00000000-0000-4000-8000-000000000001",
        email: "owner@wonderworld.demo",
        role: "authenticated",
      },
    };
    window.localStorage.setItem(
      "sb-ehzoyfwyeiiiadpydtuu-auth-token",
      JSON.stringify(fakeSession),
    );
  });

  await page.route("**/auth/v1/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: {
          id: "00000000-0000-4000-8000-000000000001",
          email: "owner@wonderworld.demo",
          role: "authenticated",
        },
        id: "00000000-0000-4000-8000-000000000001",
        email: "owner@wonderworld.demo",
        role: "authenticated",
      }),
    });
  });

  await page.route("**/rest/v1/user_roles*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ role: "owner" }, { role: "teacher" }]),
    });
  });

  await page.route("**/rest/v1/school_settings*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });
}

test("Sign-in route supports demo accounts, bilingual switching, and responsive layout without overflow", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  for (const vp of [
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(vp);
    await page.goto("/");
    await expect(page.getByText("owner@wonderworld.demo")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("teacher@wonderworld.demo")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(overflow).toBe(false);
  }

  // Verify new brand hierarchy, quote, 6 skill badges, dynamic greeting, and no Hindi toggle in login box
  await expect(page.getByText("The Centennial School").first()).toBeVisible();
  await expect(page.getByText("Shriram Centennial Education Foundation").first()).toBeVisible();
  await expect(page.getByText("Centennial Discovery and Play Hub").first()).toBeVisible();
  await expect(
    page.getByText("Play with purpose. Learning with wonder. Learn for life."),
  ).toBeVisible();
  for (const skill of [
    "Concentration and Thinking",
    "Fine & Gross Motor",
    "Social & Emotional",
    "Language & Communication",
    "Early Number & Pre-Literacy",
    "Creative Imagination",
  ]) {
    await expect(page.getByText(skill)).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Change language" })).toHaveCount(0);
  await expect(page.getByText(/Good (morning|afternoon|evening)/)).toBeVisible();

  expect(consoleErrors).toEqual([]);
});

test("QA Lab runs all 105 games with perfect & wrong-first bots, single save, zero console errors", async ({
  page,
}) => {
  test.setTimeout(380_000);
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  await mockOwnerSession(page);
  await page.goto("/owner/qa");
  await expect(page.getByText(`All ${CATALOG_DATA.length} Games Verification Suite`)).toBeVisible({
    timeout: 30_000,
  });

  // Verify representative new Phase 4/6 games appear cleanly
  await expect(page.getByText("3D Shapes Lab")).toBeVisible();
  await expect(page.getByText("Hindi Swar & Vyanjan")).toBeVisible();
  await expect(page.getByText("Solar System Explorer")).toBeVisible();

  // Trigger Run All bots across all 105 games (perfect + wrong-first)
  await page.getByTestId("qa-run-all").click();

  await expect(
    page.getByText(`Passed: ${CATALOG_DATA.length} · Failed: 0`),
  ).toBeVisible({ timeout: 340_000 });

  expect(consoleErrors).toEqual([]);
});

test("Acceptance Workflow: Owner class setup, Teacher curriculum recommendations, and Smart-Board Classroom Mode", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  await mockOwnerSession(page);

  // Mock baseline Supabase REST tables so /owner and /teacher and /play?classroom=1 load deterministically
  await page.route("**/rest/v1/**", async (route) => {
    const url = route.request().url();
    if (url.includes("user_roles")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([{ role: "owner" }, { role: "teacher" }]),
      });
      return;
    }
    if (url.includes("classes")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          { id: "cls-p1", name: "Nursery Marigold", age_group: "3-4", section: "A", curriculum_level: "Preschool-I", academic_year: "2026-27" },
        ]),
      });
      return;
    }
    if (url.includes("students")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          { id: "stu-1", code: "W-101", display_name: "Aarav", class_id: "cls-p1", active: true, avatar_emoji: null },
        ]),
      });
      return;
    }
    if (url.includes("profiles")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([{ id: "00000000-0000-4000-8000-000000000001", display_name: "Ms. Ananya", is_active: true, created_at: new Date().toISOString() }]),
      });
      return;
    }
    if (url.includes("school_settings")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([{ id: "sch-1", school_name: "The Centennial School", academic_year: "2026-27", data_retention_months: 24, break_reminder_minutes: 10, max_session_minutes: 15, voice_settings: {} }]),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  // 1. Principal / Franchisee Dashboard (The Centennial School, NO game editing) & Reports 6-stage pipeline
  await page.goto("/owner");
  await expect(page.getByText("The Centennial Game Lab")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("The Centennial School")).toBeVisible();
  await expect(page.getByText("Wonder World Preschool")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Publish game" })).toHaveCount(0);
  await page.getByRole("button", { name: "Games" }).first().click();
  await expect(page.getByText(/Principal \/ Franchisee View \(Read-Only\)/)).toBeVisible();
  await expect(page.getByRole("button", { name: "New game" })).toHaveCount(0);
  await expect(page.getByTitle("Edit game and assets")).toHaveCount(0);
  await page.getByRole("button", { name: "Classes" }).first().click();
  await expect(page.getByText("Nursery Marigold")).toBeVisible();
  await expect(page.getByText("Preschool-I", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Reports" }).first().click();
  await expect(page.getByText("6-Stage Evidence Pipeline")).toBeVisible();

  // 2. Teacher Home (5 primary nav tabs) -> Lesson Prep -> Lessons & Games Theme Dropdown -> Quick Observation -> My Sessions
  await page.goto("/teacher");
  await expect(page.getByText(/Today's Recommended Curriculum Lessons/)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: /Start Smart-Board Mode/i })).toBeVisible();
  await page.getByRole("button", { name: "Quick Observation" }).click();
  await expect(page.getByText("Quick Classroom Observation")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("button", { name: "Lessons & Games" }).first().click();
  const themeSelect = page.getByLabel("Theme filter");
  await expect(themeSelect).toBeVisible();
  await themeSelect.selectOption("festivals");
  await expect(page.getByText("Festival Friends")).toBeVisible();
  await themeSelect.selectOption("all");

  await page.getByRole("button", { name: "My Sessions" }).first().click();
  await expect(page.getByRole("button", { name: "All Sessions" })).toBeVisible();
  await page.getByRole("button", { name: "Profile" }).first().click();
  await expect(page.getByText("Display Language")).toBeVisible();

  // 3. Direct Classroom Mode Smart-Board launch, Hide/Show bar, & Quick Observation drawer
  await page.goto("/play?classroom=1");
  await expect(page.getByText("Today's Learning Plan")).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: /Start Lesson/i }).click();
  await expect(page.getByRole("button", { name: /Launch Interactive Game/i })).toBeVisible();
  await page.getByRole("button", { name: /Launch Interactive Game/i }).click();

  // Verify persistent teacher toolbar Hide/Show toggle & Quick Observation Drawer opens without interrupting board
  await expect(page.getByRole("button", { name: "Hide teacher bar" })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Hide teacher bar" }).click();
  await expect(page.getByRole("button", { name: "Show teacher bar" })).toBeVisible();
  await page.getByRole("button", { name: "Show teacher bar" }).click();

  await expect(page.getByRole("button", { name: "Log Observation" })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Log Observation" }).click();
  await expect(page.getByText("Record Classroom Observation")).toBeVisible();

  expect(consoleErrors).toEqual([]);
});

test("Interactive Hindi tracing groove-stencil, concept-teaching visuals, and pyramid tiers work cleanly", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  await mockOwnerSession(page);
  await page.goto("/owner/qa");
  await expect(page.getByText(`All ${CATALOG_DATA.length} Games Verification Suite`)).toBeVisible({
    timeout: 30_000,
  });

  // 1. Launch Hindi Swar tracing in manual Play mode
  const swarCard = page.locator('[data-qa-game="trace-hindi-swar"]');
  await swarCard.scrollIntoViewIfNeeded();
  await swarCard.getByRole("button", { name: "Play" }).click();

  await page.getByTestId("game-play-button").click();

  const traceCanvas = page.locator('canvas[aria-label^="Trace "]');
  await expect(traceCanvas).toBeVisible({ timeout: 15_000 });
  const ariaLabel = await traceCanvas.getAttribute("aria-label");
  const activeChar = (ariaLabel ?? "").replace(/^Trace /, "");
  expect(activeChar.length).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: new RegExp(`^${activeChar}`) })).toBeVisible();

  const box = await traceCanvas.boundingBox();
  expect(box).not.toBeNull();

  // Sweep real mouse/pointer strokes across pixels belonging to the active Devanagari guide
  const hitPoints = await traceCanvas.evaluate((el) => {
    const stageDiv = el.parentElement;
    const canvases = stageDiv ? Array.from(stageDiv.querySelectorAll("canvas")) : [];
    const guide = canvases[0] as HTMLCanvasElement | undefined;
    if (!guide) return [];
    const ctx = guide.getContext("2d");
    if (!ctx) return [];
    const { width, height } = guide;
    const data = ctx.getImageData(0, 0, width, height).data;
    const pts: Array<{ nx: number; ny: number }> = [];
    for (let y = 40; y < height - 40; y += 22) {
      for (let x = 40; x < width - 40; x += 22) {
        const idx = (y * width + x) * 4 + 3;
        if ((data[idx] ?? 0) > 25) {
          pts.push({ nx: x / width, ny: y / height });
        }
      }
    }
    return pts;
  });
  expect(hitPoints.length).toBeGreaterThan(20);

  // Trace through sampled glyph coordinates so both stencil ink & coverage accumulate
  if (box && hitPoints.length > 0) {
    const first = hitPoints[0]!;
    await page.mouse.move(box.x + first.nx * box.width, box.y + first.ny * box.height);
    await page.mouse.down();
    for (let i = 1; i < hitPoints.length; i++) {
      const p = hitPoints[i]!;
      await page.mouse.move(box.x + p.nx * box.width, box.y + p.ny * box.height, { steps: 2 });
    }
    await page.mouse.up();
  }

  await expect(page.getByText("तैयार!")).toBeVisible({ timeout: 10_000 });
  await page.locator('[data-engine-action="complete"]').click();
  await expect(page.getByText(/round=2\/3/)).toBeVisible({ timeout: 15_000 });

  await page.getByRole("button", { name: "Close Runner" }).click();

  // 2. Verify concrete addition cluster visual aid on Add with Apples
  const addCard = page.locator('[data-qa-game="add-apples"]');
  await addCard.scrollIntoViewIfNeeded();
  await addCard.getByRole("button", { name: "Play" }).click();
  await page.getByTestId("game-play-button").click();
  await expect(page.getByText("+", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("= ?", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close Runner" }).click();

  // 3. Verify bespoke Pyramid Rush scene
  const pyramidCard = page.locator('[data-qa-game="pyramid-rush"]');
  await pyramidCard.scrollIntoViewIfNeeded();
  await pyramidCard.getByRole("button", { name: "Play" }).click();
  await page.getByTestId("game-play-button").click();
  await expect(page.locator('[aria-label="Step-by-step pyramid structure"]')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Stone Conveyor — Pick next pyramid layer")).toBeVisible();
  await page.getByRole("button", { name: "Close Runner" }).click();

  // 4. Verify pre-writing tracing renders guide, downward/path ink on fillCanvas, and Ready state
  const preCard = page.locator('[data-qa-game="pre-writing"]');
  await preCard.scrollIntoViewIfNeeded();
  await preCard.getByRole("button", { name: "Play" }).click();
  await page.getByTestId("game-play-button").click();
  const preCanvas = page.locator('canvas[aria-label^="Trace "]');
  await expect(preCanvas).toBeVisible({ timeout: 15_000 });
  const preBox = await preCanvas.boundingBox();
  const svgPts = await preCanvas.evaluate((el) => {
    const stageDiv = el.parentElement;
    const guide = stageDiv?.querySelector("path[data-guide]") as SVGPathElement | null;
    if (!guide) return [];
    const len = guide.getTotalLength();
    return Array.from({ length: 14 }, (_, i) => {
      const p = guide.getPointAtLength((i / 13) * len);
      return { nx: p.x / 300, ny: p.y / 300 };
    });
  });
  expect(svgPts.length).toBeGreaterThan(4);
  if (preBox && svgPts.length > 0) {
    await page.mouse.move(preBox.x + svgPts[0]!.nx * preBox.width, preBox.y + svgPts[0]!.ny * preBox.height);
    await page.mouse.down();
    for (let i = 1; i < svgPts.length; i++) {
      await page.mouse.move(preBox.x + svgPts[i]!.nx * preBox.width, preBox.y + svgPts[i]!.ny * preBox.height, { steps: 3 });
    }
    await page.mouse.up();
  }
  const paintedPixels = await preCanvas.evaluate((el) => {
    const canvases = el.parentElement ? Array.from(el.parentElement.querySelectorAll("canvas")) : [];
    const fill = canvases[1] as HTMLCanvasElement | undefined;
    const ctx = fill?.getContext("2d");
    if (!fill || !ctx) return 0;
    const data = ctx.getImageData(0, 0, fill.width, fill.height).data;
    let count = 0;
    for (let i = 3; i < data.length; i += 40) {
      if ((data[i] ?? 0) > 20) count += 1;
    }
    return count;
  });
  expect(paintedPixels).toBeGreaterThan(20);
  await expect(page.getByText("Ready!")).toBeVisible({ timeout: 10_000 });
  await page.locator('[data-engine-action="complete"]').click();
  await expect(page.getByText(/round=2\/3/)).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Close Runner" }).click();

  expect(consoleErrors).toEqual([]);
});
