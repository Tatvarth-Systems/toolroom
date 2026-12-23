import {
  PDFDocument,
  type PDFContext,
  type PDFObject,
  type PDFRef,
} from "@cantoo/pdf-lib";

import { browserCodec, makeCanvas } from "../_kit/browser-codec";
import { multiply, type Matrix } from "../_kit/content-code";
import { saveDocument, type OutputFile, type Report } from "../_kit/document";
import { packPicture, writeJpeg } from "../_kit/pictures";
import { takeChannels, type Pixels } from "../_kit/pixels";
import { Problem } from "../_kit/problems";
import { name } from "../_kit/structure";
import { planPages, type LayoutSettings, type PagePlan } from "./plan";
import { isLossless, readPlainJpeg } from "./read-image";

export type SourcePicture = {
  file: Blob;
  name: string;
  /** Size as shown, before the turn. */
  width: number;
  height: number;
  /** Extra turn in degrees clockwise. */
  turn: number;
};

export type BindInput = {
  pictures: readonly SourcePicture[];
  layout: LayoutSettings;
  /** Draws pictures again with fewer pixels where the page can't show them all. */
  isSmall: boolean;
  /** One name for a single file, or one for each page. */
  names: readonly string[];
};

/** Reads any picture that the browser knows, upright and on white. */
export type ReadPixels = (
  file: Blob,
  width: number,
  height: number,
) => Promise<Pixels>;

/** Dots per inch and JPEG quality of the smaller version. */
const SMALL = { dpi: 150, quality: 0.75 };

/** JPEG quality for photo formats that a PDF can't hold, such as HEIC. */
const QUALITY = 0.92;

/** Turns and mirrors the unit square for each of the eight ways a camera can note its position. */
const ORIENTATIONS: Record<number, Matrix> = {
  1: [1, 0, 0, 1, 0, 0],
  2: [-1, 0, 0, 1, 1, 0],
  3: [-1, 0, 0, -1, 1, 1],
  4: [1, 0, 0, -1, 0, 1],
  5: [0, -1, -1, 0, 1, 1],
  6: [0, -1, 1, 0, 0, 1],
  7: [0, 1, 1, 0, 0, 0],
  8: [0, 1, -1, 0, 1, 0],
};

/** The same for turns in degrees. */
const TURNS: Record<number, Matrix> = {
  0: ORIENTATIONS[1],
  90: ORIENTATIONS[6],
  180: ORIENTATIONS[3],
  270: ORIENTATIONS[8],
};

/** Reads a picture with the browser. */
const readPixels: ReadPixels = async (file, width, height) => {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Problem("A picture couldn't be read again. Add it once more.");
  });
  const { context } = makeCanvas(width, height);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const { data } = context.getImageData(0, 0, width, height);
  return { width, height, channels: 4, data };
};

/** Drops the color channels of a picture that has only grays. */
const simplify = (pixels: Pixels): Pixels => {
  const { data } = pixels;
  for (let at = 0; at < data.length; at += 4)
    if (data[at] !== data[at + 1] || data[at] !== data[at + 2]) return pixels;
  return { ...pixels, channels: 1, data: takeChannels(pixels, 1) };
};

type Stored = { ref: PDFRef; bytes: number; matrix: Matrix };

/** Adds an image object to a file. */
const addImage = (
  context: PDFContext,
  bytes: Uint8Array,
  width: number,
  height: number,
  space: PDFObject | string,
  extra: Record<string, PDFObject | string | number[]>,
): PDFRef =>
  context.register(
    context.stream(bytes, {
      Type: "XObject",
      Subtype: "Image",
      Width: width,
      Height: height,
      BitsPerComponent: 8,
      ColorSpace: space,
      ...extra,
    }),
  );

/** Adds a JPEG as it is, with its color profile beside it. */
const addPlainJpeg = async (
  context: PDFContext,
  file: Blob,
): Promise<Stored | undefined> => {
  const jpeg = readPlainJpeg(new Uint8Array(await file.arrayBuffer()));
  if (!jpeg) return undefined;
  const { bytes, width, height, components, orientation, profile, isAdobe } =
    jpeg;
  const plain = { 1: "DeviceGray", 3: "DeviceRGB", 4: "DeviceCMYK" }[
    components
  ]!;
  const space = profile
    ? context.obj([
        "ICCBased",
        context.register(
          context.flateStream(profile, { N: components, Alternate: plain }),
        ),
      ])
    : plain;
  return {
    bytes: bytes.length,
    matrix: ORIENTATIONS[orientation],
    ref: addImage(context, bytes, width, height, space, {
      Filter: "DCTDecode",
      ...(components === 4 && isAdobe && { Decode: [1, 0, 1, 0, 1, 0, 1, 0] }),
    }),
  };
};

/** Adds a picture that has to be read and written anew. */
const addDrawn = async (
  context: PDFContext,
  file: Blob,
  [width, height]: readonly [number, number],
  quality: number,
  {
    lossless,
    read,
  }: { lossless: "always" | "if smaller" | "never"; read: ReadPixels },
): Promise<Stored> => {
  const pixels = simplify(await read(file, width, height));
  const space = pixels.channels === 1 ? "DeviceGray" : "DeviceRGB";
  const packed =
    lossless === "never"
      ? undefined
      : packPicture(context, pixels, name(space));
  const jpeg =
    lossless === "always"
      ? undefined
      : await writeJpeg(pixels, quality, browserCodec);
  const isPacked =
    packed && (!jpeg || packed.bytes.length <= jpeg.length)
      ? packed
      : undefined;
  const bytes = isPacked ? isPacked.bytes : jpeg!;
  return {
    bytes: bytes.length,
    matrix: ORIENTATIONS[1],
    ref: addImage(context, bytes, width, height, space, {
      Filter: isPacked ? "FlateDecode" : "DCTDecode",
      ...(isPacked?.settings && { DecodeParms: isPacked.settings }),
    }),
  };
};

/** Works out how many pixels are worth keeping for a size on the page, given in points. */
export const smallSize = (
  { width, height, turn }: Pick<SourcePicture, "width" | "height" | "turn">,
  shown: { width: number; height: number },
): [number, number] => {
  const across = turn % 180 ? shown.height : shown.width;
  const share = Math.min(1, ((across / 72) * SMALL.dpi) / width);
  return [
    Math.max(1, Math.round(width * share)),
    Math.max(1, Math.round(height * share)),
  ];
};

/** Writes a number for drawing code. */
const write = (value: number): string => String(Number(value.toFixed(4)));

/** Adds a page and shows its pictures on it. */
const addPage = (
  document: PDFDocument,
  { width, height, pictures }: PagePlan,
  stored: readonly Stored[],
  turns: readonly number[],
) => {
  const { context } = document;
  const page = document.addPage([width, height]);
  const code = pictures.map(({ index, clip, ...box }, at) => {
    // PDF measures from the lower left corner.
    const area = multiply(TURNS[turns[index]], [
      box.width,
      0,
      0,
      box.height,
      box.left,
      height - box.top - box.height,
    ]);
    const matrix = multiply(stored[index].matrix, area).map(write).join(" ");
    const frame = clip
      ? `${[clip.left, height - clip.top - clip.height, clip.width, clip.height].map(write).join(" ")} re W n `
      : "";
    return `q ${frame}${matrix} cm /P${at} Do Q`;
  });
  page.node.set(
    name("Resources"),
    context.obj({
      XObject: Object.fromEntries(
        pictures.map(({ index }, at) => [`P${at}`, stored[index].ref]),
      ),
    }),
  );
  page.node.set(
    name("Contents"),
    context.register(context.flateStream(code.join("\n"))),
  );
};

/** Binds pictures into one PDF, or into one for each page. */
export const bindPictures = async (
  { pictures, layout, isSmall, names }: BindInput,
  report?: Report,
  read: ReadPixels = readPixels,
): Promise<OutputFile[]> => {
  const plans = planPages(pictures, layout);
  const turns = pictures.map(({ turn }) => turn);
  let done = 0;

  /** Adds one picture in the way that suits its format. */
  const store = async (
    context: PDFContext,
    index: number,
    shown: { width: number; height: number },
  ): Promise<Stored> => {
    report?.(done, pictures.length);
    done += 1;
    const { file, width, height } = pictures[index];
    const plain = await addPlainJpeg(context, file);
    if (plain && !isSmall) return plain;
    const lossless = isLossless(new Uint8Array(await file.arrayBuffer()));
    const drawn = await addDrawn(
      context,
      file,
      isSmall ? smallSize(pictures[index], shown) : [width, height],
      isSmall ? SMALL.quality : QUALITY,
      {
        lossless: !lossless ? "never" : isSmall ? "if smaller" : "always",
        read,
      },
    );
    // What isn't used is left out when the file is saved.
    return plain && plain.bytes <= drawn.bytes ? plain : drawn;
  };

  /** Makes a file out of some pages. */
  const bind = async (
    pages: readonly PagePlan[],
    fileName: string,
  ): Promise<OutputFile> => {
    const document = await PDFDocument.create({ updateMetadata: false });
    const stored: Stored[] = [];
    for (const page of pages) {
      for (const { index, width, height } of page.pictures)
        stored[index] = await store(document.context, index, { width, height });
      addPage(document, page, stored, turns);
    }
    return { name: fileName, data: await saveDocument(document) };
  };

  if (names.length === 1) return [await bind(plans, names[0])];
  const files: OutputFile[] = [];
  for (const [index, page] of plans.entries())
    files.push(await bind([page], names[index]));
  return files;
};
