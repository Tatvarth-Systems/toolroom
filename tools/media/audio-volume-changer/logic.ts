import type { LevelPlan } from "../_kit/level-sound";
import { CEILING, type Levels } from "../_kit/loudness";

/** Writes decibels with a sign and one decimal. */
export const writeGain = (decibels: number): string => {
  const rounded = Math.round(decibels * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded} dB`;
};

/** Says how loud a file is now and what will happen to it. */
export const describeLevels = (levels: Levels, plan: LevelPlan): string => {
  const { loudness, peak } = levels;
  if (!Number.isFinite(peak) || !Number.isFinite(loudness))
    return "Only silence, or nearly.";
  const now = `Now ${Math.round(loudness * 10) / 10} LUFS, peak ${Math.round(peak * 10) / 10} dB`;
  const gain =
    plan.by === "step"
      ? plan.decibels
      : plan.by === "peak"
        ? CEILING - peak
        : plan.loudness - loudness;
  // Small overshoots of a tenth can't be heard.
  const isOver = plan.by !== "peak" && peak + gain > CEILING + 0.1;
  if (!isOver) return `${now}. ${writeGain(gain)}`;
  if (plan.by === "step" && !plan.protect)
    return peak + gain > 0.1
      ? `${now}. ${writeGain(gain)}, so loud parts will distort`
      : `${now}. ${writeGain(gain)}`;
  return `${now}. ${writeGain(gain)}, peaks are held back`;
};
