# ToolRoom

Free browser tools. Every tool runs locally in your browser, so your data never leaves your device. From PDF, image and office tools to calculators for money, tax and [chemistry labs](https://tools.tatvarthsystems.com/categories/chemistry), and field tools for [oil and gas](https://tools.tatvarthsystems.com/categories/petroleum).

Live at [tools.tatvarthsystems.com](https://tools.tatvarthsystems.com). Built with Next.js (App Router) and Tailwind CSS, deployed to Cloudflare Workers with OpenNext.

## Getting started

```sh
pnpm install   # also generates the tool catalog
pnpm dev       # http://localhost:3000
```

The first `pnpm dev` or `pnpm build` downloads the speech model (about 80 MB) and keeps it in `node_modules/.cache`.

| Command                                       | What it does                                                               |
| --------------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm dev`                                    | Start the dev server (draft tools are visible here only).                  |
| `pnpm new-tool <category> <group> <slug>`     | Scaffold a new tool. See [docs/adding-a-tool.md](./docs/adding-a-tool.md). |
| `pnpm gen:catalog`                            | Regenerate the tool registry after adding or removing a tool folder.       |
| `pnpm test`                                   | Unit tests plus catalog integrity and content checks.                      |
| `pnpm lint` / `pnpm typecheck` / `pnpm build` | The same checks CI runs.                                                   |
| `pnpm preview`                                | Build and run the Cloudflare Worker locally.                               |
| `pnpm deploy`                                 | Build and deploy to Cloudflare.                                            |

## How it is organised

```
app/                  Routes: home, /tools, /tools/[slug], /categories, /categories/[category],
                      /categories/[category]/[group], /for, /for/[audience], static pages,
                      sitemap, robots, llms.txt, manifest and /search-index.json
tools/<category>/<slug>/
  meta.ts             Catalog entry (name, SEO, category, audiences, keywords…)
  content.ts          SEO copy for the tool page (how-to, article, FAQ)
  tool.tsx            The interactive UI, code-split per tool
  logic.ts(+ .test)   Pure, tested logic
tools/<category>/_<name>/
                      Code shared by several tools in a category, e.g. files/_mail; never a page
catalog/              Categories and groups, roles, planned tools, types, getters and integrity tests
  generated/          Registry built from tools/ by scripts/generate-catalog.mts (gitignored)
components/
  ui/                 Design-system primitives (Button, Card, Textarea…)
  layout/             App shell: header, sidebar (drawer on mobile), footer, search palette
  catalog/            Tool cards and rows, category index, group sections, directory
  tool/               Tool page sections (header, how-to, article, FAQ…) and shared calculator parts
lib/                  Site config, SEO and JSON-LD helpers, search, storage, theme, money, dates, GST
scripts/              Catalog generator, new-tool scaffolder, and what runs before a build
docs/                 Contributor guides
```

Key ideas:

- **One folder per tool.** The catalog is generated from the `tools/` folder, so tools never conflict in a shared registry file.
- **Static everything.** Every page is prerendered at build time; unknown URLs return 404.
- **Per-tool code splitting.** A tool page only downloads that tool's code.
- **Drafts.** `status: "draft"` tools are visible in `pnpm dev` only.
- **Privacy.** Tools must never send user input over the network. Saving on the device is opt-in and off by default.
- **At home in several countries.** Tools that follow one country's rules are separate pages with their own copy: Indian ones in the business and calculator categories, the others in `country-tools`, marked with `country` in their meta. General money tools open in the currency of the visitor's region, guessed from the time zone and language on the device (`lib/home-currency.ts`). The server always renders rupees and Indian digit grouping, and the browser switches after hydration.
- **Figures that change.** Tax rates, legal limits and the limits and picture sizes of social platforms carry their source and the date checked. [docs/adding-a-tool.md](./docs/adding-a-tool.md#rates-and-rules) lists which to review and when.

## License

Copyright (c) 2026 Tatvarth Systems LLP. All rights reserved. See [LICENSE](./LICENSE) for details.

The model in `assets/models/modnet/` (MODNet, finds people in photos) is licensed under the Apache License 2.0; its folder holds the license and the source.

7-Zip (opens RAR, 7z and other archives) is licensed under the GNU LGPL with the unRAR restriction. `scripts/copy-pdf-assets.mts` copies it unchanged into `public/7zip/`, together with its licenses and a notice.

LAME (writes MP3 files) is licensed under the GNU LGPL. `scripts/copy-pdf-assets.mts` copies it unchanged into `public/media/`, beside libFLAC and RNNoise (both BSD), with their licenses and a notice.

Whisper base by OpenAI (turns speech into text), Transformers.js (both Apache License 2.0) and ONNX Runtime (MIT) are served from `public/speech/`. `scripts/fetch-speech-model.mts` fetches the model in one fixed version at build time, checks it and adds the licenses and a notice.

The Outlook samples in `tools/files/_mail/fixtures/` come from Apache POI (Apache License 2.0) and the RAR samples in `tools/files/_kit/fixtures/` from libarchive (BSD). Both are used only in tests; each folder holds the license and the source.

OpenChemLib (draws chemical structures) is licensed under the BSD 3-Clause License. It is part of the code of two pages; `scripts/copy-pdf-assets.mts` puts its license into `public/openchemlib/`.

Fonts in `assets/fonts/` (Inter, used for share images) are licensed under the SIL Open Font License 1.1; see the license file alongside them.

For licensing questions, contact [legal@tatvarthsystems.com](mailto:legal@tatvarthsystems.com).
