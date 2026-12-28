/** Two clicks closer than this, in milliseconds, are hardly possible by hand: a worn switch makes two of one. */
export const BOUNCE = 80;
/** A step of the wheel against the direction within this time is a jump of the wheel, not a decision. */
const JUMP = 100;
/** A button that is down again this soon after it was let go lost contact, for example while dragging. */
const LOST = 25;

export const BUTTONS = [
  { button: 0, name: "Left" },
  { button: 1, name: "Middle (wheel)" },
  { button: 2, name: "Right" },
  { button: 3, name: "Back" },
  { button: 4, name: "Forward" },
] as const;

export type Presses = {
  count: number;
  /** Clicks that came too soon after the one before. */
  bounces: number;
  last: number;
  /** Time in milliseconds between the last two presses. */
  gap?: number;
  released?: number;
  isDown: boolean;
};
export type Clicks = Readonly<Record<number, Presses>>;

/** Notes that a button went down. */
export const pressButton = (
  clicks: Clicks,
  button: number,
  time: number,
): Clicks => {
  const before = clicks[button];
  const gap = before && time - before.last;
  const isBounce =
    (gap !== undefined && gap < BOUNCE) ||
    (before?.released !== undefined && time - before.released < LOST);
  return {
    ...clicks,
    [button]: {
      count: (before?.count ?? 0) + 1,
      bounces: (before?.bounces ?? 0) + Number(isBounce),
      last: time,
      gap,
      isDown: true,
    },
  };
};

/** Notes that a button was let go. */
export const releaseButton = (
  clicks: Clicks,
  button: number,
  time: number,
): Clicks =>
  clicks[button]?.isDown
    ? {
        ...clicks,
        [button]: { ...clicks[button], isDown: false, released: time },
      }
    : clicks;

export type Wheel = {
  up: number;
  down: number;
  left: number;
  right: number;
  /** Single steps against the direction in the middle of a turn. */
  jumps: number;
  last?: { direction: "up" | "down"; time: number; run: number };
};
export const STILL_WHEEL: Wheel = {
  up: 0,
  down: 0,
  left: 0,
  right: 0,
  jumps: 0,
};

/** Notes a step of the wheel. */
export const turnWheel = (
  wheel: Wheel,
  { x, y, time }: { x: number; y: number; time: number },
): Wheel => {
  if (Math.abs(x) > Math.abs(y))
    return x < 0
      ? { ...wheel, left: wheel.left + 1 }
      : { ...wheel, right: wheel.right + 1 };
  if (!y) return wheel;
  const direction = y < 0 ? "up" : "down";
  const { last } = wheel;
  const isSame = last?.direction === direction;
  // Three steps the same way make a turn; a step back right after that is a jump.
  const isJump = Boolean(
    last && !isSame && last.run >= 3 && time - last.time < JUMP,
  );
  return {
    ...wheel,
    [direction]: wheel[direction] + 1,
    jumps: wheel.jumps + Number(isJump),
    last: { direction, time, run: isSame && last ? last.run + 1 : 1 },
  };
};

/** Fewest reports from which a rate is worked out. */
const LEAST_REPORTS = 60;

/** Works out how often a mouse reports its place in a second; undefined with too few reports. */
export const reportRate = (times: readonly number[]): number | undefined => {
  const gaps = times
    .slice(1)
    .map((time, index) => time - times[index])
    .filter((gap) => gap > 0)
    .sort((a, b) => a - b);
  if (gaps.length < LEAST_REPORTS) return undefined;
  const middle = gaps[Math.floor(gaps.length / 2)];
  // Pauses of the hand aren't gaps between reports.
  const steady = gaps.filter((gap) => gap <= middle * 3);
  const mean = steady.reduce((sum, gap) => sum + gap, 0) / steady.length;
  return Math.round(1000 / mean);
};

const USUAL_RATES = [60, 90, 125, 250, 500, 1000, 2000, 4000, 8000];

/** Finds the setting that a measured rate probably comes from; undefined if none is near. */
export const usualRate = (rate: number): number | undefined =>
  USUAL_RATES.find((usual) => Math.abs(rate - usual) / usual <= 0.12);
