import { readSound } from "../_kit/read-sound";
import type { AudioSource, MadeMedia, Range, Report } from "../_kit/types";
import { writeSound, type SoundSettings } from "../_kit/write-sound";
import { readTags } from "../audio-converter/convert";
import { namePart } from "../video-splitter/logic";

/** Cuts a recording into several files. Artist, album and cover stay, and each part gets its number. */
export const splitAudio = async (
  {
    source,
    stem,
    settings,
    parts,
  }: {
    source: AudioSource;
    stem: string;
    settings: SoundSettings;
    parts: readonly Range[];
  },
  report: Report,
): Promise<{ parts: MadeMedia[] }> => {
  const tags = await readTags(source.file);
  const total = parts.at(-1)!.end;
  const made: MadeMedia[] = [];
  for (const [index, range] of parts.entries()) {
    const number = index + 1;
    made.push(
      await writeSound(await readSound(source, range), settings, {
        stem: namePart(stem, index, parts.length),
        tags: {
          ...tags,
          title: `${tags.title ?? stem} (${number})`,
          trackNumber: number,
          tracksTotal: parts.length,
        },
        report: (done, all) =>
          report(range.start + (done / all) * (range.end - range.start), total),
      }),
    );
  }
  return { parts: made };
};
