import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Turns off ESLint rules that conflict with Prettier; keep after the configs it overrides.
  eslintConfigPrettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Cloudflare / OpenNext build output:
    ".open-next/**",
    ".wrangler/**",
    "cloudflare-env.d.ts",
    // Tool registry written by scripts/generate-catalog.mts:
    "catalog/generated/**",
  ]),
]);

export default eslintConfig;
