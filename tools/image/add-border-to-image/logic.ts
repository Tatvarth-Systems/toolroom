import type { Frame } from "../_kit/frame";

export const PLAIN_FRAME: Frame = {
  width: 5,
  color: "#ffffff",
  bottom: 0,
  line: 0,
  lineColor: "#111827",
  round: 0,
};

/** Ready-made borders. Each one only sets the controls, so it can be changed further. */
export const FRAMES: readonly { name: string; frame: Frame }[] = [
  { name: "White", frame: PLAIN_FRAME },
  { name: "Black", frame: { ...PLAIN_FRAME, color: "#111827" } },
  {
    name: "Thin line",
    frame: { ...PLAIN_FRAME, width: 0.4, color: "#111827" },
  },
  {
    name: "Instant photo",
    frame: { ...PLAIN_FRAME, width: 6, bottom: 16, color: "#fdfcf8" },
  },
  {
    name: "Gallery",
    frame: { ...PLAIN_FRAME, width: 9, line: 0.5, lineColor: "#6b7280" },
  },
  {
    name: "Wooden",
    frame: {
      ...PLAIN_FRAME,
      width: 5,
      color: "#6b4226",
      line: 4,
      lineColor: "#faf6ee",
    },
  },
  {
    name: "Soft corners",
    frame: { ...PLAIN_FRAME, width: 6, round: 6, color: "#e0e7ff" },
  },
];

/** Tells which ready-made border the controls match. */
export const nameOf = (frame: Frame): string | undefined =>
  FRAMES.find((ready) =>
    (Object.keys(PLAIN_FRAME) as (keyof Frame)[]).every(
      (key) => ready.frame[key] === frame[key],
    ),
  )?.name;
