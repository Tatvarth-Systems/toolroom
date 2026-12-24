import {
  fadeGain,
  shapeLoudness,
  type Block,
  type Sound,
} from "../_kit/blocks";
import { readSound } from "../_kit/read-sound";
import type { AudioSource, MadeMedia, Range, Report } from "../_kit/types";
import { writeSound, type SoundSettings } from "../_kit/write-sound";

/** Plays several sounds of the same file one after another. */
async function* chain(sounds: readonly Sound[]): AsyncGenerator<Block> {
  for (const { blocks } of sounds) yield* blocks;
}

/** Cuts parts out of a recording and joins them, with fades at the start and the end. */
export const cutAudio = async (
  {
    source,
    stem,
    settings,
    ranges,
    fadeIn,
    fadeOut,
  }: {
    source: AudioSource;
    stem: string;
    settings: SoundSettings;
    /** The parts to keep, in order. */
    ranges: readonly Range[];
    fadeIn: number;
    fadeOut: number;
  },
  report: Report,
): Promise<MadeMedia> => {
  const sounds: Sound[] = [];
  for (const range of ranges) sounds.push(await readSound(source, range));
  const duration = sounds.reduce((sum, sound) => sum + sound.duration, 0);
  const joined: Sound = { ...sounds[0], duration, blocks: chain(sounds) };
  const blocks =
    fadeIn || fadeOut
      ? shapeLoudness(joined, (time) =>
          fadeGain(time, duration, fadeIn, fadeOut),
        )
      : joined.blocks;
  return writeSound({ ...joined, blocks }, settings, { stem, report });
};
