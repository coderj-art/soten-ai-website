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
  await page.locator("#book").scrollIntoViewIfNeeded();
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
test("past work wipes the storm away to clear sky as you scroll", async ({ page }) => {
  await page.goto("/");
  const swap = page.locator("#work .swap");
  await expect(swap.locator(".wipe .storm")).toBeAttached();
  const wipe = () => swap.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--wipe")));
  await swap.evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.9));
  await expect.poll(wipe, { timeout: 10_000 }).toBeLessThan(0.2);
  await swap.evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await expect.poll(wipe, { timeout: 10_000 }).toBeGreaterThan(0.95);
});
test("reduced motion shows past work already split", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const v = await page.locator("#work .swap").evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--wipe")));
  expect(v).toBe(1);
});
test("the four steps light up in turn", async ({ page }) => {
  await page.goto("/");
  const how = page.locator("#how");
  // past the end of the section: big screens finish the pinned stage, phones see the last step cross the 62% line
  await how.evaluate((el) => scrollTo(0, el.getBoundingClientRect().bottom + scrollY - innerHeight * 0.3));
  await expect(page.locator(".climb li").last()).toHaveClass(/lit/, { timeout: 10_000 });
});
test("headings keep their words for screen readers", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "One place to find answers. One job fixed first." })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Foundations first. Then the bottleneck." })).toBeAttached();
});
