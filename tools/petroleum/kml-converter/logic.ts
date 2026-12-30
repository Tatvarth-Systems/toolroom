import type { Place } from "../_kit/places";
import type { Format } from "../_kit/save-places";

/** Says what a format can't hold of these places, so that nobody finds out later. */
export const lossNote = (places: readonly Place[], format: Format): string => {
  const hasAreas = places.some(({ kind }) => kind === "area");
  const hasData = places.some(({ data }) => Object.values(data).some(Boolean));
  if (format === "gpx")
    return [
      hasAreas && "GPX has no areas, so outlines are saved as closed tracks.",
      hasData && "Extra columns aren't part of GPX and are left out.",
    ]
      .filter(Boolean)
      .join(" ");
  if (format === "csv" || format === "xlsx")
    return places.some(({ kind }) => kind !== "point")
      ? "Lines and areas get one row for each corner, in order."
      : "One row for each point.";
  return "Names, descriptions and extra columns are kept. Colours and icons aren't.";
};
