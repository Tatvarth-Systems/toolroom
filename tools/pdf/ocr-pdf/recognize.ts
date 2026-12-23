import type { createWorker as Create, Worker as Reader } from "tesseract.js";

import type { Report } from "../_kit/document";
import { drawPage, encodeCanvas } from "../_kit/raster";
import type { ViewerDocument } from "../_kit/viewer";
import { eraseLines, toPgm, type Gray } from "./erase-lines";
import type { ReadPage } from "./logic";
import { howSure, toLines, turnOf, type Reading } from "./words";

/** Languages as Tesseract calls them. The first one decides how digits are written. */
export const LANGUAGES = {
  english: ["eng"],
  hindi: ["hin"],
  both: ["eng", "hin"],
} as const;

export type Language = keyof typeof LANGUAGES;

/** Dots per inch that Tesseract reads best. */
const DPI = 300;

/** Dots per inch of pages that are kept as pictures. */
const KEPT = { dpi: 200, quality: 0.82 };

/** From here on a page surely stands upright. */
const UPRIGHT = 75;

/** Ways to look at a page, by the numbers Tesseract has for them. */
const LAYOUT = {
  /** Finds columns, headings and pictures by itself. */
  auto: "3",
  /** Reads line by line from left to right, which keeps the rows of a table and its single digits. */
  rows: "4",
};

/** Turns that are tried when a page can't be read as it is. */
const TURNS = [90, 270, 180];

/** Chooses how many pages are read at once. Each reader needs around 200 MB. */
const countReaders = (): number => {
  const { hardwareConcurrency: cores = 2 } = navigator;
  const { deviceMemory: memory = 8 } = navigator as { deviceMemory?: number };
  if (memory < 4 || cores < 4) return 1;
  return cores >= 8 && memory >= 8 ? 3 : 2;
};

/** Reads the brightness of a drawn page, turned clockwise if wanted. */
const toGray = (canvas: HTMLCanvasElement, turn: number): Gray => {
  const { width, height } = canvas;
  const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
  const [w, h] = turn % 180 ? [height, width] : [width, height];
  const gray = new Uint8Array(w * h);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      const value =
        data[at] * 0.299 + data[at + 1] * 0.587 + data[at + 2] * 0.114;
      const to =
        turn === 90
          ? x * w + (w - 1 - y)
          : turn === 180
            ? (h - 1 - y) * w + (w - 1 - x)
            : turn === 270
              ? (h - 1 - x) * w + y
              : y * w + x;
      gray[to] = value;
    }
  return { width: w, height: h, data: gray };
};

/** Starts a reader. All of its files come from this site, and it stores nothing. */
const startReader = async (
  createWorker: typeof Create,
  language: Language,
): Promise<Reader> => {
  const reader = await createWorker([...LANGUAGES[language]], 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr",
    workerBlobURL: false,
    cacheMethod: "none",
    gzip: true,
    // Without this, a problem is also thrown where nothing can catch it.
    errorHandler: () => {},
  });
  await reader.setParameters({
    user_defined_dpi: String(DPI),
    // Otherwise text that runs up or down is taken for upright letters.
    textord_tabfind_vertical_text: "0",
  });
  return reader;
};

export type ReadSettings = {
  document: ViewerDocument;
  pages: readonly number[];
  language: Language;
  /** Keeps a picture of each page, to take the place of its old content. */
  withPictures: boolean;
};

/** Reads the words on pages from pictures of them, several pages at a time. */
export const recognizePages = async (
  { document, pages, language, withPictures }: ReadSettings,
  { report, signal }: { report: Report; signal: AbortSignal },
): Promise<ReadPage[]> => {
  const { createWorker } = (await import("tesseract.js")).default;
  const readers: Reader[] = [];
  const read: ReadPage[] = [];
  let [next, done] = [0, 0];
  // Sideways pages often come in runs, so the last turn that worked is tried first.
  let lastTurn = 0;

  /** Reads one page, turning it when nothing sensible comes out. */
  const readPage = async (reader: Reader, page: number): Promise<ReadPage> => {
    const proxy = await document.getPage(page + 1);
    const { width, height } = proxy.getViewport({ scale: 1 });
    const canvas = await drawPage(proxy, DPI / 72, signal, { bare: true });
    const scale = canvas.width / width;

    /** Reads the page turned in one way. */
    const attempt = async (turn: number) => {
      signal.throwIfAborted();
      const { page: gray, hasTable } = eraseLines(
        toGray(canvas, turn),
        scale * 72,
      );
      await reader.setParameters({
        tessedit_pageseg_mode: LAYOUT[hasTable ? "rows" : "auto"] as never,
      });
      const { data } = await reader.recognize(
        toPgm(gray) as never,
        {},
        { blocks: true, text: false },
      );
      const lines = toLines((data.blocks ?? []) as Reading, {
        width,
        height,
        scale,
        turn,
      });
      return { lines, turn, sure: howSure(lines) };
    };

    let best = await attempt(lastTurn);
    for (const turn of [0, ...TURNS]) {
      if (best.sure >= UPRIGHT) break;
      if (turn === lastTurn) continue;
      const other = await attempt(turn);
      if (other.sure > best.sure) best = other;
    }
    // Text can be read while it runs up the page, but not as well as when it stands upright.
    const upright = turnOf(best.lines);
    if (best.sure >= UPRIGHT && upright !== best.turn) {
      const other = await attempt(upright);
      if (other.sure >= UPRIGHT) best = other;
    }
    canvas.width = 0;
    const { lines, sure } = best;
    // A few unsure words are no reason to turn a page.
    const isClear = sure >= UPRIGHT;
    const turn = isClear ? turnOf(lines) : 0;
    if (isClear) lastTurn = turn;
    let picture: ReadPage["picture"];
    if (withPictures) {
      const drawn = await drawPage(proxy, KEPT.dpi / 72, signal, {
        bare: true,
      });
      picture = { jpeg: await encodeCanvas(drawn, KEPT), width, height };
      drawn.width = 0;
    }
    proxy.cleanup();
    return {
      page,
      // What only shows up on a page that was turned in vain is dirt.
      lines: isClear || !best.turn ? lines : [],
      turn,
      picture,
    };
  };

  /** Takes one page after the other until none is left. */
  const work = async () => {
    const reader = await startReader(createWorker, language).catch(() => {
      throw new Error(
        "The text recognition couldn't be loaded. Check your connection and try again.",
      );
    });
    readers.push(reader);
    if (signal.aborted) return;
    while (next < pages.length) {
      const page = pages[next];
      next += 1;
      read.push(await readPage(reader, page));
      done += 1;
      report(done, pages.length);
    }
  };

  report(0, pages.length);
  /** Fails when the visitor presses Cancel, since a reader that was stopped never answers. */
  const stopped = new Promise<never>((_, reject) =>
    signal.addEventListener("abort", () => reject(signal.reason), {
      once: true,
    }),
  );
  const lanes = Array.from(
    { length: Math.min(countReaders(), pages.length) },
    work,
  );
  try {
    await Promise.race([Promise.all(lanes), stopped]);
    return read.sort((a, b) => a.page - b.page);
  } finally {
    /** Ends all readers, also those that are still starting. */
    const end = () => readers.forEach((reader) => void reader.terminate());
    end();
    void Promise.allSettled(lanes).then(end);
  }
};
