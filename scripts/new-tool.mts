/**
 * Scaffolds a new tool folder with every file the catalog expects, then
 * regenerates the registry. The tool starts as a draft: visible in `next dev`,
 * hidden everywhere else until its meta's status changes.
 *
 * Usage: pnpm new-tool <category> <slug> ["Tool Name"]
 * Example: pnpm new-tool text case-converter "Case Converter"
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Prints an error with usage help and exits. */
const fail = (message: string): never => {
  console.error(
    `✗ ${message}\n\nUsage: pnpm new-tool <category> <slug> ["Tool Name"]`,
  );
  process.exit(1);
};

/** Turns "case-converter" into "Case Converter". */
const titleCase = (slug: string): string =>
  slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

/** Turns "case-converter" into "caseConverter". */
const camelCase = (slug: string): string =>
  slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/** Returns the folder of any existing tool with this slug, in any category. */
const findExisting = (slug: string): string | undefined => {
  const toolsDir = join(root, "tools");
  if (!existsSync(toolsDir)) return undefined;
  return readdirSync(toolsDir)
    .map((category) => join("tools", category, slug))
    .find((dir) => existsSync(join(root, dir)));
};

/** Returns the file templates for a new tool. */
const templates = (
  category: string,
  slug: string,
  name: string,
): Record<string, string> => {
  const today = new Date().toISOString().slice(0, 10);
  const fn = camelCase(slug);
  return {
    "meta.ts": `import { Wrench } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "${slug}",
  name: "${name}",
  description: "TODO: 50–160 character meta description that says what ${name} does and that it runs in the browser.",
  tagline: "TODO: one-line pitch for cards, up to 90 characters.",
  category: "${category}",
  audiences: [],
  keywords: [],
  icon: Wrench,
  related: [],
  addedAt: "${today}",
  updatedAt: "${today}",
  status: "draft",
});
`,
    "content.ts": `import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: ["TODO: first step.", "TODO: second step.", "TODO: third step."],
  sections: [
    {
      heading: "What is ${name}?",
      paragraphs: ["TODO: explain what the tool does and why it helps."],
    },
  ],
  useCases: ["TODO: who uses this and why."],
  faq: [
    {
      question: "Is ${name} free?",
      answer: "Yes. It is free, needs no sign-up and runs entirely in your browser.",
    },
  ],
});
`,
    "logic.ts": `/** TODO: replace with the tool's pure logic; keep it free of React and the DOM so it is easy to test. */
export const ${fn} = (input: string): string => input;
`,
    "logic.test.ts": `import { describe, expect, it } from "vitest";

import { ${fn} } from "./logic";

describe("${fn}", () => {
  it("returns the input unchanged (replace with real cases)", () => {
    expect(${fn}("hello")).toBe("hello");
  });
});
`,
    "tool.tsx": `"use client";

import { useState } from "react";

import { Textarea } from "@/components/ui/textarea";

import { ${fn} } from "./logic";

/** Interactive UI for ${name}; all processing stays in the browser. */
const Tool = () => {
  const [input, setInput] = useState("");

  return (
    <div className="space-y-4">
      <Textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Paste or type here…"
        aria-label="Input"
      />
      <output className="block font-mono text-sm">{${fn}(input)}</output>
    </div>
  );
};

export default Tool;
`,
  };
};

/** Validates arguments, writes the tool folder and regenerates the catalog. */
const main = () => {
  const [category, slug, nameArg] = process.argv.slice(2);
  if (!category || !slug) fail("Missing <category> or <slug>.");
  if (!SLUG_PATTERN.test(category))
    fail(`Category "${category}" must be kebab-case.`);
  if (!SLUG_PATTERN.test(slug)) fail(`Slug "${slug}" must be kebab-case.`);

  const existing = findExisting(slug);
  if (existing)
    fail(`A tool with slug "${slug}" already exists at ${existing}.`);

  const name = nameArg?.trim() || titleCase(slug);
  const dir = join(root, "tools", category, slug);
  mkdirSync(dir, { recursive: true });
  for (const [file, content] of Object.entries(
    templates(category, slug, name),
  )) {
    writeFileSync(join(dir, file), content);
  }

  execFileSync(
    process.execPath,
    [join(root, "scripts", "generate-catalog.mts")],
    {
      stdio: "inherit",
    },
  );
  execFileSync(
    join(root, "node_modules", ".bin", "prettier"),
    ["--write", dir],
    {
      stdio: "ignore",
    },
  );

  console.log(`✓ Created tools/${category}/${slug} as a draft.

Next:
  1. Fill in meta.ts (description, tagline, audiences, keywords, icon, related).
  2. Write logic.ts + logic.test.ts, then the UI in tool.tsx.
  3. Write the SEO copy in content.ts.
  4. Preview at http://localhost:3000/tools/${slug} (drafts only show in \`pnpm dev\`).
  5. Set status to "stable" (or "beta") and run \`pnpm test\` before opening a PR.
  See docs/adding-a-tool.md for the full checklist.`);
};

main();
