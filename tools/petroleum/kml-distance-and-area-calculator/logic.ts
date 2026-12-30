import { readPosition } from "../_kit/coordinates";
import { distance, lineLength, ringArea, type Position } from "../_kit/geodesy";
import { closeRing, type Place } from "../_kit/places";

export type Measured = {
  name: string;
  kind: "line" | "area";
  corners: number;
  /** Length of a line, or the way around an area, in metres. */
  length: number;
  /** Square metres, without holes. */
  area?: number;
};

/** Whether two sides of an outline cross, which makes its area meaningless. */
export const crossesItself = (ring: readonly Position[]): boolean => {
  const count = ring.length;
  // Every side is compared with every other, so long outlines are left alone.
  if (count < 4 || count > 1500) return false;
  /** Tells on which side of a line through two points a third lies. */
  const turn = (a: Position, b: Position, c: Position): number =>
    Math.sign(
      (b.longitude - a.longitude) * (c.latitude - a.latitude) -
        (b.latitude - a.latitude) * (c.longitude - a.longitude),
    );
  for (let i = 0; i < count; i += 1)
    for (let j = i + 2; j < count; j += 1) {
      if (i === 0 && j === count - 1) continue;
      const [a, b] = [ring[i], ring[i + 1]];
      const [c, d] = [ring[j], ring[(j + 1) % count]];
      if (
        turn(a, b, c) * turn(a, b, d) < 0 &&
        turn(c, d, a) * turn(c, d, b) < 0
      )
        return true;
    }
  return false;
};

/** Measures every line and area. Points have no size. */
export const measure = (places: readonly Place[]): Measured[] =>
  places.flatMap(({ name, kind, parts }): Measured[] => {
    if (kind === "point") return [];
    const corners = parts.reduce((sum, part) => sum + part.length, 0);
    if (kind === "line")
      return [
        {
          name,
          kind,
          corners,
          length: parts.reduce((sum, part) => sum + lineLength(part), 0),
        },
      ];
    const [outline, ...holes] = parts;
    return [
      {
        name,
        kind,
        corners,
        length: lineLength(closeRing(outline)),
        area: Math.max(
          0,
          holes.reduce((sum, hole) => sum - ringArea(hole), ringArea(outline)),
        ),
      },
    ];
  });

/** Lists the length of each side, for checking against a tape. */
export const sides = (
  corners: readonly Position[],
  isClosed: boolean,
): { from: number; to: number; metres: number }[] => {
  const line = isClosed ? [...corners, corners[0]] : corners;
  return line.slice(1).map((corner, index) => ({
    from: index + 1,
    to: ((index + 1) % corners.length) + 1,
    metres: distance(line[index], corner),
  }));
};

/** Reads typed corners, one on each line. */
export const readCorners = (
  text: string,
): { corners: Position[]; errors: { line: number; message: string }[] } => {
  const corners: Position[] = [];
  const errors: { line: number; message: string }[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const reading = readPosition(line);
    if (reading.error === undefined) corners.push(reading.position);
    else errors.push({ line: index + 1, message: reading.error });
  });
  const [first, last] = [corners[0], corners.at(-1)];
  // Some people repeat the first corner at the end.
  if (
    corners.length > 3 &&
    first.latitude === last?.latitude &&
    first.longitude === last.longitude
  )
    corners.pop();
  return { corners, errors };
};
