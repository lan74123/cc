import { test as base, expect } from "@playwright/test";

// The specs open pages in a fresh session, where /works/ would start with
// the opening screen. Mark it as seen; intro.spec.ts covers it on its own.
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      sessionStorage.setItem("intro-seen", "1");
    });
    await use(context);
  },
});

export { expect };
