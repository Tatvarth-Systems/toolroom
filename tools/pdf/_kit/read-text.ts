import { OPS, Util } from "pdfjs-dist";

import {
  placeLetters,
  tidyPieces,
  type Area,
  type PageText,
  type Piece,
  type Rule,
  type TextLayer,
} from "./page-text";
import type { ViewerDocument } from "./viewer";

type Page = Awaited<ReturnType<ViewerDocument["getPage"]>>;
type Matrix = [number, number, number, number, number, number];

/** What to find out besides the text, since each of these takes longer. */
export type ReadOptions = {
  /** Fonts tell bold and italic text, and links their addresses. */
  looks?: boolean;
  /** Lines and frames, which help to find tables. */
  rules?: boolean;
  /** Where pictures lie. */
  pictures?: boolean;
  /** The exact place of every letter, to cover some of them. */
  letters?: boolean;
};

/** Moves a point the way a matrix says. */
const place = ([a, b, c, d, e, f]: Matrix, x: number, y: number) =>
  [a * x + c * y + e, b * x + d * y + f] as const;

/** Thickest line, in points, that counts as one. Anything thicker is an area. */
const THICKEST = 3;

/** Drawing commands that put one picture into a square of the size 1. */
const PICTURES: readonly number[] = [
  OPS.paintImageXObject,
  OPS.paintInlineImageXObject,
  OPS.paintImageMaskXObject,
];

/** Finds straight lines and pictures among the drawing commands of a page. */
const readDrawing = async (page: Page, view: Matrix) => {
  const { fnArray, argsArray } = await page.getOperatorList();
  const pictures: Area[] = [];
  const across: Rule[] = [];
  const down: Rule[] = [];
  /** Notes a line if it goes straight across or down and is long enough. */
  const note = (
    [x1, y1]: readonly [number, number],
    [x2, y2]: readonly [number, number],
  ) => {
    const [width, height] = [Math.abs(x2 - x1), Math.abs(y2 - y1)];
    if (height <= THICKEST && width >= 8)
      across.push({
        at: (y1 + y2) / 2,
        from: Math.min(x1, x2),
        to: Math.max(x1, x2),
      });
    else if (width <= THICKEST && height >= 5)
      down.push({
        at: (x1 + x2) / 2,
        from: Math.min(y1, y2),
        to: Math.max(y1, y2),
      });
  };
  let matrix = view;
  const saved: Matrix[] = [];
  fnArray.forEach((operation, index) => {
    const values = argsArray[index] as unknown[] | null;
    if (operation === OPS.save) saved.push(matrix);
    else if (operation === OPS.restore) matrix = saved.pop() ?? matrix;
    else if (operation === OPS.transform)
      matrix = Util.transform(matrix, values as number[]) as Matrix;
    else if (operation === OPS.paintFormXObjectBegin) {
      saved.push(matrix);
      const own = values?.[0] as number[] | null;
      if (own) matrix = Util.transform(matrix, own) as Matrix;
    } else if (operation === OPS.paintFormXObjectEnd)
      matrix = saved.pop() ?? matrix;
    else if (PICTURES.includes(operation)) {
      const corners = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ].map(([x, y]) => place(matrix, x, y));
      const [across, down] = [0, 1].map((side) =>
        corners.map((corner) => corner[side]),
      );
      pictures.push({
        left: Math.min(...across),
        right: Math.max(...across),
        top: Math.min(...down),
        bottom: Math.max(...down),
      });
    } else if (operation === OPS.constructPath && values) {
      const [how, [path], box] = values as [
        number,
        [Float32Array | undefined],
        Float32Array | undefined,
      ];
      if (how === OPS.endPath || !path || !box) return;
      const isFilled = how === OPS.fill || how === OPS.eoFill;
      if (isFilled) {
        // A line is often drawn as a very thin box.
        const [a, b] = [
          place(matrix, box[0], box[1]),
          place(matrix, box[2], box[3]),
        ];
        const thin = Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
        if (thin <= THICKEST) note(a, b);
        return;
      }
      let start: readonly [number, number] = [0, 0];
      let last = start;
      for (let at = 0; at < path.length;) {
        const step = path[at];
        // Commands of pdf.js: 0 moves, 1 draws a line, 2 and 3 draw curves, 4 closes the shape.
        if (step === 4) {
          note(last, start);
          last = start;
          at += 1;
          continue;
        }
        const size = { 0: 2, 1: 2, 2: 6, 3: 4 }[step];
        if (!size) return;
        const next = place(matrix, path[at + size - 1], path[at + size]);
        if (step === 0) start = next;
        else if (step === 1) note(last, next);
        last = next;
        at += size + 1;
      }
    }
  });
  return { across, down, pictures };
};

/** Reads how wide the letters of each font on a page are, in thousandths of their size. */
const readWidths = async (page: Page) => {
  const { fnArray, argsArray } = await page.getOperatorList();
  const fonts = new Map<string, Map<string, number>>();
  const saved: (Map<string, number> | undefined)[] = [];
  let widths: Map<string, number> | undefined;
  fnArray.forEach((operation, index) => {
    const values = argsArray[index] as unknown[] | null;
    if (operation === OPS.save) saved.push(widths);
    else if (operation === OPS.restore) widths = saved.pop() ?? widths;
    else if (operation === OPS.setFont) {
      const font = String(values?.[0]);
      widths = fonts.get(font) ?? new Map();
      fonts.set(font, widths);
    } else if (operation === OPS.showText)
      for (const glyph of (values?.[0] ?? []) as (
        { unicode?: string; width?: number } | number | null
      )[])
        if (glyph && typeof glyph === "object" && glyph.unicode)
          widths?.set(glyph.unicode.normalize("NFKC"), glyph.width ?? 0);
  });
  return fonts;
};

/** Lists the links to other sites with the area of each. */
const readLinks = async (page: Page, view: Matrix) =>
  (
    (await page.getAnnotations()) as {
      subtype?: string;
      url?: string;
      rect: number[];
    }[]
  ).flatMap(({ subtype, url, rect }) => {
    if (subtype !== "Link" || !url) return [];
    const [a, b] = [
      place(view, rect[0], rect[1]),
      place(view, rect[2], rect[3]),
    ];
    return {
      url,
      left: Math.min(a[0], b[0]),
      right: Math.max(a[0], b[0]),
      top: Math.min(a[1], b[1]),
      bottom: Math.max(a[1], b[1]),
    };
  });

/** Turns the letter o into the hollow dot that it stands for in lists of Word, where it has a font of its own. */
const mendDots = (pieces: readonly Piece[]): Piece[] =>
  pieces.map((piece, index) => {
    const next = pieces[index + 1];
    const isDot =
      piece.text === "o" &&
      piece.mono &&
      next &&
      !next.mono &&
      Math.abs(next.baseline - piece.baseline) < 2 &&
      next.left > piece.right;
    return isDot ? { ...piece, text: "◦" } : piece;
  });

/** Reads the text of a page with the place of every piece. */
export const readPageText = async (
  document: ViewerDocument,
  index: number,
  {
    looks = false,
    rules = false,
    pictures = false,
    letters: exact = false,
  }: ReadOptions = {},
): Promise<PageText> => {
  const page = await document.getPage(index + 1);
  const viewport = page.getViewport({ scale: 1 });
  const view = viewport.transform as Matrix;
  const { items, styles } = await page.getTextContent();
  // Names of fonts only reach this side once the page has been read as a whole.
  if (looks) await page.getOperatorList();
  const links = looks ? await readLinks(page, view) : [];
  const widths = exact ? await readWidths(page) : undefined;

  const fonts = new Map<
    string,
    Pick<Piece, "bold" | "italic" | "mono" | "serif" | "font">
  >();
  /** Says how a font looks. */
  const lookOf = (id: string) => {
    let look = fonts.get(id);
    if (!look) {
      const family = styles[id]?.fontFamily;
      look = { mono: family === "monospace", serif: family === "serif" };
      if (looks && page.commonObjs.has(id)) {
        const { name = "" } = page.commonObjs.get(id) as { name?: string };
        look = {
          ...look,
          bold: /bold|black|heavy|demi/i.test(name),
          italic: /italic|oblique/i.test(name),
          font: name,
        };
      }
      fonts.set(id, look);
    }
    return look;
  };

  const layers = new Map<number, Piece[]>();
  for (const item of items) {
    if (!("str" in item)) continue;
    const [a, b, c, d, e, f] = Util.transform(view, item.transform) as Matrix;
    const angle = Math.round((Math.atan2(b, a) * 180) / Math.PI);
    const turn = Math.abs(angle) < 3 ? 0 : (angle + 360) % 360;
    const pieces = layers.get(turn) ?? [];
    if (!item.str.trim()) {
      const last = pieces.at(-1);
      if (last && item.str) last.space = true;
      continue;
    }
    // Turned text is measured along its own direction, as if the page had been turned back.
    const radians = (-turn * Math.PI) / 180;
    const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
    const [x, y] = [e * cos - f * sin, e * sin + f * cos];
    const size = Math.hypot(c, d) || item.height || 1;
    const middle = { x: x + item.width / 2, y: y - size * 0.3 };
    const link =
      turn === 0 &&
      links.find(
        ({ left, right, top, bottom }) =>
          middle.x > left &&
          middle.x < right &&
          middle.y > top &&
          middle.y < bottom &&
          item.width <= (right - left) * 1.3,
      );
    pieces.push({
      text: item.str.replace(/[\u00a0\u2000-\u200a\u202f\t]/g, " "),
      left: x,
      right: x + item.width,
      baseline: y,
      size,
      rtl: item.dir === "rtl",
      ...lookOf(item.fontName),
      ...(link && { link: link.url }),
      ...(widths &&
        item.dir !== "rtl" && {
          stops: placeLetters(
            item.str,
            widths.get(item.fontName),
            (item.width / size) * 1000,
          ),
        }),
    });
    layers.set(turn, pieces);
  }
  const drawing = rules || pictures ? await readDrawing(page, view) : undefined;
  page.cleanup();
  /** Counts the letters of a layer. */
  const letters = ({ pieces }: TextLayer) =>
    pieces.reduce((sum, { text }) => sum + text.length, 0);
  return {
    width: viewport.width,
    height: viewport.height,
    layers: [...layers]
      .map(([angle, pieces]) => ({
        angle,
        pieces: mendDots(tidyPieces(pieces)),
      }))
      .filter(({ pieces }) => pieces.length)
      .sort((x, y) => letters(y) - letters(x)),
    across: (rules && drawing?.across) || [],
    down: (rules && drawing?.down) || [],
    ...(pictures && { pictures: drawing?.pictures }),
  };
};
