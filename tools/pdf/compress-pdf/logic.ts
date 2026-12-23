import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { replacePicture } from "../_kit/pictures";
import type { Codec } from "../_kit/pixels";
import { Problem } from "../_kit/problems";
import {
  mapSome,
  readShownPictures,
  shrinkPicture,
  tidy,
  type ShrinkSettings,
} from "../_kit/shrink";
import { readStructure } from "../_kit/structure";

export type CompressInput = {
  source: Source;
  name: string;
  /** Left out to only tidy up, without touching any picture. */
  settings?: ShrinkSettings;
};

export type Compressed = {
  file: OutputFile;
  /** Pictures in the file, and how many of them were made smaller. */
  pictures: number;
  changed: number;
};

/** Makes a PDF smaller: draws large pictures again and packs everything tightly. Text and lines stay as they are. */
export const compressPdf = async (
  { source, name, settings }: CompressInput,
  report?: Report,
  codec?: Codec,
): Promise<Compressed> => {
  const document = await openDocument(source);
  const { context } = document;
  const shown = readShownPictures(readStructure(document));
  let changed = 0;
  if (settings) {
    const pen = codec ?? (await import("../_kit/browser-codec")).browserCodec;
    let done = 0;
    await mapSome(shown, async ({ picture, use }) => {
      const smaller = await shrinkPicture(
        context,
        picture,
        use,
        settings,
        pen,
      ).catch(ignoreUnreadable);
      report?.(++done, shown.length);
      if (!smaller) return;
      replacePicture(context, picture, smaller);
      changed += 1;
    });
  }
  tidy(document);
  return {
    file: { name, data: await saveDocument(document) },
    pictures: shown.length,
    changed,
  };
};

/** Leaves a picture alone when it can't be read, but stops when memory or the browser is the problem. */
export const ignoreUnreadable = (problem: unknown): undefined => {
  if (problem instanceof RangeError || problem instanceof Problem)
    throw problem;
  return undefined;
};
