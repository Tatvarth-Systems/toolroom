import type { OutputFile, Report } from "./document";
import type { RasterSettings } from "./raster";
import { runJob } from "./run-job";
import type { OpenPdf } from "./types";

/** Loads the page drawer in the browser only. */
export const loadRaster = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("./raster");

/** Makes a copy of a file whose pages are pictures. */
export const pagesAsPictures = async (
  pdf: OpenPdf,
  settings: RasterSettings,
  name: string,
  options: { report?: Report; signal: AbortSignal },
): Promise<OutputFile> => {
  const { drawPicturePages } = await loadRaster();
  const pages = await drawPicturePages(
    pdf.document,
    pdf.sizes.map((_, page) => page),
    settings,
    options,
  );
  const [file] = await runJob(
    "pictures",
    { source: { file: pdf.file, password: pdf.password }, pages, name },
    { signal: options.signal },
  );
  return file;
};
