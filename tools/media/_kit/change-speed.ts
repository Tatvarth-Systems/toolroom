import type { Block, Sound } from "./blocks";
import { createResampler } from "./resample";
import { createStretcher } from "./stretch";

/** Plays sound faster or slower, with the same pitch, or like a tape whose pitch follows the speed. */
export const changeSpeed = (
  { blocks, sampleRate, channels, duration }: Sound,
  factor: number,
  keepPitch: boolean,
): Sound => {
  /** Changes one piece after another. */
  async function* change(): AsyncGenerator<Block> {
    const changer = keepPitch
      ? createStretcher(sampleRate, channels, factor)
      : createResampler(sampleRate * factor, sampleRate, channels);
    for await (const block of blocks) yield changer.push(block);
    yield changer.finish();
  }
  return {
    sampleRate,
    channels,
    duration: duration / factor,
    blocks: change(),
  };
};
