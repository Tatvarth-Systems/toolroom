import {
  PDFArray,
  PDFDict,
  PDFRawStream,
  PDFRef,
  type PDFContext,
} from "@cantoo/pdf-lib";

import {
  multiply,
  readCode,
  type Matrix,
  type Operation,
} from "./content-code";
import { readNumbers } from "./functions";
import { readStream } from "./stream-data";
import {
  name,
  readArray,
  readDict,
  readName,
  type PageNode,
} from "./structure";

/** Joins several stretches of code, with a line break between them as PDF asks for. */
const joinCode = (parts: readonly Uint8Array[]): Uint8Array => {
  const result = new Uint8Array(
    parts.reduce((sum, part) => sum + part.length + 1, 0),
  );
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    result[at + part.length] = 10;
    at += part.length + 1;
  }
  return result;
};

/** Reads the drawing code of a page, which may be spread over several streams. */
export const readPageCode = ({ page }: PageNode): Uint8Array => {
  const { context } = page.doc;
  const contents = page.node.lookup(name("Contents"));
  const streams =
    contents instanceof PDFArray
      ? contents.asArray().map((entry) => context.lookup(entry))
      : [contents];
  return joinCode(
    streams.flatMap((stream) =>
      stream instanceof PDFRawStream ? [readStream(stream).bytes] : [],
    ),
  );
};

/** Where a picture is shown: its largest size in points and the pages it is on. */
export type PictureUse = { width: number; height: number; pages: Set<number> };

/** Forms can hold forms; deeper than this is a mistake or a trap. */
const DEEPEST = 12;

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

/** Follows the code of every page to find out how large each picture is shown. */
export const findPictureUses = (
  context: PDFContext,
  pages: readonly PageNode[],
): Map<PDFRef, PictureUse> => {
  const uses = new Map<PDFRef, PictureUse>();
  const codes = new Map<PDFRawStream, Operation[]>();

  /** Notes one more place where a picture is shown. */
  const note = (ref: PDFRef, width: number, height: number, page: number) => {
    const use = uses.get(ref) ?? { width: 0, height: 0, pages: new Set() };
    use.width = Math.max(use.width, width);
    use.height = Math.max(use.height, height);
    use.pages.add(page);
    uses.set(ref, use);
  };

  /** Keeps only what moves things or shows them. */
  const relevant = (bytes: Uint8Array): Operation[] => {
    const found: Operation[] = [];
    readCode(bytes, (operation) => {
      if (["q", "Q", "cm", "Do"].includes(operation.operator))
        found.push(operation);
    });
    return found;
  };

  /** Follows one stretch of code. */
  const follow = (
    operations: readonly Operation[],
    resources: PDFDict | undefined,
    start: Matrix,
    page: number,
    depth: number,
  ): void => {
    let matrix = start;
    const saved: Matrix[] = [];
    const objects = readDict(resources, "XObject");
    for (const { operator, operands } of operations) {
      if (operator === "q") saved.push(matrix);
      else if (operator === "Q") matrix = saved.pop() ?? matrix;
      else if (operator === "cm") {
        const values = operands.map(({ number = 0 }) => number);
        if (values.length === 6) matrix = multiply(values as Matrix, matrix);
      } else {
        const ref = objects?.get(name(operands[0]?.name ?? ""));
        const stream = ref && context.lookup(ref);
        if (!(ref instanceof PDFRef) || !(stream instanceof PDFRawStream))
          continue;
        const kind = readName(stream.dict, "Subtype");
        if (kind === "Image") {
          const [a, b, c, d] = matrix;
          const [width, height] = [Math.hypot(a, b), Math.hypot(c, d)];
          note(ref, width, height, page);
          const mask = stream.dict.get(name("SMask"));
          if (mask instanceof PDFRef) note(mask, width, height, page);
        } else if (kind === "Form" && depth < DEEPEST) {
          if (!codes.has(stream))
            codes.set(stream, relevant(readStream(stream).bytes));
          const own = readNumbers(readArray(stream.dict, "Matrix"));
          follow(
            codes.get(stream)!,
            readDict(stream.dict, "Resources") ?? resources,
            multiply(own.length === 6 ? (own as Matrix) : IDENTITY, matrix),
            page,
            depth + 1,
          );
        }
      }
    }
  };

  pages.forEach((node, index) => {
    try {
      const resources = readDict(node.page.node, "Resources");
      follow(relevant(readPageCode(node)), resources, IDENTITY, index, 0);
    } catch {
      // A page that can't be read keeps its pictures at full size.
    }
  });
  return uses;
};
