import type { Size } from "../_kit/paper";
import { ASCENT, DESCENT, type Align, type Look, type TextMark } from "./marks";

export type Edge = "top" | "bottom";
export type Side = "left" | "center" | "right";

/** A place at the edge of a page where a line of text can go. */
export type Spot = `${Edge}-${Side}`;

export const EDGES = ["top", "bottom"] as const satisfies readonly Edge[];
export const SIDES = [
  "left",
  "center",
  "right",
] as const satisfies readonly Side[];

const ALIGN: Readonly<Record<Side, Align>> = {
  left: "start",
  center: "middle",
  right: "end",
};

/** Swaps left and right, for the back of a sheet in a book. */
export const mirrorSpot = (spot: Spot): Spot => {
  const [edge, side] = spot.split("-") as [Edge, Side];
  return `${edge}-${side === "left" ? "right" : side === "right" ? "left" : "center"}`;
};

/** Puts a line of text at an edge. Margins are in points, from the edge of the page to the text. */
export const placeInSpot = (
  text: string,
  spot: Spot,
  { width, height }: Size,
  look: Look,
  margin: { edge: number; side: number },
): TextMark => {
  const [edge, side] = spot.split("-") as [Edge, Side];
  return {
    kind: "text",
    lines: [text],
    ...look,
    align: ALIGN[side],
    x:
      side === "left"
        ? margin.side
        : side === "right"
          ? width - margin.side
          : width / 2,
    y:
      edge === "top"
        ? margin.edge + look.size * ASCENT
        : height - margin.edge - look.size * DESCENT,
  };
};
