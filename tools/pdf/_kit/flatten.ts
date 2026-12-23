import { PDFArray } from "@cantoo/pdf-lib";

import { readAppearances } from "./appearances";
import { paintForms } from "./paint";
import { name, type Annotation, type Structure } from "./structure";

/** Draws some of the comments and fields of a file onto its pages, where they can't be changed any more, and takes them out. */
export const flatten = (
  { document, pages }: Structure,
  isWanted: (annotation: Annotation) => boolean,
): void => {
  const { context } = document;
  for (const node of pages) {
    const chosen = node.annotations.filter(isWanted);
    if (!chosen.length) continue;
    paintForms(node, readAppearances(context, chosen));
    node.annotations = node.annotations.filter(
      (annotation) => !chosen.includes(annotation),
    );
    const list = PDFArray.withContext(context);
    node.annotations.forEach(({ entry }) => list.push(entry));
    if (list.size()) node.page.node.set(name("Annots"), list);
    else node.page.node.delete(name("Annots"));
  }
};

/** Turns all form fields into plain text and pictures on their pages. */
export const flattenFields = (structure: Structure): void => {
  flatten(structure, ({ kind }) => kind === "Widget");
  structure.document.catalog.delete(name("AcroForm"));
};
