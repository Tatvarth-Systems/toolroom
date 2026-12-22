# Adding a tool

Every tool is one folder. Nothing else needs editing: the catalog, routes, search index, sitemap, category and group pages and share images all pick it up automatically.

## How the catalog is organised

```
Category (e.g. Developer)            /categories/developer
└── Group (e.g. Encoders and decoders) /categories/developer/encoders
    └── Tool (e.g. Base64 Encoder)     /tools/base64-encoder
```

- **Categories** and their **groups** live in [`catalog/categories.ts`](../catalog/categories.ts). Every tool belongs to exactly one group. Every category and group has its own indexed page, in the sitemap and with its own share image, so each carries its own SEO copy: `title` (at most 49 characters, since " | ToolRoom" is appended), `description` (50–160 characters) and `intro`. Every category and role needs an `faq` of at least 3 questions; a group FAQ is optional and worth adding once the group has live tools. Tests enforce all of this. FAQ answers are published as FAQ structured data, so keep them true to what the tools actually do.
- **Roles** (`/for/<role>`) live in [`catalog/audiences.ts`](../catalog/audiences.ts). A tool lists the roles it serves; a role can hand-pick `featured` "start here" tools.
- **Planned tools** live in [`catalog/planned.ts`](../catalog/planned.ts) and show as "Coming soon" in their group. When a live tool ships with the same slug, its planned entry disappears automatically.
- Category, group and tool slugs are all URLs. **Never rename one** after it ships.

## 1. Scaffold it

```sh
pnpm new-tool <category> <group> <slug> ["Tool Name"]
# e.g.
pnpm new-tool text case-and-cleanup case-converter "Case Converter"
```

This creates `tools/<category>/<slug>/` and regenerates the catalog. The tool starts as a **draft**: it shows up in `pnpm dev` (at `/tools/<slug>`) but is left out of builds, tests, listings and the sitemap until you publish it.

- `category` and `group` must exist in [`catalog/categories.ts`](../catalog/categories.ts). The script checks both, and `defineTool` makes TypeScript reject a group from another category.
- If the slug matches a planned tool, the planned name is used by default. Using the planned slug is what moves it out of "Coming soon".
- `slug` becomes the URL (`/tools/<slug>`). **Never change it after publishing**; it is what search engines index.

## 2. The files

| File            | What goes in it                                                                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `meta.ts`       | Name, SEO title, description, tagline, category, group, audiences, keywords, icon, related tools, dates, status, processing. Loaded on every listing, so keep it small. |
| `logic.ts`      | The tool's pure functions. No React, no DOM, so they are easy to test.                                                                                                  |
| `logic.test.ts` | Vitest tests for `logic.ts`. Cover the edge cases users will hit (empty input, unicode, huge input, invalid input).                                                     |
| `tool.tsx`      | The interactive UI (`"use client"`, default export, no props). Loaded only on its own page, as its own chunk.                                                           |
| `content.ts`    | The SEO copy shown below the tool: how-to steps, article sections, use cases and FAQ. Loaded only on the tool's page.                                                   |

Use the shared building blocks in `components/ui/` (`Button`, `Textarea`, `Input`, `Select`, `Checkbox`, `SegmentedControl`, `CopyButton`, `Stat`) so every tool looks and behaves the same.

**Calculators** have their own shared parts, so most need little more than `logic.ts` and a form:

- `components/tool/figures.tsx`: `useFigures` keeps the typed figures, reads them with rules and gives each `NumberField` its props. `FigureActions` adds the Clear button.
- `components/tool/calculator.tsx`: the two-column layout, the main answer and the result rows.
- `components/tool/working.tsx`: "How this was worked out". Every calculator should show its steps.
- `components/tool/sales-tax.tsx`: a complete add, remove and work-back form for any sales tax.
- `components/tool/number-check.tsx`: pass or fail marks and a list with CSV, for checking registration numbers.
- `lib/money.ts`, `lib/dates.ts` and `lib/csv.ts`: rounding, lakh and crore grouping, lenient number reading, day sums and safe CSV.

**Code shared by a few tools in one category** goes in a folder starting with `_`, such as `tools/business/_documents/`, which powers the invoice, quotation, receipt and salary slip tools. The catalog generator skips these folders, so they never become pages. To add another document, copy a small one such as `quotation-generator`: it is mostly a config of labels and fields. A document with its own form, such as `rent-receipt-generator`, brings a `kind.ts` instead. Two options there are easy to miss: `pages` makes several documents from one form (a receipt for each month), and `ownDetails` keeps the names in it apart from the saved business details. Set `ownDetails` whenever the person on the document isn’t the visitor’s own business.

The data tools share `tools/data/_table/`: a CSV parser and writer (`csv.ts`), table helpers and type detection (`table.ts`), encoding detection for opened files (`decode.ts`), and the input box with file drop, the windowed `DataGrid` and the output panel with Copy and Download. A new data tool usually needs only its own `logic.ts` and a form built from these.

## 3. Write the meta

- **`description`** (50–160 characters): the meta description. Say what the tool does and that it runs in the browser.
- **`tagline`** (up to 90 characters): shown under the H1 and on cards.
- **`seoTitle`** (optional, up to 60 characters): the `<title>` if it should differ from the name, e.g. `"Word Counter: Count Words, Characters and Reading Time"`.
- **`keywords`** (3 or more): the phrases people actually search for, including synonyms. They also power the site search.
- **`audiences`**: who it is for, from [`catalog/audiences.ts`](../catalog/audiences.ts). Drives the `/for/<role>` pages.
- **`icon`**: any [Lucide](https://lucide.dev/icons) icon.
- **`group`**: the group within the category. Related tools and "More in this group" links come from it.
- **`related`**: hand-picked related tool slugs. Same-group, same-category and same-audience tools are added automatically.
- **`processing`** (optional, default `"browser"`): set `"server"` only if the tool genuinely needs a server for part of its job. The tool page then says so plainly instead of showing "Runs in your browser". Site-wide privacy copy depends on this being accurate, and the privacy policy says no tool uses a server, so update it first (see [Things to keep in mind](#things-to-keep-in-mind)).
- **`country`** (optional): `"AU"`, `"CA"`, `"GB"` or `"US"`, only for a tool built on one country's rules outside India. It shows a country badge and sets the page's share locale. Leave it out everywhere else.
- **`addedAt` / `updatedAt`**: `YYYY-MM-DD`. Bump `updatedAt` on meaningful changes; it feeds the sitemap.
- **`featured`**: pins the tool to the home page.

## 4. Write the content

The content is what makes a tool page rank. Write for a person who just landed from search:

- **`howTo`**: 3–6 short steps.
- **`sections`**: at least 2 sections and 250+ words in total. Explain what the tool does, how it works and any gotchas. Wrap inline code in backticks. A section can also have a `formula` (one per line) and a `table`. Link to other tools with `[label](/tools/slug)`; tests check that every link works.
- **`useCases`**: at least 2 bullets about who uses it and why.
- **`faq`**: at least 3 questions people really ask. Answers are plain text; they are also published as FAQ structured data.

Be accurate. Don't claim speeds, limits or behaviour you haven't checked. Write each page for its own search: tests reject a paragraph, title or description that another tool already uses.

### Rates and rules

- Take tax rates, limits and legal rules from official sources only, and leave out anything you can't confirm.
- Keep them as constants with the source and the date checked in a comment, as in `tools/business/tds-calculator/rules.ts`.
- Test the figures in the copy against `logic.ts`, so an example can't drift from what the tool says.
- Let people type their own rate where rates change often.

These need a look on a schedule:

| What                      | Where                                                             | When                                    |
| ------------------------- | ----------------------------------------------------------------- | --------------------------------------- |
| Bank of England rate      | `tools/business/uk-late-payment-interest-calculator/bank-rate.ts` | Just after 30 June and 31 December      |
| RBI Bank Rate             | `tools/business/msme-interest-calculator/bank-rates.ts`           | After each RBI policy meeting           |
| US Social Security limit  | `tools/business/us-self-employment-tax-calculator/logic.ts`       | Every October                           |
| TDS rates and limits      | `tools/business/tds-calculator/rules.ts`                          | After the Union Budget, and every April |
| GST rates                 | `lib/gst.ts`                                                      | After each GST Council meeting          |
| Landlord PAN limit (HRA)  | `tools/business/rent-receipt-generator/logic.ts`                  | After the Union Budget, and every April |
| GS1 barcode sizes         | `tools/business/barcode-generator/logic.ts`                       | Every January                           |
| Canadian GST, HST and PST | `tools/business/canada-sales-tax-calculator/logic.ts`             | Every April                             |

## 5. Publish

1. Set `status` to `"stable"` (or `"beta"` to show a Beta badge).
2. Run `pnpm test`. The catalog tests check that the folder, slug and category match, that references exist, and that the meta and content meet the minimums above with no `TODO`s left.
3. Run `pnpm lint && pnpm typecheck && pnpm build`.
4. Open a PR.

## Things to keep in mind

- **Privacy is the product.** Tools must never send user input over the network. If a tool needs extra browser capabilities (`blob:`, web workers, WebAssembly), widen the Content-Security-Policy in [`next.config.ts`](../next.config.ts) for that need only.
- **The privacy policy lives in the `tatvarthsystems-web` repo**, in `content/toolroom/privacy.tsx`, and is published at [tatvarthsystems.com/toolroom/privacy](https://tatvarthsystems.com/toolroom/privacy). It names every local storage key and says no tool uses a server. Publish the updated policy there before shipping a tool that saves something new or needs a server.
- **Heavy libraries** (PDF, image or video processing) should be imported inside `tool.tsx` or lazily on first use, never from `meta.ts` or `content.ts`.
- **Links** in components go through `next/link` for internal pages, `ExternalLink` (`components/ui/external-link.tsx`, opens in a new tab with `rel="noopener noreferrer"`) for other sites, and `MailLink` for email. ESLint rejects a raw `<a>`.
- **New groups**: add them to the category's `groups` with full SEO copy (the tests check the lengths) and at least one live or planned tool, so the page is never empty.
- **New categories or audiences**: add them to `catalog/categories.ts` or `catalog/audiences.ts`. Category pages exist from day one; a role page appears once it has a public tool. Their slugs are URLs too, so never rename them.
