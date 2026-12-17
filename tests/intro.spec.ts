import { test, expect, type Page } from "@playwright/test";

// The opening screen (Intro.astro). Uses Playwright's own `test`: the
// shared fixture marks the intro as seen.

const state = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.intro ?? "none");

for (const [name, viewport] of [
  ["phone", { width: 390, height: 844 }],
  ["wide screen", { width: 1440, height: 900 }],
] as const) {
  test.describe(`Opening screen, ${name}`, () => {
    test.use({ viewport });

    test("plays once, lands on the header logo and leaves the page", async ({
      page,
    }) => {
      await page.goto("/works/", { waitUntil: "commit" });
      await expect(page.locator(".intro-logo")).toBeVisible();
      // Just before it is removed, the mark sits on the header's logo.
      const gap = await page.evaluate(async () => {
        const mark = document.querySelector(".intro-mark")!;
        const move = mark.getAnimations()[0];
        move.pause();
        move.currentTime = 2700;
        const a = mark.getBoundingClientRect();
        const b = [...document.querySelectorAll("#site-header .favicon")]
          .map((el) => el.getBoundingClientRect())
          .find((box) => box.width > 0)!;
        move.play();
        return Math.max(
          Math.abs(a.left - b.left),
          Math.abs(a.top - b.top),
          Math.abs(a.width - b.width),
        );
      });
      expect(gap).toBeLessThan(1);
      await expect(page.locator("#intro")).toHaveCount(0);
      await expect.poll(() => state(page)).toBe("none");
      await expect(page.locator("#site-header .favicon").first()).toBeVisible();
      await expect(page.locator(".work-card").first()).toHaveCSS(
        "opacity",
        "1",
      );
      await page.reload();
      expect(await state(page)).toBe("none");
      await expect(page.locator("#intro")).toHaveCount(0);
    });

    test("a tap skips it without opening what is underneath", async ({
      page,
    }) => {
      await page.goto("/works/", { waitUntil: "commit" });
      await page.locator(".intro-logo").waitFor();
      await page.mouse.click(viewport.width / 2, 150);
      await expect(page.locator("#intro")).toHaveCount(0, { timeout: 500 });
      await expect(page).toHaveURL(/\/works\/$/);
      await expect(page.locator(".work-card").first()).toHaveCSS(
        "opacity",
        "1",
      );
    });
  });
}

test("does not play after entering on another page", async ({ page }) => {
  await page.goto("/about/");
  await page.getByRole("link", { name: "CC Space home" }).click();
  await expect(page).toHaveURL(/\/works\/$/);
  await expect(page.locator("#intro")).toHaveCount(0);
  expect(await state(page)).toBe("none");
  // ...but ?intro always plays it.
  await page.goto("/works/?intro", { waitUntil: "commit" });
  await expect(page.locator(".intro-logo")).toBeVisible();
});

test("does not play with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/works/");
  expect(await state(page)).toBe("none");
  await expect(page.locator(".work-card").first()).toBeVisible();
});
