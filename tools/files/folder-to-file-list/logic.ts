import { baseName, folderOf, splitName } from "../_kit/safe-path";
import type { PlacedFile } from "../_kit/types";

export type ColumnId =
  "number" | "name" | "stem" | "type" | "folder" | "path" | "size" | "changed";
export type SizeUnit = "KB" | "MB" | "bytes";
export type SortBy = "path" | "name" | "type" | "largest" | "newest" | "oldest";

/** A cell: text, a number, or a moment in milliseconds. */
export type Cell =
  | { kind: "text"; text: string; link?: string }
  | { kind: "number"; value: number; text: string }
  | { kind: "date"; time: number; text: string };

export type ListOptions = {
  columns: ReadonlySet<ColumnId>;
  unit: SizeUnit;
  sort: SortBy;
  /** Leaves out the folder that all files are in. */
  hideTop: boolean;
};

export type FileList = { headers: string[]; rows: Cell[][] };

export const COLUMNS: readonly { id: ColumnId; label: string }[] = [
  { id: "number", label: "Number" },
  { id: "name", label: "Name" },
  { id: "stem", label: "Name without ending" },
  { id: "type", label: "Type" },
  { id: "folder", label: "Folder" },
  { id: "path", label: "Full path" },
  { id: "size", label: "Size" },
  { id: "changed", label: "Last changed" },
];

const UNITS: Readonly<Record<SizeUnit, number>> = {
  bytes: 1,
  KB: 1024,
  MB: 1024 ** 2,
};

const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Writes a moment as "2026-12-24 18:30", in the time zone of this device. */
export const dateText = (time: number): string =>
  new Date(time).toLocaleString("sv-SE").slice(0, 16);

/** Finds the folder that every file is in, or nothing. */
export const topFolder = (files: readonly PlacedFile[]): string => {
  const top = files[0]?.path.split("/")[0] ?? "";
  return top && files.every(({ path }) => path.startsWith(`${top}/`))
    ? top
    : "";
};

/** Sorts files the way the visitor asked for. */
export const sortFiles = (
  files: readonly PlacedFile[],
  sort: SortBy,
): PlacedFile[] => {
  /** Compares folders first, so that the files of a folder stay together. */
  const byPath = (a: PlacedFile, b: PlacedFile) =>
    names.compare(folderOf(a.path), folderOf(b.path)) ||
    names.compare(baseName(a.path), baseName(b.path));
  const compare: Record<SortBy, (a: PlacedFile, b: PlacedFile) => number> = {
    path: byPath,
    name: (a, b) => names.compare(baseName(a.path), baseName(b.path)),
    type: (a, b) =>
      names.compare(
        splitName(baseName(a.path))[1],
        splitName(baseName(b.path))[1],
      ),
    largest: (a, b) => b.file.size - a.file.size,
    newest: (a, b) => b.file.lastModified - a.file.lastModified,
    oldest: (a, b) => a.file.lastModified - b.file.lastModified,
  };
  return [...files].sort((a, b) => compare[sort](a, b) || byPath(a, b));
};

/** Makes the address that opens a file from a list which lies beside the folder. */
export const linkTo = (path: string): string =>
  path.split("/").map(encodeURIComponent).join("/");

/** Writes the chosen facts about every file as rows. */
export const listFiles = (
  files: readonly PlacedFile[],
  { columns, unit, sort, hideTop }: ListOptions,
): FileList => {
  const top = hideTop ? topFolder(files) : "";
  const shown = COLUMNS.filter(({ id }) => columns.has(id));
  /** Makes a cell of text. */
  const text = (value: string, link?: string): Cell => ({
    kind: "text",
    text: value,
    link,
  });
  const rows = sortFiles(files, sort).map(({ path, file }, index) => {
    const short = top ? path.slice(top.length + 1) : path;
    const [stem, ending] = splitName(baseName(path));
    const size = file.size / UNITS[unit];
    const rounded = unit === "MB" ? Number(size.toFixed(2)) : Math.ceil(size);
    const cells: Record<ColumnId, () => Cell> = {
      number: () => ({
        kind: "number",
        value: index + 1,
        text: String(index + 1),
      }),
      name: () => text(baseName(path), linkTo(path)),
      stem: () => text(stem),
      type: () => text(ending.slice(1).toUpperCase()),
      folder: () => text(folderOf(short)),
      path: () => text(short, linkTo(path)),
      size: () => ({ kind: "number", value: rounded, text: String(rounded) }),
      changed: () => ({
        kind: "date",
        time: file.lastModified,
        text: dateText(file.lastModified),
      }),
    };
    return shown.map(({ id }) => cells[id]());
  });
  return {
    headers: shown.map(({ id, label }) =>
      id === "size" ? `Size (${unit})` : label,
    ),
    rows,
  };
};

type Branch = { folders: Map<string, Branch>; files: string[] };

/** Draws folders and files as a tree of text, as the command "tree" does. */
export const drawTree = (
  files: readonly PlacedFile[],
  withFiles: boolean,
): string => {
  /** Makes an empty branch. */
  const branch = (): Branch => ({ folders: new Map(), files: [] });
  const root = branch();
  for (const { path } of files) {
    const parts = path.split("/");
    let place = root;
    for (const part of parts.slice(0, -1)) {
      const next = place.folders.get(part) ?? branch();
      place.folders.set(part, next);
      place = next;
    }
    place.files.push(parts.at(-1)!);
  }
  const lines: string[] = [];
  /** Draws what is in a branch, folders first. */
  const draw = ({ folders, files: inside }: Branch, indent: string) => {
    const entries = [
      ...[...folders].sort(([a], [b]) => names.compare(a, b)),
      ...(withFiles ? [...inside].sort(names.compare) : []).map(
        (name) => [name, undefined] as const,
      ),
    ];
    entries.forEach(([name, below], index) => {
      const last = index === entries.length - 1;
      lines.push(
        `${indent}${last ? "└── " : "├── "}${name}${below ? "/" : ""}`,
      );
      if (below) draw(below, `${indent}${last ? "    " : "│   "}`);
    });
  };
  // One folder around everything is the title of the tree.
  const top = topFolder(files);
  if (top) lines.push(`${top}/`);
  draw(top ? root.folders.get(top)! : root, "");
  return lines.join("\n");
};
