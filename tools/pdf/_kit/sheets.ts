import { PDFPageLeaf, type PDFRef } from "@cantoo/pdf-lib";

import { quarterTurn, readTurn, setPages } from "./assemble";
import type { Matrix } from "./content-code";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "./document";
import { pageToForm, settleFields, write } from "./page-form";
import { boxFromView, WHOLE, type Box } from "./placement";
import type { Sheet } from "./sheet-plan";
import { name, readStructure } from "./structure";

/** How a printer should turn the paper for the back. */
export type Duplex = "DuplexFlipShortEdge" | "DuplexFlipLongEdge";

export type SheetsInput = {
  source: Source;
  files: readonly { name: string; sheets: readonly Sheet[] }[];
  duplex?: Duplex;
};

/** Parts of a file that speak of its old pages, or run when it opens. */
const OLD_PAGES = [
  "AcroForm",
  "Outlines",
  "StructTreeRoot",
  "MarkInfo",
  "PageLabels",
  "PageMode",
  "Names",
  "Dests",
  "OpenAction",
  "AA",
  "Threads",
  "Perms",
  "DSS",
];

/** Works out the matrix that moves one box onto another, with a clockwise turn on the way. */
export const moveBox = (from: Box, to: Box, turn: number): Matrix => {
  const [w, h] = [to.width, to.height];
  const [a, b, c, d, startX, startY] = {
    0: [w, 0, 0, h, 0, 0],
    90: [0, -h, w, 0, 0, h],
    180: [-w, 0, 0, -h, w, h],
    270: [0, h, -w, 0, w, 0],
  }[quarterTurn(turn)]!;
  const [scaleX, scaleY] = [1 / from.width, 1 / from.height];
  const matrix = [a * scaleX, b * scaleX, c * scaleY, d * scaleY];
  return [
    matrix[0],
    matrix[1],
    matrix[2],
    matrix[3],
    to.x + startX - matrix[0] * from.x - matrix[2] * from.y,
    to.y + startY - matrix[1] * from.x - matrix[3] * from.y,
  ];
};

/** Puts pages of a file on new sheets of paper. Pages stay sharp and their text can be selected, but links, bookmarks and fillable fields end. */
export const buildSheets = async (
  { source, files, duplex }: SheetsInput,
  report?: Report,
): Promise<OutputFile[]> => {
  const made: OutputFile[] = [];
  const total = files.reduce((sum, { sheets }) => sum + sheets.length, 0);
  let done = 0;
  for (const { name: fileName, sheets } of files) {
    const document = await openDocument(source);
    const structure = readStructure(document);
    const { context, catalog } = document;
    settleFields(structure);
    const forms = new Map<number, PDFRef>();
    /** Gives the form of a page, made once however often the page is shown. */
    const formOf = (page: number): PDFRef => {
      const known = forms.get(page);
      if (known) return known;
      const form = pageToForm(context, structure.pages[page], {
        withComments: true,
      });
      forms.set(page, form);
      return form;
    };

    const refs = sheets.map(({ width, height, items, frames = [] }) => {
      report?.(done++, total);
      const code = items.map(({ page, view = WHOLE, turn = 0, box }) => {
        const node = structure.pages[page];
        const own = readTurn(node);
        const part = boxFromView(node.page.getCropBox(), own, view);
        const matrix = moveBox(part, box, own + turn);
        return `q ${write(box.x, box.y, box.width, box.height)} re W n ${write(...matrix)} cm /P${page} Do Q`;
      });
      if (frames.length)
        code.push(
          `q 0.6 G 0.5 w ${frames.map(({ x, y, width: w, height: h }) => `${write(x, y, w, h)} re`).join(" ")} S Q`,
        );
      const ref = context.nextRef();
      const leaf = PDFPageLeaf.withContextAndParent(context, ref);
      leaf.set(name("MediaBox"), context.obj([0, 0, width, height]));
      leaf.set(
        name("Resources"),
        context.obj({
          XObject: Object.fromEntries(
            items.map(({ page }) => [`P${page}`, formOf(page)]),
          ),
        }),
      );
      leaf.set(
        name("Contents"),
        context.register(context.flateStream(code.join("\n"))),
      );
      context.assign(ref, leaf);
      return ref;
    });
    setPages(document, refs);
    for (const key of OLD_PAGES) catalog.delete(name(key));
    // Printing at another size would undo the work.
    catalog.set(
      name("ViewerPreferences"),
      context.obj({
        PrintScaling: "None",
        ...(duplex && { Duplex: duplex }),
      }),
    );
    made.push({ name: fileName, data: await saveDocument(document) });
  }
  return made;
};
