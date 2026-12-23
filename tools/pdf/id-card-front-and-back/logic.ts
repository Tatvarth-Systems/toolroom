import { PDFDocument } from "@cantoo/pdf-lib";

import { saveDocument, type OutputFile } from "../_kit/document";
import { write } from "../_kit/page-form";
import type { Size } from "../_kit/paper";
import { registerJpeg } from "../_kit/picture-pages";
import type { Box } from "../_kit/placement";
import { name } from "../_kit/structure";

export type CardSheetInput = {
  paper: Size;
  /** The cut-out sides as JPEG files. */
  pictures: readonly Uint8Array[];
  /** Where cards go; sides take turns. */
  boxes: readonly Box[];
  /** Draws a thin line around each card. */
  outline: boolean;
  name: string;
};

/** Writes a sheet with pictures of cards at their exact size. */
export const buildCardSheet = async ({
  paper,
  pictures,
  boxes,
  outline,
  name: fileName,
}: CardSheetInput): Promise<OutputFile[]> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  const { context, catalog } = document;
  const refs = pictures.map((jpeg) => registerJpeg(context, jpeg));
  const page = document.addPage([paper.width, paper.height]);
  const code = boxes.map(
    ({ x, y, width, height }, index) =>
      `q ${write(width, 0, 0, height, x, y)} cm /P${index % refs.length} Do Q`,
  );
  if (outline)
    code.push(
      `q 0.6 G 0.5 w ${boxes.map(({ x, y, width, height }) => `${write(x, y, width, height)} re`).join(" ")} S Q`,
    );
  page.node.set(
    name("Resources"),
    context.obj({
      XObject: Object.fromEntries(refs.map((ref, index) => [`P${index}`, ref])),
    }),
  );
  page.node.set(
    name("Contents"),
    context.register(context.flateStream(code.join("\n"))),
  );
  catalog.set(name("ViewerPreferences"), context.obj({ PrintScaling: "None" }));
  return [{ name: fileName, data: await saveDocument(document) }];
};
