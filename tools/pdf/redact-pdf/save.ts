import { pluralize } from "@/lib/utils";

import type { Item } from "../_editor/items";
import { loadRaster } from "../_kit/as-pictures";
import type { Report } from "../_kit/document";
import { writeRanges } from "../_kit/page-ranges";
import { readPages } from "../_kit/read-pages";
import type { Outcome } from "../_kit/result-panel";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import type { Box } from "../_marks/marks";
import { findLeaks, splitByMarks } from "./find";

export type Settings = {
  pdf: OpenPdf;
  items: readonly Item[];
  /** Color of the boxes in the new file. */
  color: string;
  everyPage: boolean;
  keepBookmarks: boolean;
  name: string;
};

/** A finished file, with texts that are covered in one place but not in another. */
export type Redacted = Outcome & { leaks: string[] };

/** How marked pages are drawn: sharp enough to print. */
const LOOK = { dpi: 200, quality: 0.85 };

/** Gives the areas marked on a page. */
const boxesOn = (items: readonly Item[], page: number): Box[] =>
  items.flatMap(({ page: own, mark }) =>
    own === page && mark.kind === "shape"
      ? [{ x: mark.x, y: mark.y, width: mark.width, height: mark.height }]
      : [],
  );

/** Loads the text reader in the browser only. */
const loadReader = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("../_kit/read-text");

/** Counts the letters of a file on some of its pages. */
const countLetters = async (
  file: Blob,
  pages: readonly number[],
  signal: AbortSignal,
): Promise<number> => {
  const { openForViewing } = await loadRaster();
  const { readPageText } = await loadReader();
  const opened = await openForViewing(file);
  if (opened.state !== "open")
    throw new Error("The new file couldn't be opened to check it.");
  let count = 0;
  try {
    for (const page of pages) {
      signal.throwIfAborted();
      const { layers } = await readPageText(opened.document, page);
      count += layers.reduce((sum, { pieces }) => sum + pieces.length, 0);
    }
  } finally {
    void opened.document.loadingTask.destroy();
  }
  return count;
};

/** Writes a few texts in quotes. */
const quote = (texts: readonly string[]): string =>
  `${texts
    .slice(0, 3)
    .map((text) => `“${text}”`)
    .join(", ")}${texts.length > 3 ? ` and ${texts.length - 3} more` : ""}`;

/** Burns the marks into pictures of their pages, builds a new file with them and looks for anything left behind. */
export const redact: Task<Settings, Redacted> = async (
  { pdf, items, color, everyPage, keepBookmarks, name },
  { report, signal },
) => {
  const count = pdf.sizes.length;
  const marked = [...new Set(items.map(({ page }) => page))].sort(
    (a, b) => a - b,
  );
  const drawn = everyPage ? pdf.sizes.map((_, page) => page) : marked;
  /** Shows two steps as one. */
  const step =
    (before: number): Report =>
    (done) =>
      report(before + done, count + drawn.length);

  const texts = (
    await readPages(pdf, { letters: true }, { report: step(0), signal })
  ).map((page, index) => splitByMarks(page, boxesOn(items, index)));
  const { drawPicturePages } = await loadRaster();
  const pictures = await drawPicturePages(pdf.document, drawn, LOOK, {
    report: step(count),
    signal,
    paint: (context, page, scale) => {
      context.fillStyle = color;
      for (const { x, y, width, height } of boxesOn(items, page)) {
        // Whole dots only, or the edge of a letter would shine through.
        const [left, top] = [Math.floor(x * scale), Math.floor(y * scale)];
        context.fillRect(
          left,
          top,
          Math.ceil((x + width) * scale) - left,
          Math.ceil((y + height) * scale) - top,
        );
      }
    },
  });
  const { file, hidden } = await runJob(
    "redact",
    {
      source: { file: pdf.file, password: pdf.password },
      pages: pictures.map((picture, index) => ({
        ...picture,
        page: drawn[index],
      })),
      covered: [...new Set(texts.flatMap(({ covered }) => covered))],
      keepBookmarks,
      name,
    },
    { signal },
  );
  if (await countLetters(new Blob([file.data]), drawn, signal))
    throw new Error(
      "The check found text on a marked page, so the file wasn't saved. Reload this page and try again.",
    );

  const leaks = findLeaks(texts);
  const notes = [
    drawn.length === count
      ? `${count === 1 ? "The page is a picture" : "All pages are pictures"} now, with nothing below the boxes. No text can be selected in the file.`
      : `${drawn.length === 1 ? "Page" : "Pages"} ${writeRanges(drawn)} ${drawn.length === 1 ? "is a picture" : "are pictures"} now, with nothing below the boxes. The other pages keep their text.`,
    keepBookmarks
      ? "Title, author, attachments and hidden notes are gone as well."
      : "Title, author, attachments, bookmarks and hidden notes are gone as well.",
  ];
  const warnings = [
    ...leaks
      .slice(0, 5)
      .map(
        ({ text, pages }) =>
          `“${text}” can still be read on ${pages.length === 1 ? "page" : "pages"} ${writeRanges(pages)}.`,
      ),
    ...(hidden.length
      ? [
          `${quote(hidden)} is also in a bookmark, a comment, a link or a form field of the new file.`,
        ]
      : []),
  ];
  return {
    file,
    leaks: leaks.map(({ text }) => text),
    isGood: !warnings.length,
    headline: warnings.length
      ? "Some of the covered words are still there"
      : `${pluralize(items.length, "place")} on ${pluralize(marked.length, "page")} taken out`,
    notes: [...warnings, ...notes],
  };
};
