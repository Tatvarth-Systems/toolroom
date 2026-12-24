import { mix } from "../_kit/blocks";
import { toDecibels } from "../_kit/loudness";
import { readSound } from "../_kit/read-sound";
import type { AudioSource, Report } from "../_kit/types";
import { STEP } from "./logic";

/** Measures every hundredth of a second: the highest sample for drawing, and the average loudness for finding pauses. */
export const findLevels = async (
  { source }: { source: AudioSource },
  report: Report,
): Promise<{ peaks: Float32Array; levels: Float32Array }> => {
  const sound = await readSound(source);
  const count = Math.max(1, Math.ceil(sound.duration / STEP - 1e-6));
  const peaks = new Float32Array(count);
  const energies = new Float64Array(count);
  const sizes = new Uint32Array(count);
  const total = Math.max(1, sound.duration * sound.sampleRate);
  let position = 0;
  for await (const block of sound.blocks) {
    const [samples] = mix(block, 1);
    for (let index = 0; index < samples.length; index += 1) {
      const slot = Math.min(
        count - 1,
        Math.floor((position + index) / sound.sampleRate / STEP),
      );
      const value = samples[index];
      peaks[slot] = Math.max(peaks[slot], Math.abs(value));
      energies[slot] += value * value;
      sizes[slot] += 1;
    }
    position += samples.length;
    report(position, total);
  }
  const levels = Float32Array.from(energies, (energy, index) =>
    Math.max(-120, toDecibels(Math.sqrt(energy / (sizes[index] || 1)))),
  );
  return { peaks, levels };
};
