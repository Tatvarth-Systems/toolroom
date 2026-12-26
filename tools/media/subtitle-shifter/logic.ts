import {
  retime,
  shiftAssTimes,
  type ReadCues,
  type Timing,
} from "../_kit/cues";

/** Speeds of films and videos, in pictures a second. */
export const RATES = [
  { value: "23.976", label: "23.976 (film, Blu-ray)" },
  { value: "24", label: "24 (cinema)" },
  { value: "25", label: "25 (TV in Europe and India)" },
  { value: "29.97", label: "29.97 (TV in America)" },
  { value: "30", label: "30 (web video)" },
] as const;

export type Rate = (typeof RATES)[number]["value"];

/** Pictures a second, as exactly as the standards say. */
const EXACT: Readonly<Record<Rate, number>> = {
  "23.976": 24000 / 1001,
  "24": 24,
  "25": 25,
  "29.97": 30000 / 1001,
  "30": 30,
};

/** Works out the change for subtitles that were timed for a video with another speed. */
export const rateTiming = (made: Rate, wanted: Rate): Timing => ({
  factor: EXACT[made] / EXACT[wanted],
  shift: 0,
});

/** Says in words what a change does. */
export const describeTiming = ({ factor, shift }: Timing): string => {
  const parts = [
    Math.abs(factor - 1) > 1e-6 && `stretched to ${(factor * 100).toFixed(3)}%`,
    Math.abs(shift) >= 0.0005 &&
      `moved ${Math.abs(shift).toFixed(3)} seconds ${shift > 0 ? "later" : "earlier"}`,
  ].filter(Boolean);
  return parts.length ? `All times are ${parts.join(" and ")}.` : "";
};

/** Changes the times. An ASS file is changed in place, so that its colors and positions stay. */
export const shiftFile = (
  { source, read }: { source: string; read: ReadCues },
  timing: Timing,
  from: number,
) => {
  const cues = retime(read.cues, timing, from);
  return {
    cues,
    dropped: read.cues.length - cues.length,
    own:
      read.format === "ass"
        ? { format: "ass" as const, text: shiftAssTimes(source, timing, from) }
        : undefined,
  };
};
