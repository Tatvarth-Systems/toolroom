import { degrees } from "@cantoo/pdf-lib";

import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import {
  addEmptyFont,
  writeHiddenText,
  type ReadLine,
} from "../_kit/hidden-text";
import { write } from "../_kit/page-form";
import { paintForms } from "../_kit/paint";
import { registerJpeg, type PicturePage } from "../_kit/picture-pages";
import { name, readStructure } from "../_kit/structure";
import { matrixOf } from "../_marks/draw-marks";

/** What was read on one page. */
export type ReadPage = {
  page: number;
  lines: readonly ReadLine[];
  /** How far the page has to be turned clockwise to stand upright. */
  turn: number;
  /** Takes the place of what the page drew, together with its old text. */
  picture?: PicturePage;
};

/** Puts the text that was read from pictures of pages behind them, where it can be searched and copied. */
export const addReadText = async (
  {
    source,
    pages,
    name: fileName,
  }: { source: Source; pages: readonly ReadPage[]; name: string },
  report?: Report,
): Promise<OutputFile> => {
  const document = await openDocument(source);
  const { context } = document;
  const structure = readStructure(document);
  const font = addEmptyFont(context);
  pages.forEach(({ page: index, lines, turn, picture }, done) => {
    report?.(done, pages.length);
    const node = structure.pages[index];
    const { page } = node;
    const { matrix, size } = matrixOf(page);
    if (picture) {
      const { width, height } = size;
      page.node.set(
        name("Resources"),
        context.obj({ XObject: { P: registerJpeg(context, picture.jpeg) } }),
      );
      page.node.set(
        name("Contents"),
        context.register(
          context.flateStream(
            `q ${write(...matrix)} cm ${write(width, 0, 0, height, 0, 0)} cm /P Do Q`,
          ),
        ),
      );
    }
    if (lines.length) {
      const form = context.register(
        context.flateStream(writeHiddenText(lines, size, "F"), {
          Type: "XObject",
          Subtype: "Form",
          BBox: [0, 0, size.width, size.height],
          Resources: { Font: { F: font } },
        }),
      );
      paintForms(node, [{ ref: form, matrix }]);
    }
    if (turn)
      page.setRotation(degrees((page.getRotation().angle + turn) % 360));
  });
  return { name: fileName, data: await saveDocument(document) };
};
