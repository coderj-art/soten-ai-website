import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/cal\.com/, (r) => r.fulfill({ contentType: "text/html", body: "<title>cal</title><p>cal</p>" }));
});
test("loads clean, with no sideways scroll", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
  if (webgl) await expect(page.locator(".slips canvas")).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
test("scroll moves through the story and clears the sky", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".stage.live")).toBeAttached();
  await page.evaluate(() => { const s = document.querySelector<HTMLElement>(".stage")!; scrollTo(0, s.offsetHeight - innerHeight); });
  // generous: software WebGL on a busy machine can take a few seconds to settle the scroll
  await expect(page.locator(".beat.on h2")).toContainText("questions you already hear", { timeout: 15_000 });
  await expect(page.locator(".stage.clear")).toBeAttached();
});
test("reduced motion shows every beat on the cleared sky", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".stage.static")).toBeAttached();
  for (const b of await page.locator(".beat").all()) await expect(b).toBeVisible();
});
test("booking calendar is embedded", async ({ page }) => {
  await page.goto("/#book");
  await expect(page.getByRole("heading", { name: "What keeps coming back to you?" })).toBeInViewport();
  await expect(page.locator(".cal iframe")).toHaveAttribute("src", /cal\.com\/.+layout=month_view/);
});
test("no accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/privacy"]) {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).exclude("iframe").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  }
});
test("the tear band is gone", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".tear")).toHaveCount(0);
});
test("scroll brings all four process frames into view in both directions", async ({ page }, testInfo) => {
  await page.goto("/");
  const how = page.locator("#how");
  const frames = how.locator(".climb li");
  if (testInfo.project.name !== "desktop") {
    await expect(how).not.toHaveClass(/moving/);
    for (const i of [0, 1, 2, 3, 1]) {
      await frames.nth(i).scrollIntoViewIfNeeded();
      await expect(frames.nth(i)).toBeInViewport({ ratio: 0.98 });
    }
    return;
  }
  await expect(how).toHaveClass(/moving/);
  const scrollToProgress = (progress: number) => how.evaluate((el, p) => {
    const rect = el.getBoundingClientRect();
    scrollTo({ top: scrollY + rect.top + (rect.height - innerHeight) * p, behavior: "instant" });
  }, progress);
  for (const i of [0, 1, 2, 3, 1]) {
    await scrollToProgress(i / 3);
    await expect(frames.nth(i)).toBeInViewport({ ratio: 0.98 });
  }
  await frames.nth(0).focus();
  await page.keyboard.press("ArrowRight");
  await expect(frames.nth(1)).toBeFocused();
  await expect(frames.nth(1)).toBeInViewport({ ratio: 0.98 });
  await page.keyboard.press("Tab");
  await expect(frames.nth(2)).toBeFocused();
  await expect(frames.nth(2)).toBeInViewport({ ratio: 0.98 });
});

test("the case study uncovers the matching clear view", async ({ page }, testInfo) => {
  await page.goto("/");
  const comparison = page.locator(".comparison");
  if (testInfo.project.name !== "desktop") {
    const before = comparison.getByRole("heading", { name: "Before" });
    const after = comparison.getByRole("heading", { name: "After" });
    await before.scrollIntoViewIfNeeded();
    await expect(before).toBeInViewport();
    await after.scrollIntoViewIfNeeded();
    await expect(after).toBeInViewport();
    expect((await after.boundingBox())!.y).toBeGreaterThan((await before.boundingBox())!.y);
    return;
  }
  await expect(comparison).toHaveClass(/moving/);
  const visibleSideAt = (fraction: number) => comparison.locator(".swap").evaluate((el, x) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2)?.closest(".side")?.querySelector("h3")?.textContent;
  }, fraction);
  await comparison.locator(".side").first().focus();
  await expect.poll(() => visibleSideAt(0.8)).toBe("Before");
  await comparison.evaluate((el) => {
    const r = el.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) / 2, behavior: "instant" });
  });
  await expect.poll(() => visibleSideAt(0.25)).toBe("Before");
  await expect.poll(() => visibleSideAt(0.75)).toBe("After");
  await page.keyboard.press("Tab");
  await expect(comparison.locator(".clear")).toBeFocused();
  await expect.poll(() => visibleSideAt(0.2)).toBe("After");
});

test("reduced motion keeps the panels in normal reading order", async ({ page }, testInfo) => {
  await page.goto("/");
  if (testInfo.project.name === "desktop") {
    await expect(page.locator(".passage.moving")).toHaveCount(2);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".passage.moving")).toHaveCount(0);
  await expect(page.locator(".passage [tabindex]")).toHaveCount(0);
  for (const panel of await page.locator(".climb li, .swap .side").all()) {
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.getByRole("heading")).toBeInViewport();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("headings keep their words for screen readers", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "One place to find answers. One job fixed first." })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Foundations first. Then the bottleneck." })).toBeAttached();
});
