import {
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import type { Supplies } from "../_marks/draw-marks";
import type { Mark } from "../_marks/marks";
import { openForMarks, putStamps } from "../_marks/stamp";

export type BatesInput = {
  files: readonly {
    source: Source;
    /** What goes on each page. */
    marks: readonly (readonly Mark[])[];
    name: string;
  }[];
  /** A list of the files as CSV, saved with them. */
  index?: string;
};

/** Writes running numbers onto the pages of several files, one file after the other. */
export const numberFiles = async (
  { files, index }: BatesInput,
  report?: Report,
  supplies?: Supplies,
): Promise<OutputFile[]> => {
  const total = files.reduce((sum, { marks }) => sum + marks.length, 0);
  const made: OutputFile[] = [];
  let before = 0;
  for (const { source, marks, name } of files) {
    const structure = await openForMarks(source);
    await putStamps(
      structure,
      {
        stamps: marks.map((list, page) => ({
          page,
          marks: list,
          role: "Footer",
        })),
      },
      (done) => report?.(before + done, total),
      supplies,
    );
    made.push({ name, data: await saveDocument(structure.document) });
    before += marks.length;
  }
  if (index)
    made.push({
      name: "bates-index.csv",
      // The mark at the start tells Excel that names may hold any letter.
      data: new TextEncoder().encode(`\ufeff${index}`),
    });
  return made;
};
