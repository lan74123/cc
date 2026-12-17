import { test, expect, type Page } from "@playwright/test";

// The opening screen (Intro.astro). Uses Playwright's own `test`: the
// shared fixture marks the intro as seen.

// Opens the index with its timers stopped, so the opening screen stays up
// however slow the machine is, until a test runs the clock on.
const openHeld = async (page: Page) => {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto("/works/");
  await expect(page.locator(".intro-logo")).toBeVisible();
};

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
      await openHeld(page);
      // Page-wide on phones, as wide as the list on wide screens.
      const widths = await page.evaluate(() => ({
        mark: document.querySelector<HTMLElement>(".intro-mark")!.offsetWidth,
        list: document.querySelector<HTMLElement>(".work-list")!.offsetWidth,
      }));
      expect(Math.abs(widths.mark - widths.list)).toBeLessThanOrEqual(1);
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
        return Math.max(
          Math.abs(a.left - b.left),
          Math.abs(a.top - b.top),
          Math.abs(a.width - b.width),
        );
      });
      expect(gap).toBeLessThan(1);
      await page.clock.runFor(5000);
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
      await openHeld(page);
      await page.mouse.click(viewport.width / 2, 150);
      await expect(page.locator("#intro")).toHaveCount(0);
      await expect(page).toHaveURL(/\/works\/$/);
      await expect(page.locator(".work-card").first()).toHaveCSS(
        "opacity",
        "1",
      );
    });
  });
}

test("fetches the first rows' large photos while it plays", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    baseURL: test.info().project.use.baseURL,
  });
  const page = await context.newPage();
  await page.goto("/works/");
  const loaded = () =>
    page.$$eval(".work-card-big img", (imgs) =>
      imgs.map((img) => {
        const photo = img as HTMLImageElement;
        return photo.complete && photo.naturalWidth > 0;
      }),
    );
  await expect
    .poll(async () => (await loaded()).filter(Boolean).length)
    .toBe(Math.min(3, (await loaded()).length));
  await context.close();
});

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
