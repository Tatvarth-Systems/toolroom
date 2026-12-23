import { dateFromName, isPicture } from "../_kit/photo-date";
import { baseName, uniquePaths } from "../_kit/safe-path";
import type { PlacedFile } from "../_kit/types";

export type Layout = "month" | "month-name" | "day" | "year" | "flat";

export type OrganizeOptions = {
  layout: Layout;
  /** Uses the date of the last change when nothing better is known. */
  guess: boolean;
  /** Puts date and time in front of every name. */
  stamp: boolean;
};

/** Where a date came from. */
export type Source = "taken" | "name" | "changed" | "none" | "other";

export type Organized = {
  files: PlacedFile[];
  counts: Record<Source, number>;
};

export const LAYOUTS: readonly { value: Layout; label: string }[] = [
  { value: "month", label: "2026 / 2026-03" },
  { value: "month-name", label: "2026 / 03 March" },
  { value: "day", label: "2026 / 2026-03 / 2026-03-09" },
  { value: "year", label: "2026" },
  { value: "flat", label: "2026-03" },
];

export const NO_DATE = "No date";
export const OTHER = "Other files";

/** Writes a number with two digits. */
const two = (value: number): string => String(value).padStart(2, "0");

/** Names the folder that belongs to a date. */
export const folderFor = (time: number, layout: Layout): string => {
  const date = new Date(time);
  const year = String(date.getFullYear());
  const month = `${year}-${two(date.getMonth() + 1)}`;
  const name = date.toLocaleDateString("en", { month: "long" });
  return {
    year,
    flat: month,
    month: `${year}/${month}`,
    "month-name": `${year}/${month.slice(-2)} ${name}`,
    day: `${year}/${month}/${month}-${two(date.getDate())}`,
  }[layout];
};

/** Writes date and time for the start of a name. */
const stampFor = (time: number): string => {
  const date = new Date(time);
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())} ${two(date.getHours())}.${two(date.getMinutes())}.${two(date.getSeconds())}`;
};

/** Sorts photos and videos into folders by date. `taken` holds the dates found inside the files. */
export const organizePhotos = (
  files: readonly PlacedFile[],
  taken: readonly (number | undefined)[],
  { layout, guess, stamp }: OrganizeOptions,
): Organized => {
  const counts = { taken: 0, name: 0, changed: 0, none: 0, other: 0 };
  const paths = files.map(({ path, file }, index) => {
    const name = baseName(path);
    if (!isPicture(name)) {
      counts.other += 1;
      return `${OTHER}/${path}`;
    }
    const fromName = dateFromName(name);
    const source: Source =
      taken[index] !== undefined
        ? "taken"
        : fromName !== undefined
          ? "name"
          : guess
            ? "changed"
            : "none";
    counts[source] += 1;
    if (source === "none") return `${NO_DATE}/${name}`;
    const time = taken[index] ?? fromName ?? file.lastModified;
    return `${folderFor(time, layout)}/${stamp ? `${stampFor(time)} ` : ""}${name}`;
  });
  return {
    files: uniquePaths(paths).map((path, index) => ({
      path,
      file: files[index].file,
    })),
    counts,
  };
};
