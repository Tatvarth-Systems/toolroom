import { PDFArray, PDFDict } from "@cantoo/pdf-lib";

import { assemble } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Source,
} from "../_kit/document";
import { readNumbers } from "../_kit/functions";
import { boxFromView, type Box } from "../_kit/placement";
import { name, readArray, readStructure } from "../_kit/structure";
import type { Cut } from "./halves";

export type HalvesInput = {
  source: Source;
  cuts: readonly Cut[];
  name: string;
};

/** Whether the middle of a link, comment or field lies in a box. */
const isInside = (dict: PDFDict, { x, y, width, height }: Box): boolean => {
  const [x0, y0, x1, y1] = readNumbers(readArray(dict, "Rect"));
  const [middleX, middleY] = [(x0 + x1) / 2, (y0 + y1) / 2];
  return (
    middleX >= x && middleX < x + width && middleY >= y && middleY < y + height
  );
};

/** Cuts pages in two by showing one half on each new page. Nothing is drawn again, so nothing gets blurred. */
export const cutPages = async ({
  source,
  cuts,
  name: fileName,
}: HalvesInput): Promise<OutputFile[]> => {
  const structure = readStructure(await openDocument(source));
  const document = await assemble(
    [structure],
    cuts.map(({ page }) => ({ source: 0, page })),
  );
  document.getPages().forEach((page, index) => {
    const { view } = cuts[index];
    if (!view) return;
    const box = boxFromView(page.getCropBox(), page.getRotation().angle, view);
    page.setMediaBox(box.x, box.y, box.width, box.height);
    page.setCropBox(box.x, box.y, box.width, box.height);
    for (const key of ["BleedBox", "TrimBox", "ArtBox"])
      page.node.delete(name(key));
    const annotations = readArray(page.node, "Annots");
    if (!annotations) return;
    const kept = PDFArray.withContext(document.context);
    for (const entry of annotations.asArray()) {
      const dict = document.context.lookup(entry);
      if (dict instanceof PDFDict && isInside(dict, box)) kept.push(entry);
    }
    page.node.set(name("Annots"), kept);
  });
  return [{ name: fileName, data: await saveDocument(document) }];
};
