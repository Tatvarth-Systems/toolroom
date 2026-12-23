import type { PlacedFile } from "../_kit/types";

/** A picture, video or sound taken out of an Office file. */
export type Found = PlacedFile & {
  /** Where it is shown, e.g. ["Slide 2", "Slide 5"]. */
  places: string[];
  kind: "picture" | "drawing" | "media";
};

/** Windows drawings, which browsers can't show. */
const DRAWINGS = /\.(emf|wmf|emz|wmz|wdp|pict?|pcz)$/i;
const MEDIA =
  /\.(mp4|m4v|mov|wmv|avi|mpe?g|mkv|webm|mp3|m4a|wav|wma|aac|aiff?|mid)$/i;

/** Tells how something from an Office file can be treated. */
export const kindOf = (name: string): Found["kind"] =>
  MEDIA.test(name) ? "media" : DRAWINGS.test(name) ? "drawing" : "picture";

/** Shortens a list of places, e.g. "Slide 1, Slide 2 and 4 more". */
export const describePlaces = (places: readonly string[]): string =>
  places.length > 3
    ? `${places.slice(0, 2).join(", ")} and ${places.length - 2} more`
    : places.join(", ");
