import type { MetadataTags } from "mediabunny";

import { openInput } from "../_kit/open";
import { readSound } from "../_kit/read-sound";
import type { AudioSource, MadeMedia, Report } from "../_kit/types";
import { writeSound, type SoundSettings } from "../_kit/write-sound";

/** Reads title, artist, cover and the like, without technical leftovers of the old format. */
export const readTags = async (file: File): Promise<MetadataTags> => {
  const tags = await openInput(file)
    .then((input) => input.getMetadataTags())
    .catch((): MetadataTags => ({}));
  delete tags.raw;
  delete tags.creationTime;
  return tags;
};

/** Turns the sound of a file into another kind of audio file. */
export const convertAudio = async (
  {
    source,
    stem,
    settings,
    keepTags,
  }: {
    source: AudioSource;
    stem: string;
    settings: SoundSettings;
    keepTags: boolean;
  },
  report: Report,
): Promise<MadeMedia> =>
  writeSound(await readSound(source), settings, {
    stem,
    tags: keepTags ? await readTags(source.file) : undefined,
    report,
  });
