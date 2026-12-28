import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merges conditional class names and resolves conflicting Tailwind utilities in favor of the last one. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

/** Returns "1 tool" or "3 tools": the count with the noun in the right number. */
export const pluralize = (
  count: number,
  singular: string,
  plural = `${singular}s`,
): string => `${count} ${count === 1 ? singular : plural}`;

/** Describes a section's live and planned tools, e.g. "2 tools · 5 coming soon" or "5 tools coming soon". */
export const describeToolCounts = (live: number, planned: number): string => {
  if (live === 0) return `${pluralize(planned, "tool")} coming soon`;
  if (planned === 0) return pluralize(live, "tool");
  return `${pluralize(live, "tool")} · ${planned} coming soon`;
};

/** Joins names into a short readable list, e.g. "A, B and C" or "A, B, C and more" past the limit. */
export const listPreview = (names: readonly string[], max = 3): string => {
  if (names.length > max) return `${names.slice(0, max).join(", ")} and more`;
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
};

/** Writes a name the way it appears inside a sentence: small letters, but abbreviations such as HR stay. */
export const inSentence = (name: string): string =>
  name.replace(/\S+/g, (word) =>
    /^[A-Z]{2,}$/.test(word) ? word : word.toLowerCase(),
  );
