import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

/** Resolves a path relative to the repo root. */
const fromRoot = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    // Mirrors the `@/*` path in tsconfig.json.
    alias: { "@": fromRoot("./") },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: [...configDefaults.exclude, ".next/**", ".open-next/**"],
  },
});
