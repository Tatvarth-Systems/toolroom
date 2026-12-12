export const THEME_STORAGE_KEY = "toolroom-theme";

export type Theme = "light" | "dark";

/**
 * Runs in <head> before first paint so the page never flashes the wrong theme.
 * Uses the stored choice if there is one, otherwise follows the OS setting
 * (and keeps following it while no choice is stored).
 */
export const themeScript = `(() => {
  try {
    const key = ${JSON.stringify(THEME_STORAGE_KEY)};
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const stored = localStorage.getItem(key);
      const dark = stored ? stored === "dark" : media.matches;
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    media.addEventListener("change", apply);
  } catch {}
})();`;
