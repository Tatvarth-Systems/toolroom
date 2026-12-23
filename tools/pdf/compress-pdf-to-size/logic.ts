import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { replacePicture, type NewPicture } from "../_kit/pictures";
import type { Codec } from "../_kit/pixels";
import {
  mapSome,
  readShownPictures,
  shrinkPicture,
  tidy,
} from "../_kit/shrink";
import { readStructure } from "../_kit/structure";
import { ignoreUnreadable } from "../compress-pdf/logic";
import { bestStep, STEPS } from "./steps";

export type FitInput = {
  source: Source;
  name: string;
  /** Most bytes the new file may have. */
  limit: number;
};

export type Fitted = {
  file: OutputFile;
  /** Whether the file is within the limit. */
  fits: boolean;
  /** The settings that were used; undefined when tidying up was enough. */
  step?: number;
};

/** With more pictures than this, settings are first tried on a part of them. */
const SAMPLE = 16;

/** Makes a PDF fit a size limit with the best picture quality that allows it. */
export const fitPdf = async (
  { source, name, limit }: FitInput,
  report?: Report,
  codec?: Codec,
): Promise<Fitted> => {
  const pen = codec ?? (await import("../_kit/browser-codec")).browserCodec;
  const document = await openDocument(source);
  const { context } = document;
  tidy(document);
  const plain = await saveDocument(document);
  if (plain.length <= limit) return { file: { name, data: plain }, fits: true };

  const shown = readShownPictures(readStructure(document));
  const every = Math.ceil(shown.length / SAMPLE);
  // The largest come first, so a sample of every few holds large and small ones alike.
  const sorted = shown.toSorted(
    (a, b) =>
      b.picture.stream.contents.length - a.picture.stream.contents.length,
  );
  const total = Math.ceil(Math.log2(STEPS.length)) + 2;
  let tries = 0;

  /** Makes the smaller pictures that one step gives; undefined where the old one is better. */
  const shrinkAll = async (
    step: number,
    list: typeof shown,
  ): Promise<(NewPicture | undefined)[]> => {
    report?.(Math.min(++tries, total), total);
    return mapSome(list, ({ picture, use }) =>
      shrinkPicture(context, picture, use, STEPS[step], pen).catch(
        ignoreUnreadable,
      ),
    );
  };

  /** Adds up the bytes of some pictures. */
  const weigh = (list: typeof shown, made?: (NewPicture | undefined)[]) =>
    list.reduce(
      (sum, { picture }, index) =>
        sum + (made?.[index]?.bytes ?? picture.stream.contents).length,
      0,
    );

  const sample = sorted.filter((_, index) => index % every === 0);
  const all = weigh(sorted);
  const rest = plain.length - all;
  /** Estimates the size of the whole file at one step. */
  const estimate = async (step: number): Promise<number> => {
    if (!sample.length) return plain.length;
    const share = weigh(sample, await shrinkAll(step, sample)) / weigh(sample);
    return rest + all * share;
  };

  const originals = sorted.map(({ picture }) => picture.stream);
  let step = await bestStep(estimate, limit);
  for (;;) {
    const made = await shrinkAll(step, sorted);
    made.forEach((picture, index) => {
      const { ref } = sorted[index].picture;
      if (picture)
        replacePicture(context, { ref, stream: originals[index] }, picture);
      else context.assign(ref, originals[index]);
    });
    const data = await saveDocument(document);
    const fits = data.length <= limit;
    if (fits || step === STEPS.length - 1)
      return { file: { name, data }, fits, step };
    step += 1;
  }
};
