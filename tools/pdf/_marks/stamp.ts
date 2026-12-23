import { rearrange } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { readStructure, type Structure } from "../_kit/structure";
import { createMarker, type Role, type Supplies } from "./draw-marks";
import type { Mark, MarkPictures } from "./marks";

/** Marks for one page. Pages with the same marks should share one list, which is then stored once. */
export type Stamp = {
  page: number;
  marks: readonly Mark[];
  /** Puts them below what the page shows. */
  under?: boolean;
  role?: Role;
};

export type StampInput = {
  source: Source;
  stamps: readonly Stamp[];
  pictures?: MarkPictures;
  name: string;
};

/** Opens a file to put marks on it. Its links, bookmarks and form fields stay; signatures end. */
export const openForMarks = async (source: Source): Promise<Structure> => {
  const structure = readStructure(await openDocument(source));
  rearrange(
    structure,
    structure.pages.map((_, page) => ({ page })),
  );
  return structure;
};

/** Puts marks on pages of an opened file. */
export const putStamps = async (
  { document, pages }: Structure,
  { stamps, pictures }: Pick<StampInput, "stamps" | "pictures">,
  report?: Report,
  supplies?: Supplies,
): Promise<void> => {
  const marker = createMarker(document, pictures, supplies);
  for (const [index, { page, marks, ...how }] of stamps.entries()) {
    report?.(index, stamps.length);
    await marker.put(pages[page], marks, how);
  }
};

/** Puts text, pictures, shapes and drawings on the pages of a file. */
export const stampPdf = async (
  { source, stamps, pictures, name }: StampInput,
  report?: Report,
  supplies?: Supplies,
): Promise<OutputFile[]> => {
  const structure = await openForMarks(source);
  await putStamps(structure, { stamps, pictures }, report, supplies);
  return [{ name, data: await saveDocument(structure.document) }];
};
