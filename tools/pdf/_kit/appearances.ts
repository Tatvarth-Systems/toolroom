import {
  PDFDict,
  PDFRawStream,
  PDFRef,
  type PDFContext,
} from "@cantoo/pdf-lib";

import type { Matrix } from "./content-code";
import { readNumbers } from "./functions";
import { readNumber } from "./stream-data";
import {
  name,
  readArray,
  readDict,
  readName,
  type Annotation,
} from "./structure";

/** Flags of comments and fields that are not shown on the page. */
const [HIDDEN, NO_VIEW] = [2, 32];

/** Finds the picture that stands for a comment or field right now. */
const currentPicture = (dict: PDFDict): PDFRef | undefined => {
  const pictures = readDict(dict, "AP");
  const normal = pictures?.get(name("N"));
  const target = pictures?.lookup(name("N"));
  if (target instanceof PDFRawStream)
    return normal instanceof PDFRef ? normal : undefined;
  // Check boxes have a picture for each of their states.
  const state = readName(dict, "AS");
  const chosen =
    target instanceof PDFDict && state ? target.get(name(state)) : undefined;
  return chosen instanceof PDFRef ? chosen : undefined;
};

/** Lists the pictures of comments and filled-in fields on a page, each with the matrix that puts it in its place. */
export const readAppearances = (
  context: PDFContext,
  annotations: readonly Annotation[],
): { ref: PDFRef; matrix: Matrix }[] =>
  annotations.flatMap(({ dict, kind }) => {
    const flags = readNumber(dict, "F", 0);
    if (kind === "Popup" || flags & (HIDDEN | NO_VIEW)) return [];
    const ref = currentPicture(dict);
    const stream = ref && context.lookup(ref);
    const rect = readNumbers(readArray(dict, "Rect"));
    if (!ref || !(stream instanceof PDFRawStream) || rect.length !== 4)
      return [];
    const [x0, y0, x1, y1] = readNumbers(readArray(stream.dict, "BBox"));
    const own = readNumbers(readArray(stream.dict, "Matrix"));
    const [a, b, c, d, e, f] = own.length === 6 ? own : [1, 0, 0, 1, 0, 0];
    const corners = [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ].map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]);
    const [xs, ys] = [0, 1].map((axis) => corners.map((point) => point[axis]));
    const [left, bottom] = [Math.min(...xs), Math.min(...ys)];
    const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - bottom];
    if (!(width > 0 && height > 0)) return [];
    const scaleX = Math.abs(rect[2] - rect[0]) / width;
    const scaleY = Math.abs(rect[3] - rect[1]) / height;
    // Some programs leave this out, since only its place says what it is.
    stream.dict.set(name("Subtype"), name("Form"));
    return [
      {
        ref,
        matrix: [
          scaleX,
          0,
          0,
          scaleY,
          Math.min(rect[0], rect[2]) - left * scaleX,
          Math.min(rect[1], rect[3]) - bottom * scaleY,
        ],
      },
    ];
  });
