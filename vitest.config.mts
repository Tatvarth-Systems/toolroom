import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

/** Resolves a path relative to the repo root. */
const fromRoot = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

const EXCLUDE = [...configDefaults.exclude, ".next/**", ".open-next/**"];

/** Tests that need a browser DOM, such as HTML sanitising, are named like this and run in jsdom. */
const DOM_TESTS = "**/*.dom.test.ts";

export default defineConfig({
  resolve: {
    // Mirrors the `@/*` path in tsconfig.json.
    alias: { "@": fromRoot("./") },
  },
  test: {
    // Password hashing, encryption and PDF tests are slow by nature, and slower still on a busy computer.
    testTimeout: 30_000,
    // Leaves room for other programs while the pre-push hook runs, so tests that time themselves stay reliable.
    maxWorkers: process.env.CI ? undefined : "50%",
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: ["**/*.test.ts"],
          exclude: [...EXCLUDE, DOM_TESTS],
          sequence: { groupOrder: 0 },
        },
      },
      {
        // jsdom is slow to start, so these run after the rest and don't slow down tests that time themselves.
        test: {
          name: "dom",
          environment: "jsdom",
          include: [DOM_TESTS],
          exclude: EXCLUDE,
          sequence: { groupOrder: 1 },
        },
      },
    ],
  },
});
