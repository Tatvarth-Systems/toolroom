import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Links go through <Link> (internal), <ExternalLink> (new tab, rel=noopener) or
    // <MailLink>, so "external links open in a new tab" is enforced, not remembered.
    files: ["**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name='a']",
          message:
            "Use <Link> for internal pages, <ExternalLink> for other sites or <MailLink> for email, not a raw <a>.",
        },
        {
          selector:
            "JSXOpeningElement[name.name='Link'] > JSXAttribute[name.name='href'] > Literal[value=/^(https?:)?\\/\\//]",
          message:
            "External URLs need <ExternalLink> so they open in a new tab.",
        },
      ],
    },
  },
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
    // pdf.js, OCR, HEIC, people finder and 7-Zip files copied by scripts/copy-pdf-assets.mts:
    "public/pdfjs/**",
    "public/ocr/**",
    "public/heic/**",
    "public/cutout/**",
    "public/7zip/**",
    "public/media/**",
    // Speech model and its program, fetched by scripts/fetch-speech-model.mts:
    "public/speech/**",
  ]),
]);

export default eslintConfig;
