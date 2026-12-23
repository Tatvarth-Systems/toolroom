import { PDFHexString, type PDFDocument } from "@cantoo/pdf-lib";

import { saveDocument, type OutputFile, type Report } from "../_kit/document";
import { name } from "../_kit/structure";
import type { Supplies } from "../_marks/draw-marks";
import { openForMarks, putStamps, type StampInput } from "../_marks/stamp";
import type { NumberStyle } from "./plan";

/** What the page box of a PDF reader should say: numbers in a style, from a page on. */
export type Labels = { page: number; start: number; style: NumberStyle };

const CODES: Readonly<Record<NumberStyle, string>> = {
  "1": "D",
  "01": "D",
  i: "r",
  I: "R",
  a: "a",
};

/** Tells PDF readers which number each page has. Pages before the first number get none. */
const writeLabels = (
  { context, catalog }: PDFDocument,
  { page, start, style }: Labels,
): void => {
  const front = page > 0 ? [0, { P: PDFHexString.fromText("") }] : [];
  catalog.set(
    name("PageLabels"),
    context.obj({ Nums: [...front, page, { S: CODES[style], St: start }] }),
  );
};

/** Writes page numbers onto pages. */
export const numberPdf = async (
  {
    source,
    stamps,
    name: fileName,
    labels,
  }: Omit<StampInput, "pictures"> & { labels?: Labels },
  report?: Report,
  supplies?: Supplies,
): Promise<OutputFile[]> => {
  const structure = await openForMarks(source);
  await putStamps(structure, { stamps }, report, supplies);
  if (labels && labels.start > 0) writeLabels(structure.document, labels);
  return [{ name: fileName, data: await saveDocument(structure.document) }];
};
