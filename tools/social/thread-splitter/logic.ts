import {
  DEFAULT_SPLIT_OPTIONS,
  splitText,
  type Part,
  type PartLabel,
} from "@/tools/text/text-splitter/logic";

import { unitsOf } from "../_kit/count";
import { textLimit } from "../_kit/platforms";

export const PLACES = ["x", "threads", "bluesky", "mastodon"] as const;
export type Place = (typeof PLACES)[number];

/** Splits a long text into posts for one platform, counted by its own rules. */
export const splitThread = (
  text: string,
  { place, label }: { place: Place; label: PartLabel },
): Part[] => {
  const { limit, count } = textLimit(place);
  return splitText(text, {
    ...DEFAULT_SPLIT_OPTIONS,
    size: limit,
    label,
    atSentences: true,
    atDashes: true,
    measure: (part) => unitsOf(part, count),
  });
};
