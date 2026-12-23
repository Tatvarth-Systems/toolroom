import type { PDFContext, PDFRef } from "@cantoo/pdf-lib";

import { readAppearances } from "./appearances";
import { readPageCode } from "./page-code";
import { name, type PageNode, type Structure } from "./structure";

/** Writes numbers the way PDF wants them, without exponents and needless digits. */
export const write = (...numbers: readonly number[]): string =>
  numbers.map((number) => String(Number(number.toFixed(4)))).join(" ");

/** Packs drawing code with what it needs, so that other pages can show it. */
const registerForm = (
  context: PDFContext,
  code: string | Uint8Array,
  box: readonly number[],
  extra: Record<string, unknown>,
): PDFRef => {
  const stream = context.flateStream(code, {
    Type: "XObject",
    Subtype: "Form",
    BBox: [...box],
  });
  for (const [key, value] of Object.entries(extra))
    if (value) stream.dict.set(name(key), context.obj(value as never));
  return context.register(stream);
};

/** Turns what a page draws into a form that can be shown anywhere at any size, still sharp and with its text. */
export const pageToForm = (
  context: PDFContext,
  node: PageNode,
  { withComments }: { withComments?: boolean } = {},
): PDFRef => {
  const { page, annotations } = node;
  const { x, y, width, height } = page.getCropBox();
  const box = [x, y, x + width, y + height];
  const form = registerForm(context, readPageCode(node), box, {
    Resources: page.node.get(name("Resources")) ?? {},
    Group: page.node.get(name("Group")),
  });
  const pictures = withComments ? readAppearances(context, annotations) : [];
  if (!pictures.length) return form;
  const code = pictures.map(
    ({ matrix }, index) => `q ${write(...matrix)} cm /A${index} Do Q`,
  );
  return registerForm(context, ["/P Do", ...code].join("\n"), box, {
    Resources: {
      XObject: {
        P: form,
        ...Object.fromEntries(
          pictures.map(({ ref }, index) => [`A${index}`, ref]),
        ),
      },
    },
  });
};

/** Draws the values of form fields whose program left that to the reader. */
export const settleFields = ({ document, fields }: Structure): void => {
  if (!fields.length) return;
  try {
    document.getForm().updateFieldAppearances();
  } catch {
    // Letters that the font of the form lacks. Fields that have a picture keep it.
  }
};
