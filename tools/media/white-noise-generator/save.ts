import { fadeGain, shapeLoudness, type Sound } from "../_kit/blocks";
import type { MadeMedia, Report } from "../_kit/types";
import { writeSound, type SoundSettings } from "../_kit/write-sound";
import { noiseBlocks, type NoiseColor } from "./noise";

/** Saves noise as a file. */
export const saveNoise = (
  {
    color,
    cutoff,
    minutes,
    settings,
  }: {
    color: NoiseColor;
    cutoff: number;
    minutes: number;
    settings: SoundSettings;
  },
  report: Report,
): Promise<MadeMedia> => {
  const seconds = minutes * 60;
  const sound: Sound = {
    sampleRate: 44100,
    channels: 2,
    duration: seconds,
    blocks: noiseBlocks(color, seconds, 44100, cutoff),
  };
  return writeSound(
    {
      ...sound,
      blocks: shapeLoudness(sound, (time) =>
        fadeGain(time, seconds, 0.05, 0.05),
      ),
    },
    settings,
    { stem: `${color}-noise-${minutes}-min`, report },
  );
};
