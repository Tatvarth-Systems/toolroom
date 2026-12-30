import type { Exif } from "@/tools/security/_kit/exif";

import type { Position } from "../_kit/geodesy";
import type { Place } from "../_kit/places";

export type PhotoInfo = {
  name: string;
  /** Written as the camera wrote it, without a time zone. */
  taken: string;
  position?: Position;
  /** Metres above sea level. */
  height?: number;
  /** Where the camera pointed, in degrees from north. */
  direction?: number;
  /** How exact the phone thought the position was, in metres. */
  accuracy?: number;
};

/** Finds a number among the listed details. */
const numberOf = (exif: Exif, label: string): number | undefined => {
  const field = exif.fields.find((one) => one.label === label);
  const value = field ? Number.parseFloat(field.value) : Number.NaN;
  return Number.isFinite(value) ? value : undefined;
};

/** Collects what a site report needs from the details of a photo. */
export const photoInfo = (name: string, exif?: Exif): PhotoInfo => ({
  name,
  taken: exif?.values.Taken?.slice(0, 19) ?? "",
  ...(exif?.location && {
    position: exif.location,
    height: numberOf(exif, "Height above sea level"),
    direction: numberOf(exif, "Direction the camera faced"),
    accuracy: numberOf(exif, "Accuracy"),
  }),
});

export type SortBy = "time" | "name";

/** Puts photos in order. Those without a time come last, by name. */
export const sortPhotos = <T extends PhotoInfo>(
  photos: readonly T[],
  by: SortBy,
): T[] =>
  [...photos].sort((a, b) => {
    if (by === "time" && a.taken !== b.taken)
      return !a.taken ? 1 : !b.taken ? -1 : a.taken < b.taken ? -1 : 1;
    return a.name.localeCompare(b.name, "en", { numeric: true });
  });

const POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

/** Writes a direction with its compass point, such as 90° E. */
export const writeDirection = (degrees?: number): string =>
  degrees === undefined
    ? ""
    : `${Math.round(degrees) % 360}° ${POINTS[Math.round(degrees / 45) % 8]}`;

/** Lists all photos for a sheet, also those without a position, so that none goes missing. */
export const photoRows = (photos: readonly PhotoInfo[]): string[][] => [
  [
    "No.",
    "Photo",
    "Taken",
    "Latitude",
    "Longitude",
    "Height (m)",
    "Camera facing",
    "Accuracy (m)",
  ],
  ...photos.map((photo, index) => [
    String(index + 1),
    photo.name,
    photo.taken,
    photo.position?.latitude.toFixed(6) ?? "",
    photo.position?.longitude.toFixed(6) ?? "",
    photo.height?.toFixed(0) ?? "",
    writeDirection(photo.direction),
    photo.accuracy?.toFixed(0) ?? "",
  ]),
];

/** Turns photos with a position into points, numbered as in the sheet. */
export const photoPlaces = (photos: readonly PhotoInfo[]): Place[] =>
  photos.flatMap(({ name, taken, position, height, direction }, index) =>
    position
      ? [
          {
            name: `${index + 1}`,
            description: [name, taken, writeDirection(direction)]
              .filter(Boolean)
              .join(", "),
            kind: "point" as const,
            parts: [[{ ...position, ...(height !== undefined && { height }) }]],
            data: {
              Photo: name,
              ...(taken && { Taken: taken }),
              ...(direction !== undefined && {
                "Camera facing": writeDirection(direction),
              }),
            },
          },
        ]
      : [],
  );
