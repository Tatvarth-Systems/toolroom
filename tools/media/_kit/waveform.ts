import { mix } from "./blocks";
import { readSound } from "./read-sound";
import type { AudioSource, Report } from "./types";

/** Finds the loudest sample in each of many equal stretches, for drawing a waveform. */
export const findPeaks = async (
  { source, count }: { source: AudioSource; count: number },
  report: Report,
): Promise<Float32Array> => {
  const sound = await readSound(source);
  const total = Math.max(1, Math.round(sound.duration * sound.sampleRate));
  const peaks = new Float32Array(count);
  let position = 0;
  for await (const block of sound.blocks) {
    const [samples] = mix(block, 1);
    for (let index = 0; index < samples.length; index += 1) {
      const slot = Math.min(
        count - 1,
        Math.floor(((position + index) / total) * count),
      );
      const value = Math.abs(samples[index]);
      if (value > peaks[slot]) peaks[slot] = value;
    }
    position += samples.length;
    report(position, total);
  }
  return peaks;
};
