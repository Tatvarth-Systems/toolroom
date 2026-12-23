import { loadRaster } from "../_kit/as-pictures";
import type { PageText } from "../_kit/page-text";
import { readPages } from "../_kit/read-pages";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import type { Box } from "../_marks/marks";
import type { Change, PagePair } from "./logic";
import { compareLooks } from "./looks";
import { readWords, type Word } from "./words";

export type TextSettings = {
  before: OpenPdf;
  after: OpenPdf;
  ignoreCase: boolean;
  dropPageNumbers: boolean;
};

/** Words of both files with the places where they differ. */
export type TextResult = {
  before: Word[];
  after: Word[];
  changes: Change[];
  pairs: PagePair[];
  isRough: boolean;
};

/** Pages by file, read once for as long as the file is open. */
const known = new WeakMap<OpenPdf, PageText[]>();

/** Reads the text of a file, or remembers it. */
const readOnce = async (
  pdf: OpenPdf,
  options: Parameters<typeof readPages>[2],
): Promise<PageText[]> => {
  const pages =
    known.get(pdf) ?? (await readPages(pdf, { letters: true }, options));
  known.set(pdf, pages);
  return pages;
};

/** Groups words by their page. */
const groupByPage = (words: readonly Word[], count: number): string[][] => {
  const pages = Array.from({ length: count }, (): string[] => []);
  for (const { text, page } of words) pages[page].push(text);
  return pages;
};

/** Reads both files and compares their words. */
export const compareTexts: Task<TextSettings, TextResult> = async (
  { before, after, ignoreCase, dropPageNumbers },
  { report, signal },
) => {
  const total = before.sizes.length + after.sizes.length;
  const first = await readOnce(before, {
    signal,
    report: (done) => report(done, total),
  });
  const second = await readOnce(after, {
    signal,
    report: (done) => report(before.sizes.length + done, total),
  });
  const [a, b] = [first, second].map((pages) =>
    pages.flatMap((page, index) => readWords(page, index, dropPageNumbers)),
  );
  const result = await runJob(
    "compare",
    {
      before: groupByPage(a, first.length),
      after: groupByPage(b, second.length),
      ignoreCase,
    },
    { signal },
  );
  return { before: a, after: b, ...result };
};

export type LookSettings = {
  before: OpenPdf;
  after: OpenPdf;
  pairs: readonly PagePair[];
};

/** Two pages with the areas that look different on each, in points. */
export type LookPair = {
  pair: PagePair;
  before: Box[];
  after: Box[];
  /** How far the second page has moved, in points. */
  moved: number;
};

/** Longest side of a page picture that is compared, in dots. */
const SIDE = 1100;

/** Compares pictures of pages that belong together. */
export const comparePictures: Task<LookSettings, LookPair[]> = async (
  { before, after, pairs },
  { report, signal },
) => {
  const { drawPage } = await loadRaster();
  const found: LookPair[] = [];
  for (const [index, pair] of pairs.entries()) {
    signal.throwIfAborted();
    report(index, pairs.length);
    if (pair.before === undefined || pair.after === undefined) {
      found.push({ pair, before: [], after: [], moved: 0 });
      continue;
    }
    const pages = [
      await before.document.getPage(pair.before + 1),
      await after.document.getPage(pair.after + 1),
    ];
    const sizes = pages.map((page) => page.getViewport({ scale: 1 }));
    // The same scale for both, so that another paper size shows as a difference.
    const scale =
      SIDE / Math.max(...sizes.flatMap(({ width, height }) => [width, height]));
    const pictures: ImageData[] = [];
    for (const page of pages) {
      const canvas = await drawPage(page, scale, signal);
      pictures.push(
        canvas
          .getContext("2d")!
          .getImageData(0, 0, canvas.width, canvas.height),
      );
      canvas.width = 0;
      page.cleanup();
    }
    const { areas, shift } = compareLooks(pictures[0], pictures[1]);
    /** Turns areas in dots into places on a page. */
    const place = (across: number, down: number) =>
      areas.map(({ x, y, width, height }) => ({
        x: (x + across) / scale,
        y: (y + down) / scale,
        width: width / scale,
        height: height / scale,
      }));
    found.push({
      pair,
      before: place(0, 0),
      after: place(shift.x, shift.y),
      moved: Math.hypot(shift.x, shift.y) / scale,
    });
  }
  return found;
};
