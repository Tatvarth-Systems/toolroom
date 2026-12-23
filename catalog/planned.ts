import type { CategorySlug, GroupSlug } from "./categories";
import type { PlannedTool } from "./types";

/** Turns a tool name into the slug it will most likely ship under, e.g. "CSV to JSON" → "csv-to-json". */
export const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Lists planned tool names for one group of a category; the group is type-checked against the category. */
const plan = <C extends CategorySlug>(
  category: C,
  group: GroupSlug<C>,
  names: readonly string[],
): PlannedTool[] =>
  names.map((name) => ({ slug: slugify(name), name, category, group }));

/**
 * Tools on the roadmap, shown as "Coming soon" in their category and group.
 * They have no page of their own. When a live tool ships with the same slug,
 * the catalog drops the planned entry automatically, so this list can be
 * pruned at leisure.
 */
export const plannedTools: readonly PlannedTool[] = [
  ...plan("files", "archives", [
    "Archive Extractor",
    "RAR Extractor",
    "7z Extractor",
    "RAR to ZIP",
    "Archive Converter",
    "Repair ZIP",
  ]),
  ...plan("files", "organize", [
    "Batch Rename Files",
    "Duplicate File Finder",
    "Folder Size Analyzer",
    "Folder to File List",
    "File Name Checker",
    "Compare Folders",
    "Photo Organizer",
    "Bulk Folder Creator",
  ]),
  ...plan("files", "split-and-compare", [
    "File Splitter",
    "File Joiner",
    "Compare Files",
    "Dummy File Generator",
  ]),
  ...plan("files", "office", [
    "Compress PowerPoint",
    "Compress Word Document",
    "Extract Images from Office Files",
    "Office Metadata Remover",
    "Unprotect Excel Sheet",
  ]),
  ...plan("files", "open-and-inspect", [
    "EML Viewer",
    "MSG Viewer",
    "Winmail.dat Opener",
    "MBOX Viewer",
    "File Metadata Viewer",
    "Hex Viewer",
  ]),

  ...plan("social", "writing", ["Social Post Character Counter"]),
  ...plan("social", "links", ["UTM Builder"]),
  ...plan("social", "previews", ["Social Image Size Guide"]),

  ...plan("media", "audio", ["Audio Trimmer", "Audio Converter"]),
  ...plan("media", "video", ["Video to GIF", "Video Frame Extractor"]),
];
