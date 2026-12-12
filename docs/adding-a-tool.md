# Adding a tool

Every tool is one folder. Nothing else needs editing: the catalog, routes, search index, sitemap, category pages and share images all pick it up automatically.

## 1. Scaffold it

```sh
pnpm new-tool <category> <slug> "Tool Name"
# e.g.
pnpm new-tool text case-converter "Case Converter"
```

This creates `tools/<category>/<slug>/` and regenerates the catalog. The tool starts as a **draft**: it shows up in `pnpm dev` (at `/tools/<slug>`) but is left out of builds, tests, listings and the sitemap until you publish it.

- `category` must be one of the slugs in [`catalog/categories.ts`](../catalog/categories.ts). TypeScript rejects anything else.
- `slug` becomes the URL (`/tools/<slug>`). **Never change it after publishing**; it is what search engines index.

## 2. The files

| File            | What goes in it                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `meta.ts`       | Name, SEO title, description, tagline, category, audiences, keywords, icon, related tools, dates, status. Loaded on every listing, so keep it small. |
| `logic.ts`      | The tool's pure functions. No React, no DOM, so they are easy to test.                                                                               |
| `logic.test.ts` | Vitest tests for `logic.ts`. Cover the edge cases users will hit (empty input, unicode, huge input, invalid input).                                  |
| `tool.tsx`      | The interactive UI (`"use client"`, default export, no props). Loaded only on its own page, as its own chunk.                                        |
| `content.ts`    | The SEO copy shown below the tool: how-to steps, article sections, use cases and FAQ. Loaded only on the tool's page.                                |

Use the shared building blocks in `components/ui/` (`Button`, `Textarea`, `Input`, `Select`, `Checkbox`, `SegmentedControl`, `CopyButton`, `Stat`) so every tool looks and behaves the same.

## 3. Write the meta

- **`description`** (50–160 characters): the meta description. Say what the tool does and that it runs in the browser.
- **`tagline`** (up to 90 characters): shown under the H1 and on cards.
- **`seoTitle`** (optional, up to 60 characters): the `<title>` if it should differ from the name, e.g. `"Word Counter: Count Words, Characters and Reading Time"`.
- **`keywords`** (3 or more): the phrases people actually search for, including synonyms. They also power the site search.
- **`audiences`**: who it is for, from [`catalog/audiences.ts`](../catalog/audiences.ts). Drives the `/for/<role>` pages.
- **`icon`**: any [Lucide](https://lucide.dev/icons) icon.
- **`related`**: hand-picked related tool slugs. Same-category and same-audience tools are added automatically.
- **`addedAt` / `updatedAt`**: `YYYY-MM-DD`. Bump `updatedAt` on meaningful changes; it feeds the sitemap.
- **`featured`**: pins the tool to the home page.

## 4. Write the content

The content is what makes a tool page rank. Write for a person who just landed from search:

- **`howTo`**: 3–6 short steps.
- **`sections`**: at least 2 sections and 250+ words in total. Explain what the tool does, how it works and any gotchas. Wrap inline code in backticks.
- **`useCases`**: at least 2 bullets about who uses it and why.
- **`faq`**: at least 3 questions people really ask. Answers are plain text; they are also published as FAQ structured data.

Be accurate. Don't claim speeds, limits or behaviour you haven't checked.

## 5. Publish

1. Set `status` to `"stable"` (or `"beta"` to show a Beta badge).
2. Run `pnpm test`. The catalog tests check that the folder, slug and category match, that references exist, and that the meta and content meet the minimums above with no `TODO`s left.
3. Run `pnpm lint && pnpm typecheck && pnpm build`.
4. Open a PR.

## Things to keep in mind

- **Privacy is the product.** Tools must never send user input over the network. If a tool needs extra browser capabilities (`blob:`, web workers, WebAssembly), widen the Content-Security-Policy in [`next.config.ts`](../next.config.ts) for that need only.
- **Heavy libraries** (PDF, image or video processing) should be imported inside `tool.tsx` or lazily on first use, never from `meta.ts` or `content.ts`.
- **New categories or audiences**: add them to `catalog/categories.ts` or `catalog/audiences.ts`. They appear on the site as soon as they have one public tool. Their slugs are URLs too, so never rename them.
