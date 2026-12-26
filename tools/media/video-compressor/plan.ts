import type { Size } from "@/tools/image/_kit/size-plan";

import { evenSize, toShortSide } from "../_kit/sizes";
import type { MediaInfo } from "../_kit/types";

export type Level = "light" | "medium" | "strong";

/** What the new file will be made of. */
export type Plan = {
  size: Size;
  /** Most frames a second. */
  mostFrames: number;
  /** Bits a second. */
  rates: { picture: number; sound: number };
  /** Expected size in bytes. */
  expected: number;
};

/** How much of the original data stays, and how much a good picture of that size would need at most. */
const LEVELS = {
  light: { share: 0.7, need: 1, sound: 128_000 },
  medium: { share: 0.45, need: 0.6, sound: 128_000 },
  strong: { share: 0.25, need: 0.35, sound: 96_000 },
} as const;

/** Sound rates to choose from when space is short. */
const SOUND_RATES = [128_000, 96_000, 64_000, 48_000, 32_000];

/** Frames a second that no video needs to exceed. */
export const MOST_FRAMES = 60;

/** Below this rate no picture is worth looking at. */
const LEAST_PICTURE = 60_000;

/** Shorter sides that a video may shrink to. */
const STEPS = [1080, 720, 540, 480, 360, 240];

/** Part of the file that wrapper and index take up. */
const WRAPPER = 0.03;

/** Estimates the rate that H.264 needs for a clean picture: 5 million bits a second for Full HD with 30 frames. */
export const needOf = ({ width, height }: Size, frames: number): number =>
  5_000_000 *
  ((width * height) / (1920 * 1080)) ** 0.75 *
  Math.sqrt(Math.max(1, frames) / 30);

/** Works out the size of a file from its rates. */
const weigh = (
  { picture, sound }: { picture: number; sound: number },
  duration: number,
) => Math.round((((picture + sound) * duration) / 8) * (1 + WRAPPER));

/** Plans a smaller file that still looks good. */
export const planLevel = (
  { duration, video, audio }: MediaInfo,
  bytes: number,
  level: Level,
  /** Longest allowed shorter side in pixels, or 0 to keep the size. */
  most: number,
): Plan => {
  const original = evenSize(video!);
  const short = Math.min(original.width, original.height);
  const size = most && short > most ? toShortSide(original, most) : original;
  const { share, need, sound: rate } = LEVELS[level];
  const total = (bytes * 8) / Math.max(0.1, duration);
  // The page doesn't know the rate of the sound, but it is hardly ever more than this.
  const sound = audio ? Math.min(rate, total * 0.25) : 0;
  const good = needOf(size, video!.frameRate ?? 30);
  const picture = Math.round(
    Math.max(LEAST_PICTURE, Math.min((total - sound) * share, good * need)),
  );
  const rates = {
    picture,
    sound: audio ? Math.max(32_000, Math.round(sound)) : 0,
  };
  return {
    size,
    rates,
    mostFrames: MOST_FRAMES,
    expected: weigh(rates, duration),
  };
};

/** Tells the smallest file that can still be made of a video. */
export const leastBytes = ({ duration, audio }: MediaInfo): number =>
  weigh(
    { picture: LEAST_PICTURE, sound: audio ? SOUND_RATES.at(-1)! : 0 },
    duration,
  );

/** Plans a file that stays below a limit. Gives nothing when the video is too long for it. */
export const planLimit = (info: MediaInfo, limit: number): Plan | undefined => {
  const { duration, video, audio } = info;
  if (leastBytes(info) > limit) return undefined;
  const budget = (limit * 8) / Math.max(0.1, duration) / (1 + WRAPPER);
  const sound = audio
    ? (SOUND_RATES.find((rate) => rate <= budget * 0.15) ?? SOUND_RATES.at(-1)!)
    : 0;
  const original = evenSize(video!);
  const short = Math.min(original.width, original.height);
  const frames = video!.frameRate ?? 30;
  // A smaller picture that is clean looks better than a large one full of blocks.
  const sizes = [
    original,
    ...STEPS.filter((step) => step < short).map((step) =>
      toShortSide(original, step),
    ),
  ];
  const left = budget - sound;
  const calm = Math.min(frames, 30);
  const size =
    sizes.find((one) => left >= needOf(one, calm) * 0.3) ?? sizes.at(-1)!;
  // More than needed for a good picture only makes the file larger.
  const picture = Math.round(
    Math.max(LEAST_PICTURE, Math.min(left, needOf(size, frames) * 1.5)),
  );
  const isTight = left < needOf(size, frames) * 0.5;
  const rates = { picture, sound };
  return {
    size,
    rates,
    mostFrames: frames > 33 && isTight ? 30 : MOST_FRAMES,
    expected: Math.min(limit, weigh(rates, duration)),
  };
};
