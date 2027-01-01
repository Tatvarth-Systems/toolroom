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
- Category, group and tool slugs are all URLs. **Never rename one** after it ships. If a group has to go, move its tools and add a permanent redirect for its page and its share image in [`next.config.ts`](../next.config.ts), as was done for `business/tax-by-country`.

### Which roles?

- List a role in `audiences` if people in it would use the tool for their work, not only because they could. Most tools have two to four.
- A tool that a role features has to list that role; a test checks it.

### Which group?

- Look for the tool's closest siblings and put it beside them. If someone who needs the tool would search the group's name, it fits.
- What the tool does decides, not who built it for whom or which shared code it uses. People are covered by `audiences`, and code can be imported from another category with `@/tools/<category>/_kit/…`.
- Tools that follow the rules of one country other than India go into `country-tools` and set `country`. Tools for India go with their subject.
- A new category or group is a reason to look through the old ones for tools that now belong there. Moving a tool is safe: `git mv` its folder, change `category` and `group` in `meta.ts`, and update the copy of both groups in `catalog/categories.ts`. Its address has no category in it and stays the same.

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

- `components/tool/currency-select.tsx`: `useCurrency` for money tools that aren't tied to one country. The page is built in rupees and then opens in the currency of the visitor's region, guessed on the device by `lib/home-currency.ts` from the time zone and language. Use its `abroad` or `home` to give `useFigures` and `useRows` example amounts that make sense there. A choice of currency never changes an amount.
- `tools/calculators/_kit/`: loan schedules (`loan.ts`, `loan-table.tsx`), loan terms (`term.tsx`), exact fractions (`rational.ts`), pasted lists of numbers (`number-list.ts`), rows that can be added and removed (`rows.tsx`), height and weight (`body.tsx`, `body-units.ts`), room sizes (`room.ts`) and splitting money to the last paisa (`share-out.ts`).

**Unit converters** are mostly data. `tools/converters/_kit/units.ts` holds the maths and `unit-converter.tsx` the whole page, so a new one needs a list of units with exact factors and the source of each factor in a comment.

**Date and time tools** share `tools/time/_kit/`:

- Dates: `calendar.ts`, and `use-today.ts` for tools that open on today's date. The server can't know the visitor's date, so anything that depends on it waits for the browser.
- Time zones: `zones.ts` (offsets and local times from `Intl`) and `zone-picker.tsx`.
- Timers: `countdown.ts` and `use-countdown.ts` work from the moment a timer should end, never by counting ticks, and `alarm.ts` books the sound ahead on the Web Audio clock, so both stay right in a background tab. `timer-face.tsx` is the large display, and `use-page.ts` sets the tab title, keeps the screen on and listens for shortcuts.
- `use-hash.ts`: keeps a tool's setup after the `#` in the address. Browsers never send that part to a server, so it can be shared by link without storing anything.

**QR codes**: `lib/qr.ts` draws them and `tools/business/qr-code-scanner/decode.ts` reads them. The reader (jsQR) loads in the browser only. `next.config.ts` allows the camera for this site because of the scanner; start it only when the visitor presses a button, and stop it when they leave.

**Code shared by a few tools in one category** goes in a folder starting with `_`, such as `tools/business/_documents/`, which powers the invoice, quotation, receipt and salary slip tools. The catalog generator skips these folders, so they never become pages. To add another document, copy a small one such as `quotation-generator`: it is mostly a config of labels and fields. A document with its own form, such as `rent-receipt-generator`, brings a `kind.ts` instead. Two options there are easy to miss: `pages` makes several documents from one form (a receipt for each month), and `ownDetails` keeps the names in it apart from the saved business details. Set `ownDetails` whenever the person on the document isn’t the visitor’s own business.

Documents that aren't tied to India, such as `invoice-generator`, use `tools/business/_billing/` for their draft, tax, form and view, and `_documents/` for everything else. `regions.ts` holds the usual tax, paper and example for each currency. A view can ask for US Letter with `paper: "letter"`, and `signature.none` leaves out the space to sign. The fields `taxNumber` and `howToPay` are saved with the business details that all document tools share.

Calculators for parcels and freight share their units in `tools/business/_shipping/units.ts`.

The data tools share `tools/data/_table/`. A new data tool usually needs only its own `logic.ts` and a form built from these:

- Parsing and values: `csv.ts` (CSV parser and writer with separator detection), `table.ts` (headers, type detection, lenient numbers such as `₹1,25,000`, sorting), `dates.ts` (day- or month-first dates to ISO), `decode.ts` (text encoding of opened files), `json-path.ts` (JSONPath and JSON Pointer for a node) and `format.ts` (JSON helpers, byte sizes, counts, file renaming).
- Input: `data-input.tsx` (`useDataSource` and `DataInput`: paste box, file drop, Open file and Sample), `file-drop.tsx` and `file-list.tsx` for tools that take several files.
- Output: `output-panel.tsx` (text output with Copy and Download, previewing only the first 200,000 characters), `csv-output.tsx` (CSV result with separator and Excel-marker controls, plus `ResultPreview`), `data-grid.tsx` (windowed table that stays smooth with 100,000 rows) and `zip.ts` (ZIP of several files).
- Controls: `controls.tsx` (`OptionBar`, `InlineSelect`, `StatusLine`), `column-picker.tsx` (choose columns; its selection is reset when the file's headers change) and `suggest.ts` (picks a sensible label and amount column to start from).
- `use-browser-module.ts`: loads a large library in the browser only. See _Heavy libraries_ below.
- `samples.ts`: the shared sample files. `SALES_CSV` deliberately has a blank city, an `n/a` amount and one huge order, so tools show their warnings on the sample.

### Shared parts for developer tools

Tools in `tools/developer/` share code in `tools/developer/_kit/`. Look there before you write your own:

- Layout: `code-tool.tsx` (options, input, output, status and notes for tools that turn one text into another), `note-list.tsx`, `value-list.tsx` (labelled results with Copy buttons), `pair-rows.tsx` (editable name and value rows), `key-field.tsx`, `zone-select.tsx` and `whole-number-input.tsx`.
- Hooks: `use-async-value.ts` for Web Crypto and other promises, `use-now.ts` for a clock that ticks, and `use-worker-task.ts` with `worker-task.ts` for work that could run away, such as a visitor's regular expression: the task runs in a web worker that is stopped after a time limit, so the page never freezes. The Regex Tester and Find and Replace use it.
- `result.ts`: `success` and `failure`. Readers return a sentence for the visitor instead of throwing.
- Encodings: `bytes.ts` (UTF-8, hex, Base64, Base32), `pem.ts` (PEM and DER), `hashing.ts`, `random.ts` (cryptographic random strings, a fair `randomIndex` and a Fisher–Yates `shuffle`), `ip.ts` (IPv4 and IPv6) and `xml.ts`.
- Commands: `shell.ts` splits a command the way a shell does and quotes words for Bash, PowerShell and Command Prompt. `curl.ts` builds on it.
- `secrets.ts`: recognises secrets by their name or form. Add a new kind of key here, so that every tool that hides secrets learns it. In tests, join sample keys from pieces, because scanners report anything that looks real.

### Shared parts for design tools

Tools in `tools/design/` share code in `tools/design/_kit/`. Every design tool opens with a finished-looking result, offers presets where they help, and gives code to copy or a file to save. Color math lives in `lib/color.ts` (parsing any CSS color, OKLCH, contrast), and `components/ui/color-field.tsx` is the color input.

- Controls and output: `slider.tsx`, `preset-row.tsx`, `layer-picker.tsx`, `code-output.tsx` (code with a Copy button), `color-export.tsx` with `export-colors.ts` (colors as CSS, Tailwind and more, and `tokenName` for safe names in CSS), and `image-size.tsx` (saves a drawing as PNG at a chosen size).
- CSS helpers: `css.ts` (`px`, `fade`, `listProperty`, the `CHECKERBOARD` behind see-through pictures), `shade.ts`, `fluid.ts` (`clamp()` sizes) and `font-stacks.ts` (fonts that come with devices).
- Pictures: `use-picture.ts` and `picture-input.tsx` open, drop or paste a picture, with a drawn sample until then. Pass `openLogo` and `drawLeaf` from `icon-canvas.ts` for tools that take logos, since those may be SVG files.
- SVG: `svg.ts` reads the size of a visitor's SVG, adds missing namespaces and resizes it. `svg-source.tsx` is the input. In `draw-svg.ts`, use `svgUrl` only for SVG that we write, because it shortens the code, and `exactSvgUrl` for SVG from visitors.
- Icons: `icon-canvas.ts` draws icons at any size, `icon-files.ts` writes ICO files and PNG files without transparency, and `icon-preview.tsx` shows them.

**Never put a visitor's SVG into the page as markup.** It may contain scripts. Show it only as an image or a CSS background with a `data:` address, where scripts don't run.

### Matching two lists

`gstr-2b-reconciliation` and `bank-reconciliation` share `tools/business/_match/`. A new tool that compares two files brings its own `FieldSpec` list, reader and matching rules, and uses these for the rest:

- `columns.ts`: `findLayout` finds the headings, also when they take two rows under a title, and `readPaise` reads amounts such as `1,000.00 Cr`.
- `use-side.ts` and `side-input.tsx`: one of the two files, with its sheet and column choices.
- `report.tsx`: the results by kind, with CSV files. Every kind needs the same headers.

### Shared parts for text tools

Tools in `tools/text/` share code in `tools/text/_kit/`. They also reuse `useDataSource`, `DataInput`, `OutputPanel` and `OptionBar` from `tools/data/_table/`.

- Splitting text: `segment.ts` (words with their positions, characters as people see them, sentences, UTF-8 size and the English `STOP_WORDS` list, all on `Intl.Segmenter`) and `lines.ts` (`splitLines`, where a final line break closes the last line rather than adding an empty one, `mapLines`, which rewrites each line and keeps every line break as it was, `lineKey`, which decides when two lines count as the same, `joinLinesLike`, which writes a list back with the original line endings, line-ending detection and a natural-order collator). Every tool that compares lines uses `lineKey`, so removing duplicates, counting unique lines and comparing lists always agree.
- Numbers: `format.ts` formats counts with Indian digit grouping, one-decimal figures and plurals such as "3 lines". `numbers.ts` finds numbers as people write them (`₹1,25,000`, `-₹50`, `12.5%`, European `1.234,56`) and reads their values; Sort Lines and the Number Extractor both use it.
- Lists: `items.ts` splits a list at lines, commas or other separators, and guesses which when asked. `escapes.ts` reads `\n` and `\t` typed into one-line boxes such as a separator or a prefix.
- Extractors: `extract.ts` counts repeats (`tally`), filters by comma-separated terms and joins results, and `extract-tool.tsx` is the shared layout with an output separator and a CSV download. Pass `readCopiedHtml` to read the HTML of content copied from a web page, so link targets are searched too.
- Layout: `text-tool.tsx` (options, input and result side by side with a one-line summary, for tools that turn one text into another; pass `list` for tools that work on one item per line, which swaps in a monospaced `DataInput` and result), `prose-input.tsx` (a writing box with readable type and spell check, plus Open file, Sample and Clear, for prose; use `DataInput` for lists, code and HTML), `text-output.tsx` (the result box with Copy, Download and Use as input, which passes the result back in so steps can be chained), `inline-text.tsx` (a small labelled text box for option bars), `stat-grid.tsx` (a grid of totals) and `marked-text.tsx` (text with stretches highlighted in red, amber or orange, each with a hover note).
- Text tools reuse logic across folders where a job is shared: the Case Converter takes its Title Case from `title-case-converter/logic.ts`, and the Text Cleaner uses the Unicode Inspector's cleaning and `remove-extra-spaces/logic.ts`, so the same input always gets the same treatment. The Slug Generator writes Devanagari in English letters with `slug-generator/devanagari.ts`, and the Random Picker draws with the developer kit's `randomIndex` and `shuffle`.
- Random output (the Lorem Ipsum Generator, the Random Picker) is made only in the browser: wait for `useHydrated()` from `lib/use-hydrated.ts` or a button press, so the server-rendered page and the first browser render agree. A counter in state, read with `void round` inside `useMemo`, gives a "New text" or "Pick again" button.
- Markdown: `markdown.ts` renders GitHub Flavored Markdown with marked and cleans HTML with DOMPurify (`sanitizeHtml`, and `sanitizeWithReport` to name what was removed). It is large and needs a DOM, so load it with `useBrowserModule`, and keep a tool's settings in a light `options.ts` so `tool.tsx` never imports the heavy module (see `markdown-to-html`). `markdown-text.ts` has the helpers that need no library (GitHub-style heading anchors, a standalone HTML page, file names), and `markdown-preview.tsx` shows cleaned HTML with readable styles, opens links in a new tab and has a Copy formatted button for pasting into email or Docs. Tests for code that needs a DOM are named `*.dom.test.ts`: they run in jsdom, after the other tests, so jsdom's slow start doesn't upset tests that time themselves.

### Shared parts for social tools

Tools in `tools/social/` share code in `tools/social/_kit/` and `tools/social/_maker/`. No tool connects to an account or a platform. A page named after a platform says that it isn't connected to it, and uses no logo.

- Limits: `platforms.ts` holds the text limits of every platform with their sources, and `count.ts` counts as each platform does. The general Character Counter reads them too, so the pages can't disagree.
- Sizes: `image-sizes.ts` holds the picture sizes and `safe-zones.ts` the parts of upright videos that apps cover. A figure that the platform doesn't publish is marked `reported` or called approximate on the page. Never copy a size from a blog without that mark.
- Styled text: `letter-styles.ts` and `fancy-styles.ts` map letters to Unicode styles and back, `flip.ts` and `glitch.ts` do the rest, and `style-page.tsx` is the page for a single style.
- Text and links: `writing-box.tsx`, `limit-bar.tsx`, `post-preview.tsx`, `tags.ts` (hashtags and mentions), `link-row.tsx` and `link-qr.tsx`.
- Image maker: `_maker/maker.tsx` is the whole editor. A new page for one job is a list of sizes, a list of templates (`templates.ts`), and perhaps a preview. Guides come from `size-guides.ts`. The tests check that the words of every template stay where the platform shows them.
- Many pictures from one text: `_maker/deck.tsx` with `blocks.ts`, used for quotes and slides. It saves a ZIP or a PDF.
- Promise nothing about reach or ranking.

**Before adding a page for one more platform or style**, check that the job differs. A page that only swaps the name of the platform belongs into the existing tool.

### Shared parts for PDF tools

Tools in `tools/pdf/` share code in `tools/pdf/_kit/`. Two libraries do the work and never meet: pdf.js shows pages on screen, and `@cantoo/pdf-lib` writes files in a worker.

- Opening files: wrap a tool that takes one PDF in `SinglePdf` (`pdf-input.tsx`). It handles choosing, the sample, passwords, files whose author set limits, and damaged files, then hands over an `OpenPdf`. Tools that take several use `usePdfs`.
- Jobs: a tool's `logic.ts` exports a function that takes plain data and returns `OutputFile[]`. Name it in `jobs.ts` and run it with `RunBar`, which adds progress, Cancel, saving and the ZIP. Keep the `input` object the same while nothing changes (`useMemo`), because a result is shown only for the input it was made from. Import only types from `logic.ts` in `tool.tsx`; helpers that the page needs go in a file without pdf-lib, such as `split-pdf/parts.ts`.
- Pages: `page-grid.tsx` shows page pictures to choose or drag, `page-choice.tsx` adds the box for ranges, and `page-ranges.ts` reads `1-3, 7, 10-`.
- Results to judge before saving: a tool that changes how a file looks or how large it is uses `ResultPanel` (`result-panel.tsx`). It shows the sizes and the pages before and after, and saves only on Download. Its task may combine worker jobs with drawing on the page, and says in plain words when the result is no better than the original.
- Pictures: `pictures.ts` finds, reads and replaces the pictures of a file, `shrink.ts` makes them smaller, and `color-space.ts` reads their colors. What a tool can't read stays as it is. Leave it alone and say so; never guess.
- Page code: `content-code.ts` reads and changes the drawing commands of a page, and `page-code.ts` follows them into forms and patterns. `placement.ts` turns a place on the screen into a place on the page, also for turned and cropped pages.
- Pages as pictures: `raster.ts` draws pages in the browser, to measure them (`inspectPages`) or to build a file of pictures (`as-pictures.ts`). The text of such a file can't be selected any more, so always make it a choice and say what is lost.
- Paper: plan sheets with the helpers in `sheet-plan.ts` and `paper.ts` (points, with the origin at the lower left), show them with `SheetPreview` and save them with `SheetsSave`. `sheets.ts` places pages as vector forms, so text stays sharp, but links and bookmarks are gone. To change pages that people go on reading on screen, change them in place instead, as `cut-pages.ts` and `resize-pdf-pages/logic.ts` do.
- Marking an area: `CropEditor` works with mouse, touch and arrow keys and gives a `View`, in shares of the page as shown. `usePrintedAreas` finds where pages are printed. A crop only hides the rest, so say so.
- Reading text: `readPages` (`read-pages.ts`) gives the words of a page with their places, on request with fonts and ruled lines. `page-text.ts` joins them into lines and paragraphs in reading order, and `tables.ts` finds tables. Scans have no words: check for that, say so and point to OCR PDF. `paragraphs.ts` turns lines into headings, lists and paragraphs across pages and finds running headers and footers; PDF to Text, PDF to Word and OCR PDF share it.
- Work that starts by itself, such as reading a file after it is opened: use `AutoTask` instead of a button. It shows progress and Cancel.
- Saving canvases: use `writeCanvas` (`canvas-file.ts`), which writes the dots per inch into the file, and ask `canHold` first, because browsers return empty pictures when a canvas is too large.
- Pictures into a PDF: a JPEG goes in unchanged, see `images-to-pdf/logic.ts`. Leave out its metadata, keep its color profile and follow its orientation.
- Printing: text that has to be set by the browser goes into a `.print-only` element right under `<body>`, as in `markdown-to-pdf`. `usePrintTitle` names the file. Pictures must come from the visitor, never from an address in the text.
- Marks on pages: `tools/pdf/_marks/` holds text, pictures, shapes, lines and pen strokes as plain data (`marks.ts`), measured in points from the top left of the page as people see it. `MarkView` shows them on screen and `draw-marks.ts` writes them into the file, so both look the same. For the same kind of mark on many pages, plan them in a `plan.ts`, show them with `StampPreview` and save them with the job `stamp`. `useClashes` finds pages that have print in the same place.
- Fonts for marks: `fonts.ts` lists them and `useFaces` loads them. Wait for it before you measure. Letters that the fonts lack, such as Hindi, are put in as a picture; use `isWritable` to tell the visitor. A new font needs an open license, which goes into `fonts/OFL.txt`, and has to be named in `letters.ts`.
- Editing by hand: `tools/pdf/_editor/` has the scrolling pages (`PageStack`, which keeps only those near the view), and `useEditor` with `EditorPages`, `ToolButtons` and `Properties` for adding, moving and changing marks with undo. Something that is covered stays in the file, so say so. The tools `redact-text` and `redact-area` mark places to take out; `redact-pdf/save.ts` turns those pages into pictures and checks that no text is left on them.
- Exact places of words: ask `readPages` for `letters`, which reads the width of every letter. Without it, places inside a line are estimated, which is fine for a table and wrong for a box that has to hide a name.
- Lists of files that are all treated alike: `FileList` (`file-list.tsx`) shows each file with its password box, warning or error. `makeUnique` keeps names in a ZIP apart.
- Details of a file: `xmp.ts` and `pdf-date.ts` read and write title, author and dates. They are stored twice, in the Info dictionary and in XMP, so always change both.
- Passwords and limits: limits on printing and copying are only a request to other programs. Never call them protection. Tools that take them off ask first whether the visitor is allowed to.
- Form fields: `_kit/flatten.ts` turns them into plain content. `fill-pdf-form/read-fields.ts` reads them from pdf.js, and its `logic.ts` writes answers as values and as pictures.
- Samples: pass `sample` to `SinglePdf` for a file that shows the tool at its best. `sample-scans.ts` draws them in the browser, and `sample-papers.ts` writes documents and a form, and `sample-checks.ts` has files with private details, two versions of a contract, a draft with comments and an attachment, and a locked file.
- Building files: use `reshape` or `assemble` from `assemble.ts`, not pdf-lib's `copyPages`, which copies whole pages that a link leads to and loses form fields and bookmarks. Always save with `saveDocument`, which leaves out objects nothing uses. pdf-lib would write them, so a deleted page would still be in the file. To save a file with the same pages, pass `keepPages` to `reshape`.
- Tests: `fixtures.ts` makes small PDFs with fields, links, bookmarks and passwords. `textIn` finds text anywhere in a file, also in parts no page shows; use it to prove that something is gone.
- Text recognition: `ocr-pdf/` runs Tesseract in the browser, in English and Hindi. The words go behind the picture of the page with `hidden-text.ts`, which needs no font that can be seen. Its own cache in IndexedDB is switched off, because the site stores nothing about files.
- Word files: `tools/pdf/_word/` lays out a DOCX as pages. `prepare.ts` mends what docx-preview doesn't support, `draw.ts` draws the document and cleans it, and `paginate.ts` cuts it into pages. `WordPagesView` shows them. Word to PDF prints these pages, and PDF to Word uses them as its preview. Leave out addresses that could load or run something, as `clean` does.
- `scripts/copy-pdf-assets.mts` copies the fonts, character maps and decoders of pdf.js to `public/pdfjs/`, and the engine and languages for text recognition, so nothing is loaded from another site.

### Shared parts for image tools

Tools in `tools/image/` share code in `tools/image/_kit/`. Pictures are opened, changed and written in one web worker, so the page never freezes.

- Recipes: a tool describes what should happen as a `Recipe` (`make.ts`): turn, tilt, crop, resize, format, quality, file size limit, background and dots per inch. Most tools need only a form that returns one. Import only types from `make.ts` in `tool.tsx`.
- Many pictures: `usePictures` opens them and `useResults` makes a new file from each by itself, again whenever the recipe changes. `PictureList` shows sizes before and after, and saves one file or a ZIP.
- One picture: wrap the tool in `SinglePicture` and save with `SaveOne`, which works only when its button is pressed.
- Opening files: `open.ts` reads what the browser can't. HEIC goes through `heic.ts`, and TIFF through `tiff.ts` with one picture for each page, so pass on `page` beside `file`. Elsewhere, `runJob("open", { file })` gives a HEIC photo as a bitmap, as `openPhoto` does.
- The HEIC reader is libheif under the LGPL. It is served unchanged as its own file in `public/heic/`, with its license, by `scripts/copy-pdf-assets.mts`. Never bundle or change it.
- Converters: `converter.tsx` is the whole page. A new pair needs only the target formats and its own copy, which has to say what is special about that pair.
- Writing files: `encode.ts` uses the same encoders in every browser, because Safari can't write WebP and browsers silently save a PNG when they don't know a format. Import a codec by its file, not by its package, whose entry point needs headers that this site doesn't send.
- `fit-size.ts` finds the best file below a size limit, and `palette.ts` reduces a PNG to 256 colors.
- `paint.ts` turns, tilts, crops and scales in one step. Use it for previews as well, so that they match the saved file. `crop-rect.ts` and `picture-cropper.tsx` mark an area in pixels of the real picture.
- Forms: `photo-rules.ts` holds what exams and passport offices ask for, each with its official source. Change `RULES_CHECKED` only after comparing all of them. `FittedPicture` makes a file of an exact size from a marked part, and `rule-notes.tsx` shows the source.
- Pictures put together from several parts (`caption.ts`, `join.ts`, `ink.ts`) are drawn first and then go through `makeFromBitmap`, so size limits work for them too. `useJob` runs one such job by itself and `MadeView` shows the result.
- Changing the look: a recipe can have a `dress` (`dress.ts`) with light and color (`tone.ts`), marks such as text and arrows (`marks.ts`, `paint-marks.ts`), a watermark, space around the picture (`backdrop.ts`), a border or a round shape. `DressedCanvas` shows the preview with the same code, so both always match. Give lengths in percent of the picture or in its real pixels, never in pixels of the preview.
- Effects: each one is a `Painter` in `effects.ts` that changes pixels in place. Its lengths come from `unit`, one percent of the shorter side, so that a preview looks like the file. `EFFECTS` says which settings the page shows. Device frames are in `mockup.ts`.
- GIFs: `read-gif.ts` and `write-gif.ts` wrap the two libraries, and `palette.ts` picks the colors. Frames are unpacked one at a time and played onto one canvas, because most GIFs store only what changed.
- Drawing on a picture: `useMarks` keeps the marks with undo and redo, `MarkEditor` draws, moves and resizes them by mouse, touch and keyboard, and `MarkFields` holds their settings. Covers are always painted first, so that they hide the picture and never another mark. `useHistory` in `lib/` gives undo and redo to any other value.
- Putting pictures together: a `Layout` (`tiles.ts`) says which part of which picture goes where. `TilesCanvas` shows it and the job `compose` makes the file from it at full size. Plan in pixels of the real pictures and use `scaleToFit` to stay below the size limits. The job `split` does the opposite.
- `PictureOrder` lets people sort pictures by mouse, buttons and keyboard, through `arrange` of `usePictures`. `SaveWork` is the Download button for work that starts only on demand; `SaveOne` is built on it.
- `seam.ts` finds what two scrolled screenshots have in common. It would rather find nothing than cut a page wrongly, so keep its tests when you change a limit.
- Taking backgrounds away: `CutWorkspace` has the preview, the brush, the new background and saving. A tool only says how to cut (`Cut` in `cut-out.ts`): by color (`cut.ts`) or by a person that the model found (`person.ts`, `matte.ts`). Preview and file go through the same steps.
- The model is MODNet (Apache-2.0) in `assets/models/modnet/`, with its source and license. `scripts/copy-pdf-assets.mts` puts it into `public/cutout/` beside ONNX Runtime, which has to stay out of the bundles: import only its types. When you update the package, change `ENGINE_VERSION` and `ENGINE_BYTES` in `engine.ts`; a test compares them. Try another model on real portraits first, since the smaller versions of this one tore holes into faces.
- New files never carry the details of the old one, such as the place it was taken. A picture that is kept as it was goes through `cleanImage` first.
- Show pictures on a canvas or with a `data:` address. The security policy blocks `blob:` addresses.

### Shared parts for file tools

Tools in `tools/files/` share code in `tools/files/_kit/`. All work on files runs in one kind of web worker, `files-worker.ts`.

- Jobs: name a function in `jobs.ts` and it runs in a worker of its own. `useJob` runs it on demand with progress and Cancel, and `useAutoJob` as soon as its input changes. Keep the input the same while nothing changes (`useMemo`). Pages may import types from `jobs.ts`, never the module, or the libraries end up in the page.
- Offline: a job loads its code only when it is needed. Add it to `warmUp`, and pass the matching flag to `FolderDrop`, so that the tool still works when the connection is gone.
- The server bundle: a page that imports a large library for itself has to leave early with `if (import.meta.env.SSR) return`. With `throw`, the import stays in the Worker. Compare its size before and after.
- Opening files: `FolderDrop` takes files and whole folders and keeps their places (`PlacedFile`). `useFiles` and `GatheredFiles` are for tools that collect files.
- Archives: `zip-read.ts` and `zip-write.ts` wrap zip.js. Everything else goes through 7-Zip (`archive-read.ts`, `archive-write.ts`, `engine.ts`), which is served unchanged from `public/7zip/` with its licenses. Never bundle or change it. `inspect.ts` finds programs and archives that unpack to far too much.
- Names: clean every path that comes out of an archive, an email or a list with `safe-path.ts`. It takes out steps to other folders and names that Windows refuses.
- Saving: `SaveCopy` offers a ZIP, or a folder where the browser can write one. `MadeFiles` shows what was saved, and `Failures` lists what couldn't be done and why. One bad file never stops the others.
- Errors: throw a `Problem` with a sentence for the visitor. `explainProblem` turns the errors of the libraries into such sentences.
- Office files: `openOffice` (`office.ts`) reads the parts of a file and follows their links, and copies everything unchanged that a tool doesn't touch. Any change breaks a signature, so say so when `signed` is set. `xml.ts` keeps the text of an XML part exactly as it was.
- Emails: `tools/files/_mail/` reads EML, MSG, winmail.dat and mailboxes into one `Mail`. `clean-html.ts` cleans the text and leaves out everything from the internet, so that a sender never learns that an email was opened. Show it only in the frame of `MailBody`, which can't run scripts.
- Details of files: `file-metadata-viewer/read.ts` picks a reader by content. A reader returns facts, and `notes` for what a person should see first.
- Large files: read with `file.slice` in pieces. `openMbox` and `findBytes` show how to search across the border of two pieces; test every place around it.
- Results have to open elsewhere too. Check new formats with other programs, such as `unzip -t` or Python's `email`, since our own reader forgives its own mistakes.

### Shared parts for media tools

Tools in `tools/media/` share code in `tools/media/_kit/`. Mediabunny reads and writes the files, with the encoders of the browser.

- Jobs: name a function in `jobs.ts` and it runs in a worker of its own through `useJob` or `runJob`, with progress and Cancel. Pages may import types from modules that load Mediabunny, never values: one such import adds 1.5 MB to the Worker.
- Offline: `useWarmUp` loads the engine while the visitor looks for a file. Every job in the `work` list is included. The noise remover and the speech model are too large for that, so only their own tools load them.
- One file: `SingleMedia` opens it and says early when a browser can't read it. Several files: `use-batch.ts` and `clip-list.tsx`.
- Formats: offer only what `support.tsx` and the browser confirm. Firefox can't write AAC, for example. Copy tracks as they are where nothing in them changes; it is faster and loses no quality.
- Sound: `readSound` gives pieces without gaps, `createResampler` changes the rate, `edit-sound.ts` runs a chain of changes and `write-sound.ts` saves it. Never hold a long recording in memory as a whole if a stream will do.
- Saving: `save-target.ts` writes large results straight to the disk where the browser allows it.
- Encoders: LAME, libFLAC and RNNoise are served unchanged from `public/media/` with their licenses. Never bundle them. `blob:` workers stay blocked, so each starts from its own address.
- Devices: `use-device.ts` starts a camera or microphone only after a press, and stops it when the visitor leaves.
- Subtitles: `cues.ts` reads and writes all formats, `cue-list.ts` checks what is hard to read, and `CueEditor` is the whole editor. `overlay.ts` draws text and logos for the preview and the file alike.
- Speech: `SpeechMaker` asks for the language, loads the model and hands over timed text. `speech-files.ts` names the exact files and their checksums; change `SPEECH_VERSION` with every change, because browsers keep the files for good. `speech-parts.ts` cuts recordings at pauses, notices when the model stops early or repeats itself, and builds subtitles. Test a new language on real recordings before you add it to `SPEECH_LANGUAGES`: Hindi, Arabic and French failed with this model.
- Check saved files with other programs, such as `afinfo` or `ffprobe`.

### Shared parts for SEO tools

Tools in `tools/seo/` share code in `tools/seo/_kit/`. A browser can't read other sites, so these tools work on pasted source, files and lists, and say so.

- `page.ts` reads the source of a page (`readPage`) without running it or putting it into our page. It needs a DOM, so call it only once there is text.
- `urls.ts` reads one address or a list of them, with an optional site for short paths, and names the lines it can't read.
- Redirects: `redirects.ts` reads a list of old and new addresses, shortens chains and takes out loops. `redirect-formats.ts` writes the rules for each server, and lists what a format can't express instead of dropping it. `redirect-output.tsx` shows both. After a change, try the Apache rules on a real server (`httpd` comes with macOS), because `%` and `$` have a meaning of their own there.
- Findings: `components/tool/check-list.tsx` shows them as missing, advice or good. No scores: nobody outside a search engine knows the weights.
- Say where a rule comes from. A figure that Google doesn't publish, such as the width of a title, is called an estimate. Promise nothing about ranking.

### Shared parts for office tools

Tools in `tools/office/` share `tools/office/_kit/`:

- `use-work.ts` and `work-bar.tsx`: keep what the visitor made. It is stored in the browser only while "Remember on this device" is ticked, under `toolroom-work-<slug>`, and can be saved to a file and opened again. Each tool brings an `example` and a `restore` function, both defined outside the component. `restore` rebuilds the work field by field with the readers in `work.ts`, because a file can be damaged or changed by hand.
- `draw.ts`: writes pictures as SVG text. Every text goes through `textAt`, which escapes it. `fitText` and `wrapText` keep words inside their box, and `COLORS` holds eight colors that can be read in print.
- `drawing-output.tsx`: shows such a picture and offers it as PNG, SVG or a print on one page. It also has `measureText`, for the browser only.
- `cell.tsx`: a small text field for tables.
- `letter.ts`, `letter-output.tsx`, `letter-docx.ts` and `sender-fields.tsx`: a letter is a list of blocks. The same blocks make the preview, the print and the Word file, so a new kind of block has to be added to both the view and the Word writer. Use `textOr` and `dayOr` for fields that may be blank: they leave a marked gap that `gapsIn` finds.
- `merge.ts`, `list-input.tsx`, `field-checks.ts` and `row-picker.tsx`: lists from Excel and fields such as `{{Name}}` or `{{Amount|words}}`. New formats go into `FORMATS`.
- `sheet.ts` and `sheet-output.tsx`: whole sheets of paper drawn in millimetres, with a print in the real size, PNG and SVG. Measure text with `measureSheet`. The planners, calendars and graph paper use them.
- `use-making.ts` and `making.tsx`: make many files one after the other, with progress and a stop button. Name files with `fileNameOf`, so that a slash in a name can't make a folder.

### Shared parts for device tests

Tools in `tools/device-tests/` listen to real keys, buttons and touches. Rules that keep them usable:

- Listen only after a press, and always leave a way out without a mouse. The keyboard test ends with Esc three times, full-screen pictures with Esc.
- `_kit/full-screen.ts` fills the screen. An iPhone can't do that, so `Cover` in the screen test covers the window with a dialog as well.
- Say what a browser can't measure. The Fn key, the DPI of a mouse and the reason of a fault stay unknown.
- No flicker: quickly changing colors can harm people who are sensitive to them.

### Shared parts for security tools

Tools in `tools/security/` share code in `tools/security/_kit/`:

- Passwords: `secret-field.tsx` (hidden input with a Show button), `secret-display.tsx`, `strength.ts` with `strength-meter.tsx`, `guess-time.ts`, `length-slider.tsx` and `new-password.tsx`. `password-hash.ts` makes and checks slow hashes in a worker through `use-hash-job.ts`.
- `encryption.ts`: the documented file and text format. A saved file must stay readable for good, so never change how a version is read; add a new version instead.
- Photo files: `image-parts.ts` splits JPEG, PNG, WebP, HEIC and AVIF into their parts and writes them back without metadata or a loss of quality. `exif.ts` and `image-report.ts` explain what is inside.
- Editing photos: `use-covers.ts` holds the picture, the covers and Undo, and `cover-editor.tsx` has the drop area, the editor and the Save button. Covers are painted into the pixels by `cover.ts` and saved as a new file. Never draw a cover as a layer that could be taken off.
- Safety checks: a check returns `Finding`s (`findings.ts`) and `finding-list.tsx` shows them. `site.ts` finds the registered domain of a host and the names scams like to borrow. Add a brand there with all its real domains, and test both a fake and a real address.

**Never say that something is safe.** A check can only say that it found no warning signs, and what that doesn't prove. Say on the page what a tool can't detect.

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

### Shared parts for country tools

Tools in `tools/country-tools/` follow the rules of one country or of the EU. Set `country` only when a single country's rules apply. Put rates and formats that several tools need in `_kit/`, with the source and the date they were checked.

- E-invoices: `_einvoice/model.ts` is one neutral shape for UBL and CII. `read.ts` reads both, `view.ts` draws the page, `checks.ts` tests the sums, and `write-ubl.ts` writes XRechnung. After changing the writer, run files for every VAT option through [KoSIT's validator](https://github.com/itplr-kosit/validator). It isn't part of the tests, because it needs Java.
- An e-invoice comes from a stranger. Show links in it as text, never open its attachments, and save them only with an ending that fits their type.
- `DocumentKind` takes a `dataFile` for documents where a file for programs matters more than the PDF. It can't be saved while `problems` lists anything.
- Lists of numbers to check: `number-page.tsx` has the box, the verdict for one number and the table with CSV for many.

### Shared parts for chemistry tools

Tools in `tools/chemistry/` share code in `tools/chemistry/_kit/`. People weigh and mix by these numbers, so test every tool against a published worked example.

- `formula.ts` reads every formula: brackets, hydrates and charges. Show `pretty` back to the visitor, so they see how it was read. Where a charge has two possible meanings, it asks instead of guessing.
- `atomic-weights.ts` holds IUPAC's standard weights, `reagents.ts` the common chemicals with trade names. Compare a new CAS number with PubChem before adding it.
- `amounts.ts` writes masses, moles and other measured figures with significant figures. `pick-row.tsx` shows examples to tap.
- `substance.ts` with `substance-field.tsx` takes a formula, a name or a molar mass. `units.ts` with `amount-field.tsx` is a figure with its unit, `steps.tsx` the bench instructions and `safety-note.tsx` a warning beside the result.
- `strengths.ts` holds the usual strength and density of bottled acids and alkalis. Always let people change them to match their label.
- pKa values are in `buffer-calculator/logic.ts`, from NIST's review, and are corrected for strength and temperature. Its tests compare whole published tables.
- `readings.tsx` is a list of repeated readings with two figures each, `statistics.ts` their mean and RSD.
- `calibration-curve-calculator/logic.ts` fits lines and is tested against certified NIST datasets; use it for any other straight line fit.
- `distribution.ts` gives Student's t for any confidence, tested against NIST's table.
- To round a result as a standard asks, use the exact decimals in `result-rounding-and-limit-checker/logic.ts`, not `toFixed`, which turns 1.005 into 1.00. It also knows the rule that sends an exact 5 to the even digit.
- Limits for drinking water are in `drinking-water-standards-checker/limits.ts`, with their editions and the date read. Summaries on the web often mix up the Indian amendments, so read the amendment itself.
- Balancing is in `chemical-equation-balancer/logic.ts` and uses exact fractions.
- `fuel-density-calculator` stays in beta until its results are compared with a printed table 53B. `viscosity-index-calculator/table.ts` holds the L and H values of ISO 2909; don't edit them by hand.
- Limits for nitrosamines and residual solvents are in `impurity-limit-calculator/limits.ts`. EMA and FDA change theirs often, and they differ. The storage limits in `mean-kinetic-temperature-calculator/logic.ts` come from summaries of USP 1079.2, not from the chapter.
- `mean-kinetic-temperature-calculator/logic.ts` also reads logger files. When a file is read wrongly, add its layout to the tests.
- `area-field.tsx` is a line of repeated peak areas.
- `label-sheet.ts` holds the sizes of label sheets and places drawn labels on them. A label is drawn once in millimetres and shrinks its letters until it fits.
- `ghs-label-maker/hazards.ts` holds the H and P statements of the GHS, `symbols.ts` its signs. Labels never classify: codes come from the visitor's safety data sheet.
- `chemical-storage-compatibility-checker/groups.ts` holds storage groups, pairs and known bad pairs. A chemical without a clear group stays out of the list, so that the page asks. It stays in beta until a safety officer has read it.
- `structures.ts` reads and draws molecules with OpenChemLib. Load it only through `useBrowserModule`, and show drawings with `StructureImage`, never as markup. `smiles.ts` finds slips that the library passes over.
- Name the method that a tool follows, such as an ASTM number, but don't copy its text. Never call a mixture or a pair of chemicals safe.

### Oil and gas tools

Shared parts are in `tools/petroleum/_kit/`:

- Never ask for sensitive input: no names of people, pipelines, stations, wells, vendors or tenders, and no employee numbers, PAN or bank details. Use plain labels such as Point 1. Tools that open any map file say that restricted routes don't belong there.
- Samples are made up and lie on open farmland. Never use a real route, not even a public one.
- `geodesy.ts` measures distances and areas on WGS 84 and converts UTM. Its tests hold values from PROJ.
- `coordinates.ts` reads a position in any usual form and writes it in four. `readPosition` returns the reason when it can't. Add new spellings to its tests.
- `read-places.ts` and `write-places.ts` handle KML, GPX, GeoJSON and rows. `place-files.ts` opens KMZ and Excel and is heavy, so load it only through `loadPlaceFiles` in `use-places.ts`.
- `PlaceInput`, `SavePlaces` and `ShapeDrawing` are the file box, the download buttons and the drawing. There is no map behind a drawing, because map tiles would tell another server the place. `MapLink` opens Google Maps and says what that sends.
- `useUnits` in `use-units.tsx` keeps figures with their units. Fields come back in metric units, rules are metric, and switching the system converts what was typed. Add a new quantity to `DIMENSIONS` in `units.ts`.
- `PipeFields` picks a pipe size. `pipes.ts` holds sizes, grades and Barlow's formula, `gas.ts` the factor Z and standard volumes, and `water.ts` the IAPWS-IF97 equation for water, tested against its own check values.
- `SheetInput` is a box for columns pasted from Excel, with a button that opens a file into it. It loads `sheet-rows.ts` only in the browser. `drawLines` in `line-chart.ts` draws lines, dots and limits with a straight or logarithmic axis.
- `volume-correction.ts` holds the 1980 equations behind ASTM tables 53 and 54, also for `fuel-density-calculator`. `useDensity` asks for a density at 15°C or a hydrometer reading. `tank-shapes.ts` gives litres for a dip in lying, standing and box-shaped tanks.
- Pages about pressure, tests and lifting show a `SafetyNote`, say that they are for checking, and never call a result safe.

### Rates and rules

- Take tax rates, limits and legal rules from official sources only, and leave out anything you can't confirm.
- Keep them as constants with the source and the date checked in a comment, as in `tools/business/tds-calculator/rules.ts`.
- Test the figures in the copy against `logic.ts`, so an example can't drift from what the tool says.
- Let people type their own rate where rates change often.

These need a look on a schedule:

| What                                  | Where                                                                                                                                            | When                                     |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| Bank of England rate                  | `tools/country-tools/uk-late-payment-interest-calculator/bank-rate.ts`                                                                           | Just after 30 June and 31 December       |
| RBI Bank Rate                         | `tools/business/msme-interest-calculator/bank-rates.ts`                                                                                          | After each RBI policy meeting            |
| US and California overtime            | `tools/calculators/overtime-pay-calculator/logic.ts` and the tax answer in its `content.ts`                                                      | Every January                            |
| Carrier divisors and rounding         | `RULES` in `tools/business/dimensional-weight-calculator/logic.ts` and its `content.ts`                                                          | Every January and July                   |
| Customs values and US customs fees    | `tools/business/landed-cost-calculator/logic.ts` and its `content.ts` (small parcels too)                                                        | Every January, and US fees every October |
| Usual tax rates on example invoices   | `tools/business/_billing/regions.ts`                                                                                                             | Every January                            |
| US Social Security limit              | `tools/country-tools/us-self-employment-tax-calculator/logic.ts`                                                                                 | Every October                            |
| US brackets, deduction, child credit  | `FEDERAL` in `tools/country-tools/_kit/us.ts`, and the text of `us-paycheck-calculator`                                                          | Every November                           |
| US states without a wage tax, SDI     | The text of `us-paycheck-calculator`                                                                                                             | Every January                            |
| 401(k) limits                         | `LIMITS` in `tools/country-tools/401k-calculator/logic.ts` and its `content.ts`                                                                  | Every November                           |
| IRS mileage rates                     | `RATE_PERIODS` in `tools/country-tools/mileage-reimbursement-calculator/logic.ts` and its text                                                   | Every January and July                   |
| US sales tax by state                 | `STATES` in `tools/country-tools/us-sales-tax-calculator/logic.ts` and the table in its text                                                     | Every January and July                   |
| US mortgage rates named in the text   | `tools/country-tools/mortgage-calculator/content.ts`                                                                                             | Every January and July                   |
| EU VAT rates                          | `tools/country-tools/_kit/eu.ts`, and the text of `eu-vat-calculator`                                                                            | Every January and July                   |
| IBAN and VAT number formats           | `tools/country-tools/_kit/iban-formats.ts` and `eu-vat-number-validator/logic.ts` there                                                          | Every January                            |
| Schengen countries, EES and ETIAS     | `tools/country-tools/schengen-calculator/content.ts`                                                                                             | Every quarter                            |
| XRechnung version and German dates    | `XRECHNUNG_PROFILE` in `tools/country-tools/_einvoice/model.ts`, and the text of both e-invoice tools                                            | Every January and July                   |
| UK payroll, tax bands, minimum wage   | `tools/country-tools/_kit/uk.ts`, and the text of the UK pay and employer tools                                                                  | Every April, and after each Budget       |
| UK student loan thresholds            | `LOAN_THRESHOLDS` in `uk-take-home-pay-calculator/logic.ts` there, and its text                                                                  | Every April                              |
| SDLT, LBTT and LTT                    | `tools/country-tools/uk-stamp-duty-calculator/logic.ts` and its `content.ts`                                                                     | Every April, and after each Budget       |
| UK redundancy limits                  | `LIMITS` in `tools/country-tools/uk-redundancy-pay-calculator/logic.ts` and its text                                                             | Every April                              |
| UK holiday rules                      | `tools/country-tools/uk-holiday-entitlement-calculator/logic.ts` and its text                                                                    | Every January                            |
| Canadian payroll and tax              | `tools/country-tools/_kit/canada.ts`, `canada-take-home-pay-calculator/logic.ts` there, and its text                                             | Every December, and again in June        |
| Canadian mortgage rules, CMHC         | `tools/country-tools/canada-mortgage-calculator/logic.ts` and its text                                                                           | Every January and July                   |
| Australian tax, loans, super, wage    | `tools/country-tools/_kit/australia.ts`, and the text of the Australian pay tool                                                                 | Every July, and after each Budget        |
| UAE gratuity rules                    | `RULES` in `tools/country-tools/uae-gratuity-calculator/logic.ts` and its text                                                                   | Every January and July                   |
| Citation styles (APA, MLA and others) | `tools/calculators/citation-generator/logic.ts` and its text                                                                                     | Every January, and with a new edition    |
| Shoe and clothing size charts         | `logic.ts` and text of `shoe-size-converter` and `clothing-size-converter`                                                                       | Every January                            |
| TDS rates and limits                  | `tools/business/tds-calculator/rules.ts`                                                                                                         | After the Union Budget, and every April  |
| GST rates                             | `lib/gst.ts`                                                                                                                                     | After each GST Council meeting           |
| Landlord PAN limit (HRA)              | `tools/business/rent-receipt-generator/logic.ts`                                                                                                 | After the Union Budget, and every April  |
| GS1 barcode sizes                     | `tools/business/barcode-generator/logic.ts`                                                                                                      | Every January                            |
| Canadian GST, HST and PST             | `tools/country-tools/canada-sales-tax-calculator/logic.ts`                                                                                       | Every April                              |
| Exam photo and signature              | `tools/image/_kit/photo-rules.ts`                                                                                                                | Every quarter, and with each new notice  |
| Passport and visa photos              | `tools/image/_kit/photo-rules.ts`                                                                                                                | Every January and July                   |
| Social text limits                    | `tools/social/_kit/platforms.ts`                                                                                                                 | Every January and July                   |
| Social picture sizes                  | `tools/social/_kit/image-sizes.ts` and `tools/social/_maker/size-guides.ts`                                                                      | Every January and July                   |
| Covered areas on videos               | `tools/social/_kit/safe-zones.ts`                                                                                                                | Every January and July                   |
| Google Analytics channels             | `tools/social/utm-builder/channel-sources.ts`                                                                                                    | Every January and July                   |
| Endings of web addresses              | `tools/social/_kit/domain-endings.ts`                                                                                                            | Every January and July                   |
| Share, chat and video link formats    | `share-link-generator`, `whatsapp-link-generator` and `youtube-link-generator` in `tools/social/`                                                | Every January and July                   |
| Size limits of Gmail and Discord      | The table in `tools/media/video-compressor/content.ts`                                                                                           | Every January and July                   |
| Giveaway rules of platforms           | `tools/social/giveaway-picker/content.ts` and the Facebook note in its `tool.tsx`                                                                | Every January and July                   |
| Google result types and fields        | `tools/seo/schema-markup-generator/kinds.ts` and its `content.ts`                                                                                | Every January and July                   |
| Names of AI crawlers                  | `tools/seo/robots-txt-generator/logic.ts`                                                                                                        | Every quarter                            |
| SPF names of mail services            | `SENDERS` in `tools/developer/spf-dmarc-generator/logic.ts`                                                                                      | Every January and July                   |
| Google's rules for reviews            | `tools/business/google-review-qr-card/content.ts`                                                                                                | Every January and July                   |
| Income tax slabs and limits           | `tools/calculators/_kit/income-tax.ts`, and the text of the salary and tax calculators                                                           | After the Union Budget, and every April  |
| PF ceiling, rates and interest        | `tools/calculators/_kit/provident-fund.ts`                                                                                                       | Every January and July                   |
| Gratuity wages and cap                | `tools/calculators/_kit/gratuity.ts`                                                                                                             | Every January and July                   |
| Working hours in India                | The limits in `exampleRota` and the text in `tools/office/staff-rota-maker/content.ts`                                                           | Every January and July                   |
| Appointment letter particulars        | `particulars` in `tools/office/offer-letter-generator/logic.ts` and the text of that tool                                                        | Every January and July                   |
| Holidays and festivals in India       | `tools/office/_kit/holidays.ts` (DoPT list), and the tables in the text of `printable-calendar`                                                  | Every July, when the next list is out    |
| Holidays in Australia                 | `AUSTRALIA` and `AUSTRALIAN_STATES` in `tools/office/_kit/world-holidays.ts` (Fair Work)                                                         | Every autumn, when the next list is out  |
| Holidays in the US, UK and Canada     | The rules in the same file, and the texts of `printable-calendar` and `working-days-calculator`                                                  | Every January                            |
| Phone numbering plans                 | The `libphonenumber-js` package                                                                                                                  | Every quarter, with `pnpm update`        |
| Concrete bags, weights of gravel      | `logic.ts` of `concrete-calculator` and `gravel-and-mulch-calculator` in `tools/calculators/`                                                    | Every January                            |
| Atomic weights                        | `tools/chemistry/_kit/atomic-weights.ts` (IUPAC's commission CIAAW) and the text of `periodic-table`                                             | Every January                            |
| Drinking water limits                 | `limits.ts` and `content.ts` of `drinking-water-standards-checker` (IS edition at BIS, US lead 2027)                                             | January and July                         |
| IDA rate of central PSUs              | `psu-salary-calculator/rates.ts` and its text, title and keywords, and the example of `leave-encashment-calculator` (DPE memoranda)              | Every quarter, when the order is out     |
| PSU pay scales, HRA and perks         | `psu-salary-calculator/rates.ts` (DPE order of August 2017; new scales are due from 2027)                                                        | Every January and July                   |
| Labour cess and GST at source         | `contractor-bill-calculator/logic.ts` and its text (Code on Social Security, CGST Act section 51)                                                | Every January and July                   |
| Damages and retention terms           | `liquidated-damages-calculator/logic.ts`, `RETENTION` in `contractor-bill-calculator/logic.ts` and both texts (Manual for Procurement of Works)  | Every January                            |
| Tender purchase preference            | `logic.ts` and `content.ts` of `tender-l1-comparison` (MSE policy, PPP-MII order, DoE memorandum of 18 May 2023)                                 | Every January and July                   |
| Leave encashment limits               | `logic.ts` and `content.ts` of `leave-encashment-calculator` (DPE order of 2017, Income-tax Act 2025 section 19)                                 | After the Union Budget, and every April  |
| Fuel storage limits (PESO)            | `logic.ts` and `content.ts` of `petroleum-storage-licence-checker` (Petroleum Act 1934, Petroleum Rules 2002; a draft of September 2026 is open) | Every January and July                   |
| LPG filling densities                 | `FILLING` in `lpg-tank-calculator/logic.ts` and its text (IS 6044 Part 2, SMPV Rules 2016 rule 16)                                               | Every January                            |
| Gas units and fuel heat values        | `logic.ts` and texts of `natural-gas-converter` (PPAC) and `industrial-fuel-cost-calculator` (IPCC 2006)                                         | Every January                            |
| Incident rate rules                   | `logic.ts` and `content.ts` of `incident-rate-calculator` (IS 3786, IOGP, OSHA)                                                                  | Every January                            |
| Petrol pump stock variation limits    | `logic.ts` and `content.ts` of `petrol-pump-stock-variation-calculator` (Marketing Discipline Guidelines, 5.1.11 and annexures 8 to 10)          | Every January and July                   |
| Barrels and KL in a tonne             | `PRODUCTS` in `barrels-to-tonnes-converter/logic.ts` and its text (PPAC monthly snapshot)                                                        | Every January                            |
| Petrol and diesel density ranges      | `FUELS` and the copy of `fuel-density-calculator` (oil companies' Marketing Discipline Guidelines)                                               | Every January                            |
| Nitrosamine and solvent limits        | `limits.ts` and `content.ts` of `impurity-limit-calculator` (EMA Q&A and Appendix 2, FDA, ICH Q3C)                                               | Every quarter                            |
| GHS statements and label rules        | `hazards.ts` and `content.ts` of `ghs-label-maker` (UN edition, EU sizes, India's draft rules)                                                   | Every January and July                   |
| Storage groups and pairs              | `groups.ts` of `chemical-storage-compatibility-checker` (Georgia Tech, 49 CFR 177.848)                                                           | Every January                            |
| Pipeline factors and test limits      | `LINES` in `pipe-pressure-calculator/logic.ts`, `LIMIT` in `hydrotest-calculator/logic.ts` and both texts (PNGRB T4S)                            | Every January and July                   |
| Right of user compensation            | `logic.ts` and `content.ts` of `rou-compensation-calculator` (1962 Act, sections 9 to 11)                                                        | Every January and July                   |
| CP criteria                           | `logic.ts` and `content.ts` of `cathodic-protection-survey-checker` (49 CFR 192 Appendix D, PNGRB T4S, SP0169)                                   | Every January                            |
| PPF rate and yearly limits            | `tools/calculators/ppf-calculator/logic.ts`                                                                                                      | Every quarter                            |
| NPS exit rules and tax-free share     | `tools/calculators/nps-calculator/logic.ts`                                                                                                      | Every January and July                   |
| HRA cities and landlord PAN limit     | `tools/calculators/hra-exemption-calculator/logic.ts`                                                                                            | Every April                              |

## 5. Publish

1. Set `status` to `"stable"` (or `"beta"` to show a Beta badge).
2. Run `pnpm test`. The catalog tests check that the folder, slug and category match, that references exist, and that the meta and content meet the minimums above with no `TODO`s left.
3. Run `pnpm lint && pnpm typecheck && pnpm build`.
4. Open a PR.

## Things to keep in mind

- **Privacy is the product.** Tools must never send user input over the network. If a tool needs extra browser capabilities (`blob:`, web workers, WebAssembly), widen the Content-Security-Policy in [`next.config.ts`](../next.config.ts) for that need only.
- **The privacy policy lives in the `tatvarthsystems-web` repo**, in `content/toolroom/privacy.tsx`, and is published at [tatvarthsystems.com/toolroom/privacy](https://tatvarthsystems.com/toolroom/privacy). It names every local storage key and says no tool uses a server. Publish the updated policy there before shipping a tool that saves something new or needs a server.
- **Share images** are drawn before each build by `scripts/generate-share-images.mts`, from the list in `lib/share-images.ts`, and served as plain files from `public/og/`. Don't use `opengraph-image.tsx` or `next/og` in `app/`: their renderer would add about 800 KiB to the Worker. `pnpm dev` doesn't draw them; run `pnpm gen:share-images` to see them locally.
- **Heavy libraries** (Excel, PDF, image or video processing, parsers) must stay out of the server bundle, not just out of `meta.ts` and `content.ts`. Tool components are server-rendered, so anything `tool.tsx` imports, even through `logic.ts` or a plain `import()`, ships in the Cloudflare Worker. Cloudflare allows 64 MiB uncompressed on every plan, but a Worker also has to start within a second, and code that only browsers run is dead weight there. Load the library through a loader that Turbopack can drop on the server, and keep `tool.tsx` to type-only imports from that module:

  ```ts
  /** Loads the parser in the browser only, so the server bundle never carries it. */
  const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));
  ```

  Pass it to `useBrowserModule` from `tools/data/_table/use-browser-module.ts` when the tool converts as you type (see `yaml-to-json`). When the library is needed only after a click or a file drop, call it in the handler instead and reject on the server (see `excel-to-csv` and `csv-to-excel`). Check the result with `npx opennextjs-cloudflare build` followed by `npx wrangler deploy --dry-run --outdir <folder>`, which prints the size without deploying (`Total Upload` is the one that counts). Then look for the library in `.open-next/server-functions/default/.next/server/chunks/ssr/`. An `if (import.meta.env.SSR) throw …` in front of the `import()` doesn't keep it out; the `? :` above and an early `return` do.

- **Client components must not import tool content.** `catalog/index.ts` is imported by client components, so loaders for `content.ts` live in `catalog/content.ts`, which only the tool page imports. Anything referenced from `catalog/index.ts` ends up in the server-rendering bundle for every page.
- **Links** in components go through `next/link` for internal pages, `ExternalLink` (`components/ui/external-link.tsx`, opens in a new tab with `rel="noopener noreferrer"`) for other sites, and `MailLink` for email. ESLint rejects a raw `<a>`.
- **New groups**: add them to the category's `groups` with full SEO copy (the tests check the lengths) and at least one live or planned tool, so the page is never empty.
- **New categories or audiences**: add them to `catalog/categories.ts` or `catalog/audiences.ts`. Category pages exist from day one; a role page appears once it has a public tool. Their slugs are URLs too, so never rename them.
