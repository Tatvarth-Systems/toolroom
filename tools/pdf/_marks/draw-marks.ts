import fontkit from "@cantoo/fontkit";
import type { PDFDocument, PDFFont, PDFPage, PDFRef } from "@cantoo/pdf-lib";

import type { Matrix } from "../_kit/content-code";
import { write } from "../_kit/page-form";
import { paintForms } from "../_kit/paint";
import type { Size } from "../_kit/paper";
import { name, type PageNode } from "../_kit/structure";
import { faceKey, loadFace, type FaceKey } from "./fonts";
import { isWritable, tidyLine } from "./letters";
import {
  arrowOf,
  LEADING,
  placeStrokes,
  smooth,
  type Align,
  type Look,
  type Mark,
  type MarkPictures,
  type Point,
  type TextMark,
  type Turn,
} from "./marks";
import { drawTextPicture, type TextDrawer } from "./text-picture";

/** Where fonts and pictures of text come from. Tests bring their own. */
export type Supplies = {
  loadFont?: (key: FaceKey) => Promise<ArrayBuffer | Uint8Array>;
  drawText?: TextDrawer;
};

/** Which part of the document a mark is, told to screen readers so that they can skip it. */
export type Role = "Header" | "Footer" | "Watermark";

/** Draws ovals out of four curves, which this number makes round. */
const ROUND = 0.5523;

/** How far a text is moved to the left of its place, as a share of its width. */
const SHIFT: Readonly<Record<Align, number>> = {
  start: 0,
  middle: 0.5,
  end: 1,
};

/** Writes a HEX color as three numbers from 0 to 1. */
const toRgb = (hex: string): string =>
  write(
    ...[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255 || 0),
  );

/** Finds the part of a page that is shown: its crop, as far as that lies on the paper. */
const shownBox = (page: PDFPage) => {
  const [crop, media] = [page.getCropBox(), page.getMediaBox()];
  const [x, y] = [Math.max(crop.x, media.x), Math.max(crop.y, media.y)];
  const width = Math.min(crop.x + crop.width, media.x + media.width) - x;
  const height = Math.min(crop.y + crop.height, media.y + media.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : media;
};

/** Matrix from the page as people see it, with its origin at the lower left, to the page as it is stored. */
export const matrixOf = (page: PDFPage): { matrix: Matrix; size: Size } => {
  const { x, y, width, height } = shownBox(page);
  const turn = ((page.getRotation().angle % 360) + 360) % 360;
  const matrix: Matrix =
    turn === 90
      ? [0, 1, -1, 0, x + width, y]
      : turn === 180
        ? [-1, 0, 0, -1, x + width, y + height]
        : turn === 270
          ? [0, -1, 1, 0, x, y + height]
          : [1, 0, 0, 1, x, y];
  const unit = page.node.lookup(name("UserUnit"));
  const scale = 1 / (Number(unit?.toString()) || 1);
  return {
    matrix: [
      ...matrix.slice(0, 4).map((value) => value * scale),
      ...matrix.slice(4),
    ] as Matrix,
    size:
      turn % 180
        ? { width: height / scale, height: width / scale }
        : { width: width / scale, height: height / scale },
  };
};

/** Draws marks into a document. Fonts, pictures and repeated marks are stored only once. */
export const createMarker = (
  document: PDFDocument,
  pictures: MarkPictures = {},
  { loadFont = loadFace, drawText = drawTextPicture }: Supplies = {},
) => {
  const { context } = document;
  document.registerFontkit(fontkit);
  const fonts = new Map<FaceKey, Promise<PDFFont>>();
  const images = new Map<string, Promise<PDFRef>>();
  const forms = new Map<readonly Mark[], Map<string, PDFRef>>();

  /** Gives the font of a look, embedded with only the letters that get used. */
  const fontOf = (look: Look): Promise<PDFFont> => {
    const key = faceKey(look);
    const made =
      fonts.get(key) ??
      loadFont(key).then((bytes) =>
        document.embedFont(bytes, { subset: true }),
      );
    fonts.set(key, made);
    return made;
  };

  /** Stores one of the visitor's pictures. */
  const imageOf = (id: string): Promise<PDFRef> => {
    const made =
      images.get(id) ??
      (async () => {
        const { type, bytes } = pictures[id];
        const image = await (type === "png"
          ? document.embedPng(bytes)
          : document.embedJpg(bytes));
        await image.embed();
        return image.ref;
      })();
    images.set(id, made);
    return made;
  };

  /** Whether a font holds every letter of a tidy line. */
  const canWrite = (font: PDFFont, text: string): boolean => {
    if (!isWritable(text)) return false;
    const held = new Set(font.getCharacterSet());
    return [...text].every((letter) => held.has(letter.codePointAt(0)!));
  };

  /** Turns marks into a form that pages can show. */
  const makeForm = async (
    marks: readonly Mark[],
    { width: pageWidth, height: pageHeight }: Size,
  ): Promise<PDFRef> => {
    const resources = {
      Font: {} as Record<string, PDFRef>,
      XObject: {} as Record<string, PDFRef>,
      ExtGState: {} as Record<string, object>,
    };
    const code: string[] = [];

    /** Names something the code uses, reusing the name it already has. */
    const nameFor = (kind: "Font" | "XObject", ref: PDFRef): string => {
      const list = resources[kind];
      const known = Object.keys(list).find((key) => list[key] === ref);
      const key = known ?? `${kind[0]}${Object.keys(list).length}`;
      list[key] = ref;
      return key;
    };

    /** Writes a point, measured from the bottom as PDF does. */
    const at = ([x, y]: Point): string => write(x, pageHeight - y);

    /** Turns what follows around a point. */
    const turnBy = ({ angle, x, y }: Turn) => {
      const radians = (-angle * Math.PI) / 180;
      const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
      const up = pageHeight - y;
      code.push(
        `${write(cos, sin, -sin, cos, x - x * cos + up * sin, up - x * sin - up * cos)} cm`,
      );
    };

    /** Writes one line of text, or draws it when the fonts lack a letter. */
    const putLine = async (line: string, mark: TextMark, y: number) => {
      const text = tidyLine(line);
      if (!text.trim()) return;
      const share = SHIFT[mark.align ?? "start"];
      const font = await fontOf(mark);
      if (canWrite(font, text)) {
        const x = mark.x - font.widthOfTextAtSize(text, mark.size) * share;
        code.push(
          `BT /${nameFor("Font", font.ref)} ${write(mark.size)} Tf ${toRgb(mark.color)} rg ${at([x, y])} Td ${font.encodeText(text)} Tj ET`,
        );
        return;
      }
      const drawn = await drawText(text, mark);
      const mask = context.register(
        context.flateStream(drawn.ink, {
          Type: "XObject",
          Subtype: "Image",
          Width: drawn.columns,
          Height: drawn.rows,
          ColorSpace: "DeviceGray",
          BitsPerComponent: 8,
        }),
      );
      // A single dot of the right color, seen through the letters.
      const [red, green, blue] = [1, 3, 5].map((start) =>
        parseInt(mark.color.slice(start, start + 2), 16),
      );
      const image = context.register(
        context.flateStream(new Uint8Array([red, green, blue]), {
          Type: "XObject",
          Subtype: "Image",
          Width: 1,
          Height: 1,
          ColorSpace: "DeviceRGB",
          BitsPerComponent: 8,
          SMask: mask,
        }),
      );
      const x = mark.x - drawn.advance * share + drawn.left;
      const bottom = pageHeight - y + drawn.top - drawn.height;
      code.push(
        `q ${write(drawn.width, 0, 0, drawn.height, x, bottom)} cm /${nameFor("XObject", image)} Do Q`,
      );
    };

    for (const mark of marks) {
      code.push("q");
      const { opacity = 1 } = mark;
      const isMarker = mark.kind === "shape" && mark.marker;
      if (opacity < 1 || isMarker) {
        const key = `G${isMarker ? "M" : ""}${Math.round(opacity * 100)}`;
        resources.ExtGState[key] = {
          Type: "ExtGState",
          ca: opacity,
          CA: opacity,
          ...(isMarker && { BM: "Multiply" }),
        };
        code.push(`/${key} gs`);
      }
      if (mark.turn?.angle) turnBy(mark.turn);
      if (mark.kind === "text") {
        if (mark.cover) {
          const { x, y, width, height, color } = mark.cover;
          code.push(
            `${toRgb(color)} rg ${write(x, pageHeight - y - height, width, height)} re f`,
          );
        }
        for (const [row, line] of mark.lines.entries())
          await putLine(line, mark, mark.y + row * mark.size * LEADING);
      } else if (mark.kind === "picture") {
        const { x, y, width, height } = mark;
        const image = nameFor("XObject", await imageOf(mark.picture));
        code.push(
          `${write(width, 0, 0, height, x, pageHeight - y - height)} cm /${image} Do`,
        );
      } else if (mark.kind === "shape") {
        const { x, y, width, height, stroke, fill, thickness } = mark;
        const bottom = pageHeight - y - height;
        if (fill) code.push(`${toRgb(fill)} rg`);
        if (stroke) code.push(`${toRgb(stroke)} RG ${write(thickness)} w`);
        const paint = fill ? (stroke ? "B" : "f") : "S";
        if (mark.shape === "box")
          code.push(`${write(x, bottom, width, height)} re ${paint}`);
        else {
          const [rx, ry] = [width / 2, height / 2];
          const [cx, cy] = [x + rx, bottom + ry];
          const [kx, ky] = [rx * ROUND, ry * ROUND];
          code.push(
            `${write(cx + rx, cy)} m`,
            `${write(cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry)} c`,
            `${write(cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy)} c`,
            `${write(cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry)} c`,
            `${write(cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy)} c h ${paint}`,
          );
        }
      } else if (mark.kind === "line") {
        const arrow = mark.arrow ? arrowOf(mark) : undefined;
        code.push(
          `${toRgb(mark.stroke)} RG ${toRgb(mark.stroke)} rg ${write(mark.thickness)} w ${arrow ? 0 : 1} J`,
          `${at(mark.from)} m ${at(arrow?.end ?? mark.to)} l S`,
        );
        if (arrow) {
          const [tip, left, right] = arrow.head;
          code.push(`${at(tip)} m ${at(left)} l ${at(right)} l h f`);
        }
      } else {
        code.push(
          `${toRgb(mark.stroke)} RG ${write(mark.thickness)} w 1 J 1 j`,
        );
        for (const stroke of placeStrokes(mark)) {
          const { start, bends } = smooth(stroke);
          code.push(
            `${at(start)} m`,
            ...bends.map((bend) => `${bend.map(at).join(" ")} c`),
            "S",
          );
        }
      }
      code.push("Q");
    }
    return context.register(
      context.flateStream(code.join("\n"), {
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, 0, pageWidth, pageHeight],
        Resources: resources,
      }),
    );
  };

  /** Puts marks on a page, above what it shows or below it. */
  const put = async (
    node: PageNode,
    marks: readonly Mark[],
    { under = false, role }: { under?: boolean; role?: Role } = {},
  ): Promise<void> => {
    if (!marks.length) return;
    const { page } = node;
    const { matrix, size } = matrixOf(page);
    // The same list on pages of the same size is drawn once and shown many times.
    const sizeKey = `${size.width.toFixed(2)} ${size.height.toFixed(2)}`;
    const made = forms.get(marks) ?? new Map<string, PDFRef>();
    forms.set(marks, made);
    const form = made.get(sizeKey) ?? (await makeForm(marks, size));
    made.set(sizeKey, form);

    paintForms(node, [{ ref: form, matrix }], {
      under,
      wrap: (code) =>
        role
          ? `/Artifact <</Type /Pagination /Subtype /${role}>> BDC\n${code}\nEMC`
          : code,
    });
  };

  return { put, makeForm };
};

export type Marker = ReturnType<typeof createMarker>;
