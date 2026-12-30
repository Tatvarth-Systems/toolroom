import {
  fromUtm,
  toUtm,
  utmBand,
  wrapLongitude,
  type Position,
} from "./geodesy";

export type CoordinateReading = {
  position: Position;
  /** How the text was understood, e.g. "Degrees, minutes, seconds". */
  form: string;
  /** Something to check, such as latitude and longitude in the wrong order. */
  note?: string;
};

export type ReadResult =
  (CoordinateReading & { error?: undefined }) | { error: string };

export type Order = "latitude" | "longitude";

/** Tidies the many signs for degrees, minutes and seconds that phones, Word and surveyors use. */
const tidy = (text: string): string =>
  text
    // Compatibility forms would turn this sign into the letter o.
    .replace(/[º˚]/g, "°")
    .normalize("NFKC")
    .replace(/[−–—]/g, "-")
    .replace(/\bdeg(?:rees?)?\b\.?/gi, "°")
    .replace(/[′‘’ʹ`´]/g, "'")
    .replace(/[″“”ʺ]|''/g, '"')
    .replace(/\b(?:minutes?|min)\b\.?/gi, "'")
    .replace(/\b(?:seconds?|sec)\b\.?/gi, '"')
    .replace(/\b(?:latitude|lat|longitude|long|lon|lng)\b\s*[.:=]?/gi, " ")
    .replace(/\b(north|south|east|west)\b/gi, (word) => word[0].toUpperCase())
    .replace(/\s+/g, " ")
    .trim();

const MAP_LINKS = [
  // The pin itself comes before the middle of the map.
  /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
  /[?&](?:q|query|ll|center|destination)=(?:loc:)?(-?\d+(?:\.\d+)?)(?:,|%2C)\+?(-?\d+(?:\.\d+)?)/i,
  /\/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
];

const UTM =
  /^(?:zone\s*)?(\d{1,2})\s*([a-z])?[\s,;]+(?:e\s*[:=]?\s*)?(\d{5,7}(?:\.\d+)?)\s*m?\s*e?[\s,;]+(?:n\s*[:=]?\s*)?(\d{1,8}(?:\.\d+)?)\s*m?\s*n?$/i;

const HALF = /-?\d+(?:\.\d+)?/g;

type Half = { value: number; parts: number; axis?: Order };

/** Reads one half of a pair: degrees with perhaps minutes and seconds, and a letter for the direction. */
const readHalf = (text: string): Half | string => {
  const letters = text.match(/[nsew]/gi) ?? [];
  if (letters.length > 1) return "One half has two directions";
  if (/[^\d\s.,°'"nsew+:-]/i.test(text)) return "Has letters that don't belong";
  const numbers = text.replace(/(\d)\s*-\s*(?=\d)/g, "$1 ").match(HALF) ?? [];
  if (numbers.length < 1 || numbers.length > 3) return "Can't be read";
  const [degrees = 0, minutes = 0, seconds = 0] = numbers.map(Number);
  if (minutes < 0 || seconds < 0 || minutes >= 60 || seconds >= 60)
    return "Minutes and seconds must be below 60";
  if (
    (numbers.length > 1 && !Number.isInteger(degrees)) ||
    (numbers.length > 2 && !Number.isInteger(minutes))
  )
    return "Only the last part can have decimals";
  const size = Math.abs(degrees) + minutes / 60 + seconds / 3600;
  const letter = letters[0]?.toUpperCase();
  const isMinus = numbers[0]?.startsWith("-") ?? false;
  if (isMinus && letter && "SW".includes(letter))
    return "Has both a minus and a direction";
  return {
    value: isMinus || letter === "S" || letter === "W" ? -size : size,
    parts: numbers.length,
    axis: letter
      ? "NS".includes(letter)
        ? "latitude"
        : "longitude"
      : undefined,
  };
};

/** Cuts a pair in two: at a letter, at a comma, or in the middle of its numbers. */
const splitPair = (text: string): [string, string] | undefined => {
  const after = /^([^nsew]*[nsew])[\s,;/]*([^nsew]*[nsew])$/i.exec(text);
  if (after && /\d/.test(after[1])) return [after[1], after[2]];
  const before = /^([nsew][^nsew]*?)[\s,;/]*([nsew][^nsew]*)$/i.exec(text);
  if (before) return [before[1], before[2]];
  const parts = text.split(/\s*[,;/]\s*|\t/).filter(Boolean);
  if (parts.length === 2) return [parts[0], parts[1]];
  const numbers = [...text.matchAll(/[+-]?\d+(?:\.\d+)?[°'"]?/g)];
  if (parts.length > 2 || ![2, 4, 6].includes(numbers.length)) return undefined;
  const cut = numbers[numbers.length / 2].index;
  return [text.slice(0, cut), text.slice(cut)];
};

const FORMS = [
  "Decimal degrees",
  "Degrees and decimal minutes",
  "Degrees, minutes, seconds",
];

/** Reads UTM. The letter S can mean south or the band from 32 to 40 degrees north. */
const readUtm = (match: RegExpExecArray): ReadResult => {
  const [zone, easting, northing] = [match[1], match[3], match[4]].map(Number);
  const letter = match[2]?.toUpperCase();
  if (zone < 1 || zone > 60) return { error: "UTM zones run from 1 to 60" };
  if (easting < 100_000 || easting >= 900_000)
    return { error: "A UTM easting lies between 100,000 and 900,000" };
  if (northing > 10_000_000)
    return { error: "A UTM northing is at most 10,000,000" };
  if (letter && !"CDEFGHJKLMNPQRSTUVWX".includes(letter))
    return { error: `${letter} isn't a UTM letter` };
  // Band S covers northings from about 3.54 to 4.43 million.
  const isBand = letter === "S" && northing > 3_500_000 && northing < 4_450_000;
  const north = !letter || letter >= "N" ? letter !== "S" || isBand : false;
  const position = fromUtm({ zone, north, easting, northing });
  if (Math.abs(position.latitude) > 84.5)
    return { error: "This northing lies outside UTM" };
  return {
    position,
    form: "UTM",
    note: !letter
      ? "No letter after the zone, so it was read as north of the equator."
      : letter === "S"
        ? isBand
          ? "S was read as the band from 32° to 40° north. For the southern half, write a band letter such as F."
          : "S was read as south of the equator."
        : undefined,
  };
};

/** Reads a position written in any usual way, or a Google Maps link that holds one. */
export const readPosition = (
  raw: string,
  order: Order = "latitude",
): ReadResult => {
  if (/^\s*(?:https?:\/\/|geo:)/i.test(raw)) {
    for (const pattern of [...MAP_LINKS, /^\s*geo:(-?[\d.]+),(-?[\d.]+)/i]) {
      const found = pattern.exec(raw);
      if (found) return readPosition(`${found[1]}, ${found[2]}`);
    }
    return {
      error:
        "This link holds no coordinates. Open it and copy the numbers from the address bar.",
    };
  }
  const text = tidy(raw);
  const utm = UTM.exec(text);
  if (utm) return readUtm(utm);
  const halves = splitPair(text);
  if (!halves) return { error: "Two coordinates are needed" };
  const [first, second] = halves.map(readHalf);
  if (typeof first === "string") return { error: first };
  if (typeof second === "string") return { error: second };
  if (first.axis && first.axis === second.axis)
    return { error: `Both halves are a ${first.axis}` };
  const firstIs =
    first.axis ??
    (second.axis
      ? second.axis === "latitude"
        ? "longitude"
        : "latitude"
      : order);
  let [latitude, longitude] = (
    firstIs === "latitude" ? [first, second] : [second, first]
  ).map(({ value }) => value);
  let note: string | undefined;
  const isNamed = first.axis ?? second.axis;
  if (!isNamed && Math.abs(latitude) > 90 && Math.abs(longitude) <= 90) {
    [latitude, longitude] = [longitude, latitude];
    note =
      "The first number is too large for a latitude, so the two were swapped.";
  } else if (
    !isNamed &&
    latitude >= 68 &&
    latitude <= 90 &&
    longitude >= 6 &&
    longitude <= 38
  )
    note =
      "This lies in the far north. If you meant India, longitude and latitude are the wrong way round.";
  if (Math.abs(latitude) > 90)
    return { error: "A latitude is at most 90 degrees" };
  if (Math.abs(longitude) > 180)
    return { error: "A longitude is at most 180 degrees" };
  return {
    position: { latitude, longitude },
    form: FORMS[Math.max(first.parts, second.parts) - 1],
    note,
  };
};

/** Writes degrees with a letter, carrying 59.99 seconds over into the next minute. */
const writeHalf = (
  value: number,
  letters: string,
  style: "dms" | "ddm",
  decimals: number,
): string => {
  const unit = style === "dms" ? 3600 : 60;
  const factor = 10 ** decimals;
  const total = Math.round(Math.abs(value) * unit * factor);
  const degrees = Math.floor(total / (unit * factor));
  const rest = (total - degrees * unit * factor) / factor;
  const letter = letters[value < 0 && total > 0 ? 1 : 0];
  /** Two digits before the point, as surveyors write them. */
  const pad = (number: number, places: number): string =>
    number.toFixed(places).padStart(places ? places + 3 : 2, "0");
  if (style === "ddm") return `${degrees}° ${pad(rest, decimals)}' ${letter}`;
  const minutes = Math.floor(rest / 60);
  return `${degrees}° ${pad(minutes, 0)}' ${pad(rest - minutes * 60, decimals)}" ${letter}`;
};

/** Writes decimal degrees; six decimals are about 10 cm. */
export const writeDecimal = (
  { latitude, longitude }: Position,
  decimals = 6,
): string =>
  [latitude, wrapLongitude(longitude)]
    .map((value) => (Number(value.toFixed(decimals)) || 0).toFixed(decimals))
    .join(", ");

/** Writes degrees, minutes and seconds to a hundredth of a second, about 30 cm. */
export const writeDms = ({ latitude, longitude }: Position): string =>
  `${writeHalf(latitude, "NS", "dms", 2)}, ${writeHalf(longitude, "EW", "dms", 2)}`;

/** Writes degrees and decimal minutes, as marine and hand-held GPS sets show them. */
export const writeDdm = ({ latitude, longitude }: Position): string =>
  `${writeHalf(latitude, "NS", "ddm", 4)}, ${writeHalf(longitude, "EW", "ddm", 4)}`;

/** Writes UTM with its band letter, to the nearest decimetre; blank near the poles. */
export const writeUtm = (position: Position): string => {
  const utm = toUtm(position);
  return utm
    ? `${utm.zone}${utmBand(position.latitude)} ${utm.easting.toFixed(1)} ${utm.northing.toFixed(1)}`
    : "";
};

/** A link that shows a position in Google Maps. Following it tells Google that position. */
export const mapLink = (position: Position): string =>
  `https://www.google.com/maps/search/?api=1&query=${writeDecimal(position).replace(", ", "%2C")}`;
