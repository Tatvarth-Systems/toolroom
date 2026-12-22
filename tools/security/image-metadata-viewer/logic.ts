import type { Field } from "../_kit/exif";
import type { FindingKind } from "../_kit/image-report";

/** Findings that can lead back to a person or a place. */
const PRIVATE: ReadonlySet<FindingKind> = new Set([
  "location",
  "people",
  "time",
  "device",
  "text",
  "preview",
  "extra",
]);

/** Returns whether a finding matters for privacy, rather than only for curiosity. */
export const isPrivate = (kind: FindingKind): boolean => PRIVATE.has(kind);

/** Writes the address of a map with a mark at a position. */
export const mapLink = ({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}): string => {
  const [lat, lon] = [latitude, longitude].map((part) => part.toFixed(6));
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
};

/** Sorts fields into their groups, numbering labels that occur more than once. */
export const groupFields = (
  fields: readonly Field[],
): { name: string; items: { label: string; value: string }[] }[] => {
  const groups = new Map<string, Map<string, string>>();
  for (const { group, label, value } of fields) {
    const items = groups.get(group) ?? new Map<string, string>();
    let name = label;
    for (let count = 2; items.has(name); count++) name = `${label} (${count})`;
    items.set(name, value);
    groups.set(group, items);
  }
  return Array.from(groups, ([name, items]) => ({
    name,
    items: Array.from(items, ([label, value]) => ({ label, value })),
  }));
};
