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
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
// Story and reduced-motion tests come back with the version 2 hero.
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
