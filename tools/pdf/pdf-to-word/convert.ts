import type { OutputFile, Report } from "../_kit/document";
import type { PageText } from "../_kit/page-text";
import { drawPage, encodeCanvas } from "../_kit/raster";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import { drawWord, type WordPages } from "../_word/draw";
import { makePlan, type PictureBlock, type Plan } from "./blocks";

export type Converted = {
  file: OutputFile;
  /** The first pages, drawn from the finished file. */
  word: WordPages;
  /** Whether there are more pages than the preview shows. */
  isCut: boolean;
  /** Pages, counted from 0, that only have a picture of their text. */
  scans: number[];
  /** What was found and written. */
  counts: { headings: number; tables: number; pictures: number };
};

/** Dots per inch of the pictures. */
const DPI = 200;

/** Pages in the preview. */
const SHOWN = 8;

/** Parts of a running text in the preview. */
const SHOWN_BLOCKS = 100;

/** Whether a canvas is white all over. */
const isBlank = (canvas: HTMLCanvasElement): boolean => {
  const { width, height } = canvas;
  const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
  return data.every((value) => value > 250);
};

/** Cuts the pictures out of their pages, drawn without fields and comments. */
const cutPictures = async (
  pdf: OpenPdf,
  pictures: readonly PictureBlock[],
  { report, signal }: { report: Report; signal: AbortSignal },
): Promise<void> => {
  const pages = [...new Set(pictures.map(({ page }) => page))];
  for (const [index, page] of pages.entries()) {
    signal.throwIfAborted();
    report(index, pages.length);
    const proxy = await pdf.document.getPage(page + 1);
    const canvas = await drawPage(proxy, DPI / 72, signal, { bare: true });
    const scale = canvas.width / proxy.getViewport({ scale: 1 }).width;
    for (const picture of pictures) {
      if (picture.page !== page) continue;
      const { left, right, top, bottom } = picture.area;
      const part = document.createElement("canvas");
      part.width = Math.max(1, Math.round((right - left) * scale));
      part.height = Math.max(1, Math.round((bottom - top) * scale));
      part
        .getContext("2d")!
        .drawImage(canvas, -Math.round(left * scale), -Math.round(top * scale));
      if (!picture.isPage || !isBlank(part))
        picture.jpeg = await encodeCanvas(part, { quality: 0.9 });
      part.width = 0;
    }
    canvas.width = 0;
    proxy.cleanup();
  }
};

/** Leaves only the beginning of a plan. */
const firstPages = (plan: Plan): Plan => {
  let left = SHOWN;
  return {
    ...plan,
    parts: plan.parts.flatMap((part) => {
      const pages = part.pages.slice(0, left);
      left -= pages.length;
      if (!pages.length) return [];
      // A running text is one long page.
      return plan.keepPages
        ? [{ ...part, pages }]
        : [{ ...part, pages: pages.map((own) => own.slice(0, SHOWN_BLOCKS)) }];
    }),
  };
};

/** Makes a Word document out of pages that have been read, and draws its first pages. */
export const convertPages = async (
  {
    pdf,
    texts,
    pages,
    keepPages,
    name,
  }: {
    pdf: OpenPdf;
    texts: readonly PageText[];
    /** Pages to convert, counted from 0. */
    pages: readonly number[];
    keepPages: boolean;
    name: string;
  },
  options: { report: Report; signal: AbortSignal },
): Promise<Converted> => {
  const { signal } = options;
  const plan = makePlan(
    pages.map((page) => ({ page, text: texts[page] })),
    { keepPages },
  );
  const blocks = plan.parts.flatMap(({ pages }) => pages.flat());
  const pictures = blocks.filter((block) => block.kind === "picture");
  await cutPictures(pdf, pictures, options);
  const isCut = pages.length > SHOWN;
  const [file, preview] = await Promise.all([
    runJob("word", { plan, name }, { signal }),
    isCut
      ? runJob("word", { plan: firstPages(plan), name }, { signal })
      : undefined,
  ]);
  const word = await drawWord(new Blob([(preview ?? file).data]), { signal });
  return {
    file,
    word,
    isCut,
    scans: pictures
      .filter(({ isPage, jpeg }) => isPage && jpeg)
      .map(({ page }) => page),
    counts: {
      headings: blocks.filter((block) => block.kind === "text" && block.level)
        .length,
      tables: blocks.filter(({ kind }) => kind === "table").length,
      pictures: pictures.filter(({ jpeg }) => jpeg).length,
    },
  };
};
