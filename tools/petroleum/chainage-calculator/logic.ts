import { readPosition, writeDecimal } from "../_kit/coordinates";
import { between, distance, project, type Position } from "../_kit/geodesy";
import type { Place } from "../_kit/places";

export type Marker = { km: number; position: Position };

export type LineError = { line: number; message: string };

/** The most marks that are worked out at once. */
export const MOST_MARKS = 5000;

const CHAINAGE =
  /^\s*(?:(?:km|kp|ch|chainage|marker|stone)\b\.?\s*[:=]?\s*)?(\d+\+\d{3}(?:\.\d+)?|\d+(?:\.\d+)?)\s*(km|m)?(?=$|[\s,;:])/i;

/** Reads a chainage at the start of a text: 142.350, km 142.350, 142+350 or 142350 m. Gives kilometres. */
export const readChainage = (
  text: string,
): { km: number; rest: string } | undefined => {
  const match = CHAINAGE.exec(text);
  if (!match) return undefined;
  const [whole, number, unit] = match;
  const [first, metres] = number.split("+");
  const km =
    metres === undefined
      ? Number(first) / (unit?.toLowerCase() === "m" ? 1000 : 1)
      : Number(first) + Number(metres) / 1000;
  return { km, rest: text.slice(whole.length).replace(/^[\s,;:]+/, "") };
};

/** Writes a chainage with metres, such as 142.350. */
export const writeChainage = (km: number): string => km.toFixed(3);

/** Splits a text into its filled lines, with their numbers. */
const filledLines = (text: string): { line: number; content: string }[] =>
  text
    .split(/\r?\n/)
    .map((content, index) => ({ line: index + 1, content: content.trim() }))
    .filter(({ content }) => content);

/** Reads markers, one on each line: the chainage, then the position. Puts them in order. */
export const readMarkers = (
  text: string,
): { markers: Marker[]; errors: LineError[] } => {
  const markers: Marker[] = [];
  const errors: LineError[] = [];
  for (const { line, content } of filledLines(text)) {
    const chainage = readChainage(content);
    const reading = chainage && readPosition(chainage.rest);
    if (!chainage || !reading)
      errors.push({ line, message: "Start with the chainage, e.g. 142.000" });
    else if (reading.error !== undefined)
      errors.push({ line, message: reading.error });
    else if (markers.some(({ km }) => km === chainage.km))
      errors.push({
        line,
        message: `Chainage ${writeChainage(chainage.km)} is there twice`,
      });
    else markers.push({ km: chainage.km, position: reading.position });
  }
  return { markers: markers.sort((a, b) => a.km - b.km), errors };
};

export type Stretch = {
  from: Marker;
  to: Marker;
  /** Metres by chainage, and in a straight line on the ground. */
  along: number;
  straight: number;
  /** The most that the line can lie beside the straight way between the markers, in metres. */
  bend: number;
};

/** Markers are read to about 5 m, and chainage follows slopes, so small differences mean nothing. */
const SLACK = 10;

/**
 * Compares the chainage between neighbouring markers with the straight distance. A line of length L
 * between points D apart stays within an ellipse whose half width is √(L² − D²) ÷ 2.
 */
export const readStretches = (markers: readonly Marker[]): Stretch[] =>
  markers.slice(1).map((to, index) => {
    const from = markers[index];
    const along = (to.km - from.km) * 1000;
    const straight = distance(from.position, to.position);
    return {
      from,
      to,
      along,
      straight,
      bend: Math.sqrt(Math.max(0, along ** 2 - straight ** 2)) / 2,
    };
  });

/** Whether markers are further apart than the chainage between them, which no line can do. */
export const isImpossible = ({ along, straight }: Stretch): boolean =>
  straight > along * 1.01 + SLACK;

export type Spot = {
  km: number;
  position: Position;
  stretch: Stretch;
  /** Metres beside the straight line between the markers; positive is right, looking to higher chainage. */
  side?: number;
  /** Metres from the place that was asked about. */
  away?: number;
};

/** Finds where a chainage lies, between its two neighbouring markers. */
export const placeChainage = (
  km: number,
  stretches: readonly Stretch[],
): Spot | undefined => {
  const stretch = stretches.find(
    ({ from, to }) => km >= from.km && km <= to.km,
  );
  if (!stretch) return undefined;
  const { from, to } = stretch;
  return {
    km,
    stretch,
    position: between(
      from.position,
      to.position,
      (km - from.km) / (to.km - from.km),
    ),
  };
};

/** Finds the chainage nearest to a place. */
export const chainageOf = (
  place: Position,
  stretches: readonly Stretch[],
): Spot | undefined => {
  let best: Spot | undefined;
  for (const stretch of stretches) {
    const { from, to } = stretch;
    const { share, side, away } = project(place, from.position, to.position);
    if (best && away >= best.away!) continue;
    best = {
      km: from.km + share * (to.km - from.km),
      position: place,
      stretch,
      side,
      away,
    };
  }
  return best;
};

export type Answer = { spots: Spot[]; errors: LineError[] };

/** Places every chainage of a list. */
export const placeList = (
  text: string,
  stretches: readonly Stretch[],
): Answer => {
  const spots: Spot[] = [];
  const errors: LineError[] = [];
  for (const { line, content } of filledLines(text)) {
    const chainage = readChainage(content);
    if (!chainage) {
      errors.push({ line, message: "Isn't a chainage such as 142.350" });
      continue;
    }
    const spot = placeChainage(chainage.km, stretches);
    if (spot) spots.push(spot);
    else
      errors.push({
        line,
        message: `${writeChainage(chainage.km)} lies outside your markers`,
      });
  }
  return { spots, errors };
};

/** Finds the chainage of every position in a list. */
export const chainageList = (
  text: string,
  stretches: readonly Stretch[],
): Answer => {
  const spots: Spot[] = [];
  const errors: LineError[] = [];
  for (const { line, content } of filledLines(text)) {
    const reading = readPosition(content);
    if (reading.error !== undefined) {
      errors.push({ line, message: reading.error });
      continue;
    }
    const spot = chainageOf(reading.position, stretches);
    if (!spot) continue;
    const isEnd =
      spot.km === stretches[0].from.km || spot.km === stretches.at(-1)!.to.km;
    // Past an end, the nearest point is the marker itself and not straight beside it.
    if (isEnd && spot.away! > Math.abs(spot.side!) + 1)
      errors.push({ line, message: "Lies beyond your first or last marker" });
    else spots.push(spot);
  }
  return { spots, errors };
};

/** Places marks at even steps, on round chainages, from the first marker to the last. */
export const evenMarks = (
  metres: number,
  stretches: readonly Stretch[],
): Answer => {
  const [first, last] = [stretches[0], stretches.at(-1)];
  if (!first || !last) return { spots: [], errors: [] };
  // Counted in whole steps, so that 0.1 km doesn't pile up tiny errors.
  const start = Math.ceil((first.from.km * 1000) / metres - 1e-6);
  const end = Math.floor((last.to.km * 1000) / metres + 1e-6);
  const count = Math.min(MOST_MARKS, Math.max(0, end - start + 1));
  return {
    spots: Array.from({ length: count }, (_, index) =>
      placeChainage(
        Math.min(
          last.to.km,
          Math.max(first.from.km, ((start + index) * metres) / 1000),
        ),
        stretches,
      ),
    ).filter((spot) => spot !== undefined),
    errors:
      end - start + 1 > MOST_MARKS
        ? [
            {
              line: 0,
              message: `Only the first ${MOST_MARKS.toLocaleString("en-US")} marks are made`,
            },
          ]
        : [],
  };
};

/** Says on which side a place lies, looking towards higher chainage. */
export const sideText = ({ side, away }: Spot): string =>
  away === undefined || side === undefined
    ? ""
    : away < 0.5
      ? "on the line"
      : `${Math.round(away)} m ${side >= 0 ? "right" : "left"}`;

/** Lists results for a sheet. */
export const spotRows = (spots: readonly Spot[]): string[][] => {
  const isReverse = spots.some(({ away }) => away !== undefined);
  return [
    [
      "Chainage (km)",
      "Latitude",
      "Longitude",
      ...(isReverse ? ["Distance from line"] : []),
      "Between markers",
      "Line may bend by (m)",
    ],
    ...spots.map((spot) => [
      writeChainage(spot.km),
      ...writeDecimal(spot.position).split(", "),
      ...(isReverse ? [sideText(spot)] : []),
      `${writeChainage(spot.stretch.from.km)} to ${writeChainage(spot.stretch.to.km)}`,
      String(Math.round(spot.stretch.bend)),
    ]),
  ];
};

/** Turns results into places for a map file. */
export const spotPlaces = (spots: readonly Spot[]): Place[] =>
  spots.map((spot) => ({
    name: `km ${writeChainage(spot.km)}`,
    description: spot.away === undefined ? "" : sideText(spot),
    kind: "point",
    parts: [[spot.position]],
    data: {},
  }));
