import type { Position } from "./geodesy";

/** A position with the height that some files add, in metres. */
export type Vertex = Position & { height?: number };

/**
 * One thing on a map. A point has one part with one vertex. A line can have several parts, such as a track
 * with breaks. An area has its outline as the first part and any holes after it.
 */
export type Place = {
  name: string;
  description: string;
  kind: "point" | "line" | "area";
  parts: Vertex[][];
  /** Extra columns, by name. */
  data: Record<string, string>;
};

export type PlaceFile = {
  places: Place[];
  /** What was left out or guessed, for the visitor to know. */
  notes: string[];
};

/** Says what stopped a file from being read, in words for the visitor. */
export class PlaceProblem extends Error {}

/** Whether both numbers can be a position on earth. */
export const isPosition = (latitude: number, longitude: number): boolean =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  Math.abs(latitude) <= 90 &&
  Math.abs(longitude) <= 180;

/** Makes a vertex, leaving out a height that isn't a number. */
export const vertex = (
  latitude: number,
  longitude: number,
  height?: number,
): Vertex => ({
  latitude,
  longitude,
  ...(height !== undefined && Number.isFinite(height) && { height }),
});

/** Takes the repeated first corner off the end of an outline. */
export const openRing = (ring: readonly Vertex[]): Vertex[] => {
  const [first, last] = [ring[0], ring.at(-1)];
  return ring.length > 1 &&
    first.latitude === last?.latitude &&
    first.longitude === last.longitude
    ? ring.slice(0, -1)
    : [...ring];
};

/** Repeats the first corner at the end of an outline, as map files want it. */
export const closeRing = (ring: readonly Vertex[]): Vertex[] =>
  ring.length ? [...ring, ring[0]] : [];

/** Drops places without enough points to draw them, and says how many. */
export const usable = (
  places: readonly Place[],
  notes: readonly string[] = [],
): PlaceFile => {
  const least = { point: 1, line: 2, area: 3 };
  const kept = places.flatMap((place) => {
    const parts = place.parts.filter(
      (part) => part.length >= least[place.kind],
    );
    // Without its outline, the holes of an area mean nothing.
    const isWhole =
      place.kind !== "area" || (place.parts[0]?.length ?? 0) >= least.area;
    return parts.length && isWhole ? [{ ...place, parts }] : [];
  });
  const lost = places.length - kept.length;
  return {
    places: kept,
    notes: [
      ...new Set([
        ...notes,
        ...(lost
          ? [
              `${lost} ${lost === 1 ? "item has" : "items have"} too few points to draw and ${lost === 1 ? "was" : "were"} left out.`,
            ]
          : []),
      ]),
    ],
  };
};

/** Counts places by kind, e.g. "3 points and 1 line". */
export const countKinds = (places: readonly Place[]): string => {
  const words = (["point", "line", "area"] as const).flatMap((kind) => {
    const count = places.filter((place) => place.kind === kind).length;
    return count
      ? [`${count.toLocaleString("en-US")} ${kind}${count === 1 ? "" : "s"}`]
      : [];
  });
  return words.length > 1
    ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`
    : (words[0] ?? "nothing");
};
