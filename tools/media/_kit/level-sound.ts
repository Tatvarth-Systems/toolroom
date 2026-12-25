import { shapeLoudness, type Sound } from "./blocks";
import { limitSound } from "./limiter";
import { CEILING, measureSound, toFactor, type Levels } from "./loudness";
import { Problem } from "./problems";
import { readSound } from "./read-sound";
import type { AudioSource, Range } from "./types";

/** How loud a recording should become. */
export type LevelPlan =
  /** Louder or quieter by a number of decibels. */
  | { by: "step"; decibels: number; protect: boolean }
  /** To a loudness in LUFS. */
  | { by: "target"; loudness: number }
  /** As loud as it can be without changing its peaks. */
  | { by: "peak" };

/** Results closer than this to the wanted loudness are good enough, in LU. */
const NEAR = 0.3;

/** Measures how loud a file is. */
export const measureLevels = async (
  { source, range }: { source: AudioSource; range?: Range },
  report?: (done: number, total: number) => void,
): Promise<Levels> => {
  const sound = await readSound(source, range);
  return measureSound(sound, (done) => report?.(done, sound.duration));
};

/** Finds the gain in decibels that a plan needs, and whether peaks have to be held back. */
const findGain = async (
  source: AudioSource,
  plan: LevelPlan,
  range?: Range,
): Promise<{ decibels: number; limits: boolean }> => {
  if (plan.by === "step")
    return { decibels: plan.decibels, limits: plan.protect };
  const { loudness, peak } = await measureLevels({ source, range });
  if (!Number.isFinite(peak) || !Number.isFinite(loudness))
    throw new Problem("There is nothing to hear in this file, only silence.");
  if (plan.by === "peak") return { decibels: CEILING - peak, limits: false };
  let decibels = plan.loudness - loudness;
  if (peak + decibels <= CEILING) return { decibels, limits: false };
  // Holding back peaks makes the whole a little quieter, so the result is measured and corrected.
  for (let round = 0; round < 3; round += 1) {
    const made = await measureSound(
      limitSound(
        await readSound(source, range),
        toFactor(decibels),
        toFactor(CEILING),
      ),
    );
    const missing = plan.loudness - made.loudness;
    if (Math.abs(missing) < NEAR) break;
    decibels += missing;
  }
  return { decibels, limits: true };
};

/** Reads a file, or a part of it, with its new loudness. */
export const levelSound = async (
  source: AudioSource,
  plan: LevelPlan,
  range?: Range,
): Promise<Sound> => {
  const { decibels, limits } = await findGain(source, plan, range);
  const sound = await readSound(source, range);
  if (limits) return limitSound(sound, toFactor(decibels), toFactor(CEILING));
  const factor = toFactor(decibels);
  return {
    ...sound,
    blocks: shapeLoudness(sound, () => factor),
  };
};
