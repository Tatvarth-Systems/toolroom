import { loadRaster, pagesAsPictures } from "../_kit/as-pictures";
import type { OutputFile, Report } from "../_kit/document";
import type { OpenPdf } from "../_kit/types";
import { bestStep } from "./steps";

/** Settings for pages drawn as pictures, from the sharpest to the smallest. */
const PICTURE_STEPS = [
  [200, 0.75],
  [200, 0.6],
  [170, 0.6],
  [150, 0.6],
  [150, 0.45],
  [130, 0.45],
  [120, 0.4],
  [110, 0.35],
  [100, 0.35],
  [100, 0.25],
  [85, 0.25],
  [72, 0.25],
  [72, 0.15],
].map(([dpi, quality]) => ({ dpi, quality }));

/** Most pages that are drawn to try out a setting. */
const SAMPLE = 6;

/** What a file with picture pages needs besides the pictures: a fixed part and one for each page. */
const [FRAME, PER_PAGE] = [900, 260];

/** Turns pages into pictures that are as sharp as a size limit allows. */
export const fitAsPictures = async (
  pdf: OpenPdf,
  { limit, gray, name }: { limit: number; gray: boolean; name: string },
  { report, signal }: { report: Report; signal: AbortSignal },
): Promise<{ file: OutputFile; fits: boolean; dpi: number }> => {
  const { drawPicturePages } = await loadRaster();
  const count = pdf.sizes.length;
  const every = Math.ceil(count / SAMPLE);
  const sample = pdf.sizes
    .map((_, page) => page)
    .filter((page) => page % every === 0);
  const total = Math.ceil(Math.log2(PICTURE_STEPS.length)) + 2;
  let tries = 0;
  /** Estimates the size of the file at one step from a few of its pages. */
  const estimate = async (step: number): Promise<number> => {
    report(++tries, total);
    const drawn = await drawPicturePages(
      pdf.document,
      sample,
      { ...PICTURE_STEPS[step], gray },
      { signal },
    );
    const bytes = drawn.reduce((sum, { jpeg }) => sum + jpeg.length, 0);
    return FRAME + count * (PER_PAGE + bytes / sample.length);
  };
  let step = await bestStep(estimate, limit, PICTURE_STEPS.length);
  for (;;) {
    report(Math.min(++tries, total), total);
    const settings = { ...PICTURE_STEPS[step], gray };
    const file = await pagesAsPictures(pdf, settings, name, { signal });
    const fits = file.data.length <= limit;
    if (fits || step === PICTURE_STEPS.length - 1)
      return { file, fits, dpi: settings.dpi };
    step += 1;
  }
};
