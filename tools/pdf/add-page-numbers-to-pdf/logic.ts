import {
  PDFDict,
  PDFHexString,
  PDFNumber,
  type PDFDocument,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { saveDocument, type OutputFile, type Report } from "../_kit/document";
import { name, readArray, readDict } from "../_kit/structure";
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

/** Lists what the page box says so far, which may be spread over several lists. */
const readLabels = (document: PDFDocument): [number, PDFObject][] => {
  const found: [number, PDFObject][] = [];
  const seen = new Set<PDFDict>();
  /** Reads one list and those below it. */
  const visit = (node: PDFDict | undefined): void => {
    if (!node || seen.has(node)) return;
    seen.add(node);
    const pairs = readArray(node, "Nums");
    for (let at = 0; pairs && at + 1 < pairs.size(); at += 2) {
      const page = pairs.lookup(at);
      if (page instanceof PDFNumber)
        found.push([page.asNumber(), pairs.get(at + 1)]);
    }
    for (const kid of readArray(node, "Kids")?.asArray() ?? []) {
      const dict = document.context.lookup(kid);
      if (dict instanceof PDFDict) visit(dict);
    }
  };
  visit(readDict(document.catalog, "PageLabels"));
  return found.sort(([a], [b]) => a - b);
};

/** Tells PDF readers which number each page has. Pages before the first number keep what they had. */
const writeLabels = (
  document: PDFDocument,
  { page, start, style }: Labels,
): void => {
  const { context, catalog } = document;
  const front = readLabels(document).filter(([at]) => at < page);
  if (page > 0 && front[0]?.[0] !== 0)
    front.unshift([0, context.obj({ P: PDFHexString.fromText("") })]);
  // The format counts from 1, so a page 0 is written as a text.
  const own =
    start > 0
      ? [page, { S: CODES[style], St: start }]
      : [
          page,
          { P: PDFHexString.fromText("0") },
          page + 1,
          { S: CODES[style], St: 1 },
        ];
  catalog.set(
    name("PageLabels"),
    context.obj({ Nums: [...front.flat(), ...own] }),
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
  if (labels) writeLabels(structure.document, labels);
  return [{ name: fileName, data: await saveDocument(structure.document) }];
};
