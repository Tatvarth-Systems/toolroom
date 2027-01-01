import {
  AnnotationMode,
  getDocument,
  GlobalWorkerOptions,
  PasswordResponses,
  PermissionFlag,
  type PDFDocumentProxy,
  type PDFPageProxy,
} from "pdfjs-dist";

import type { PageSize } from "./types";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export type ViewerDocument = PDFDocumentProxy;

/** What came of trying to open a file for viewing. */
export type Opened =
  | {
      state: "open";
      document: PDFDocumentProxy;
      /** The author limited printing, copying or changing. */
      restricted: boolean;
      signed: boolean;
      sizes: PageSize[];
    }
  | { state: "locked"; wrong: boolean }
  | { state: "failed"; message: string };

/** How many pages are measured at once. */
const BATCH = 50;

/** Reads the size and turn of every page. */
const readSizes = async (document: PDFDocumentProxy): Promise<PageSize[]> => {
  const sizes: PageSize[] = [];
  for (let start = 1; start <= document.numPages; start += BATCH) {
    const pages = await Promise.all(
      Array.from(
        { length: Math.min(BATCH, document.numPages - start + 1) },
        (_, index) => document.getPage(start + index),
      ),
    );
    for (const page of pages) {
      const { width, height } = page.getViewport({ scale: 1 });
      sizes.push({ width, height, turn: page.rotate });
    }
  }
  return sizes;
};

/** Whether the file holds a digital signature, which any change would break. */
const isSigned = async (document: PDFDocumentProxy): Promise<boolean> => {
  const { info } = await document.getMetadata();
  return "IsSignaturesPresent" in info && info.IsSignaturesPresent === true;
};

/** What an author can forbid. A file that allows all of it isn't restricted. */
const RIGHTS = [
  PermissionFlag.PRINT,
  PermissionFlag.MODIFY_CONTENTS,
  PermissionFlag.COPY,
  PermissionFlag.ASSEMBLE,
  PermissionFlag.PRINT_HIGH_QUALITY,
  // This right covers filling in forms too, so a missing right to fill in alone changes nothing.
  PermissionFlag.MODIFY_ANNOTATIONS,
];

/** Opens a file for viewing, or says whether it needs a password or is damaged. */
export const openForViewing = async (
  file: Blob,
  password?: string,
): Promise<Opened> => {
  const data = new Uint8Array(await file.arrayBuffer());
  const task = getDocument({
    data,
    password,
    cMapUrl: "/pdfjs/cmaps/",
    cMapPacked: true,
    standardFontDataUrl: "/pdfjs/standard_fonts/",
    wasmUrl: "/pdfjs/wasm/",
    iccUrl: "/pdfjs/iccs/",
    // Gives the names of fonts, which tell bold and italic text.
    fontExtraProperties: true,
    verbosity: 0,
  });
  try {
    const document = await task.promise;
    const [permissions, signed, sizes] = await Promise.all([
      document.getPermissions(),
      isSigned(document),
      readSizes(document),
    ]);
    return {
      state: "open",
      document,
      restricted:
        permissions !== null && RIGHTS.some((right) => !permissions.has(right)),
      signed,
      sizes,
    };
  } catch (problem) {
    void task.destroy();
    const { name, code } = problem as { name?: string; code?: number };
    if (name === "PasswordException")
      return {
        state: "locked",
        wrong: code === PasswordResponses.INCORRECT_PASSWORD,
      };
    return {
      state: "failed",
      message:
        name === "InvalidPDFException"
          ? "This file isn't a PDF, or it is too damaged to open."
          : "This PDF couldn't be opened. It may be damaged or cut off.",
    };
  }
};

/** Largest number of pixels drawn at once. Some phones give an empty canvas above about 16 million. */
const MOST_PIXELS = 16_000_000;

/** Draws a page on a new canvas. The scale is lowered when the picture would be too large for a device. */
export const drawPage = async (
  page: PDFPageProxy,
  scale: number,
  signal?: AbortSignal,
  {
    most = MOST_PIXELS,
    background,
    withStorage = false,
    bare = false,
  }: {
    /** Most pixels to draw, for callers that made sure the device can hold more. */
    most?: number;
    /** Color of the paper; white when left out. */
    background?: string;
    /** Leaves out the form fields that were marked as hidden in the storage of the document. */
    withStorage?: boolean;
    /** Leaves out form fields and comments, which lie above the page. */
    bare?: boolean;
  } = {},
): Promise<HTMLCanvasElement> => {
  const full = page.getViewport({ scale });
  const fit = Math.min(1, Math.sqrt(most / (full.width * full.height)));
  const viewport = fit < 1 ? page.getViewport({ scale: scale * fit }) : full;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  // pdf.js would ask for a canvas without transparency. The first request decides.
  if (background) canvas.getContext("2d");
  const task = page.render({
    canvas,
    viewport,
    background,
    ...(withStorage && { annotationMode: AnnotationMode.ENABLE_STORAGE }),
    ...(bare && { annotationMode: AnnotationMode.DISABLE }),
  });
  /** Stops drawing. */
  const stop = () => task.cancel();
  signal?.addEventListener("abort", stop);
  try {
    await task.promise;
  } finally {
    signal?.removeEventListener("abort", stop);
  }
  return canvas;
};

/** Drawings wait here, so that scrolling through a long file doesn't start hundreds at once. */
const waiting: { run: () => Promise<void>; signal: AbortSignal }[] = [];
let running = 0;

/** Starts waiting drawings, newest first, because those are the ones in view. */
const startNext = () => {
  while (running < 3 && waiting.length) {
    const next = waiting.pop()!;
    if (next.signal.aborted) continue;
    running += 1;
    void next.run().finally(() => {
      running -= 1;
      startNext();
    });
  }
};

/** Draws a small picture of a page as a data address, about `width` pixels wide. */
export const drawThumbnail = (
  document: PDFDocumentProxy,
  page: number,
  width: number,
  signal: AbortSignal,
): Promise<string> =>
  new Promise((resolve, reject) => {
    waiting.push({
      signal,
      run: async () => {
        try {
          const proxy = await document.getPage(page + 1);
          const size = proxy.getViewport({ scale: 1 });
          const canvas = await drawPage(
            proxy,
            width / Math.max(size.width, size.height),
            signal,
          );
          resolve(canvas.toDataURL("image/jpeg", 0.8));
          canvas.width = 0;
          proxy.cleanup();
        } catch (problem) {
          reject(problem);
        }
      },
    });
    startNext();
  });

/** Lists the top-level bookmarks that lead to a page, with the page index. */
export const readOutline = async (
  document: PDFDocumentProxy,
): Promise<{ title: string; page: number }[]> => {
  const outline = (await document.getOutline().catch(() => null)) ?? [];
  const found = await Promise.all(
    outline.map(async ({ title, dest }) => {
      try {
        const place =
          typeof dest === "string" ? await document.getDestination(dest) : dest;
        const target: unknown = place?.[0];
        if (typeof target === "number") return { title, page: target };
        if (typeof target !== "object" || target === null) return [];
        return {
          title,
          page: await document.getPageIndex(
            target as Parameters<PDFDocumentProxy["getPageIndex"]>[0],
          ),
        };
      } catch {
        return [];
      }
    }),
  );
  return found.flat();
};
