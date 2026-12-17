export type Theme = "light" | "dark";

/** Holds a visitor's own choice, saved only when they use the toggle. (An
 *  earlier key, "theme", also saved the device's setting on every visit.) */
const STORAGE_KEY = "theme-choice";

/** Light, unless the visitor chose dark with the toggle. The device's own
 *  dark setting is not followed. The inline script in BaseLayout.astro makes
 *  the same test before the first paint. */
export function getThemePreference(): Theme {
  try {
    if (localStorage.getItem(STORAGE_KEY) === "dark") return "dark";
  } catch {
    // localStorage may be unavailable in private browsing or restricted contexts
  }
  return "light";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#222125" : "#f2f2f2");
}

export function toggleTheme(): void {
  const currentTheme: Theme = document.documentElement.classList.contains(
    "dark",
  )
    ? "dark"
    : "light";
  const newTheme: Theme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(newTheme);
  try {
    localStorage.setItem(STORAGE_KEY, newTheme);
  } catch {
    // localStorage may be unavailable in private browsing or restricted contexts
  }
}

/**
 * Initialize theme handling: apply stored preference, listen for
 * toggle events from ThemeToggle.astro, and re-apply
 * on Astro client-side navigations.
 *
 * Safe to call multiple times — listeners are registered only once.
 */
let initialized = false;

export function initTheme(): void {
  applyTheme(getThemePreference());

  if (initialized) return;
  initialized = true;

  window.addEventListener("theme-toggle", toggleTheme);

  document.addEventListener("astro:after-swap", () => {
    applyTheme(getThemePreference());
  });
}
