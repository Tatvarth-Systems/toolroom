import type { Sound } from "../_kit/blocks";
import { levelSound } from "../_kit/level-sound";
import { readSound } from "../_kit/read-sound";
import type { AudioSource, MadeMedia, Report } from "../_kit/types";
import { writeSound, type SoundSettings } from "../_kit/write-sound";
import {
  blendLength,
  chainSounds,
  joinedLength,
  type Between,
} from "./join-blocks";

/** Loudness that all recordings get when they are evened out, in LUFS. */
const EVEN = -16;

/** Mono sound gets louder by this many LU when it plays on both sides of a stereo file. */
const BOTH_SIDES = 10 * Math.log10(2);

/** Joins several recordings into one file, in the order given. */
export const joinAudio = async (
  {
    sources,
    stem,
    settings,
    between,
    even,
  }: {
    sources: readonly AudioSource[];
    stem: string;
    settings: SoundSettings;
    between: Between;
    /** Whether quiet recordings are made as loud as the others. */
    even: boolean;
  },
  report: Report,
): Promise<MadeMedia> => {
  const facts: Pick<Sound, "duration" | "sampleRate" | "channels">[] = [];
  for (const source of sources) {
    const { duration, sampleRate, channels } = await readSound(source);
    facts.push({ duration, sampleRate, channels });
  }
  const durations = facts.map(({ duration }) => duration);
  const sampleRate = Math.max(...facts.map((fact) => fact.sampleRate));
  const channels = Math.min(2, Math.max(...facts.map((fact) => fact.channels)));
  const blocks = chainSounds(
    sources.map(
      (source, index) => () =>
        even
          ? levelSound(source, {
              by: "target",
              loudness:
                EVEN -
                (channels === 2 && facts[index].channels === 1
                  ? BOTH_SIDES
                  : 0),
            })
          : readSound(source),
    ),
    {
      channels,
      sampleRate,
      between,
      overlap: blendLength(between, durations),
    },
  );
  const duration = joinedLength(durations, between);
  return writeSound({ sampleRate, channels, duration, blocks }, settings, {
    stem,
    report,
  });
};
