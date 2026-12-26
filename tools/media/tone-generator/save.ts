import { fadeGain, shapeLoudness, type Sound } from "../_kit/blocks";
import type { MadeMedia, Report } from "../_kit/types";
import { writeSound, type SoundSettings } from "../_kit/write-sound";
import { toneBlocks, type Tone } from "./tone";

/** Saves a tone as a file. */
export const saveTone = (
  { tone, settings }: { tone: Tone; settings: SoundSettings },
  report: Report,
): Promise<MadeMedia> => {
  const sampleRate = 48000;
  const { from, to, seconds, side } = tone;
  const sound: Sound = {
    sampleRate,
    channels: side === "both" ? 1 : 2,
    duration: seconds,
    blocks: toneBlocks(tone, sampleRate),
  };
  return writeSound(
    {
      ...sound,
      // Without a short fade, a tone starts and ends with a click.
      blocks: shapeLoudness(sound, (time) =>
        fadeGain(time, seconds, 0.01, 0.01),
      ),
    },
    settings,
    {
      stem: `${tone.shape}-${Math.round(from)}${from === to ? "" : `-to-${Math.round(to)}`}hz`,
      report,
    },
  );
};
