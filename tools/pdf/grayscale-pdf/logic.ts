import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFObjectParser,
  PDFRawStream,
  PDFRef,
  PDFString,
  type PDFContext,
  type PDFDocument,
  type PDFObject,
} from "@cantoo/pdf-lib";

import {
  brightness,
  readColorSpace,
  type ColorSpace,
} from "../_kit/color-space";
import { readCode, replaceCode, type Operation } from "../_kit/content-code";
import {
  openDocument,
  reachable,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { readFunction, readNumbers } from "../_kit/functions";
import { readPageCode } from "../_kit/page-code";
import {
  hasColorKey,
  listPictures,
  packPicture,
  readPicture,
  replacePicture,
  samplesToPixels,
  unpackSamples,
  writeJpeg,
} from "../_kit/pictures";
import { toGrayPixels, type Codec } from "../_kit/pixels";
import { readNumber, readStream } from "../_kit/stream-data";
import {
  name,
  readArray,
  readDict,
  readName,
  readStructure,
  readText,
} from "../_kit/structure";
import { ignoreUnreadable } from "../compress-pdf/logic";

export type GrayInput = { source: Source; name: string };

/** JPEG quality of the gray pictures; high, because this tool is not about size. */
const QUALITY = 0.88;

const GRAY = name("DeviceGray");

/** Writes a number the short way PDF likes. */
const short = (value: number): string =>
  String(Math.round(value * 1000) / 1000);

/** Gives the gray that belongs to a color. */
const grayOf = (space: ColorSpace, values: readonly number[]): number =>
  brightness(space.toRgb(values));

/** Gives the gray for a color whose space isn't known, judging by how many numbers it has. */
const guessGray = (values: readonly number[]): number | undefined => {
  if (values.length === 1) return values[0];
  if (values.length === 3) return brightness(values);
  const [c, m, y, k] = values;
  return values.length === 4
    ? brightness([c, m, y].map((ink) => 1 - Math.min(1, ink + k)))
    : undefined;
};

/** Writes a picture that sits inside page code again in gray, or gives undefined when it is fine as it is. */
const grayInlinePicture = (
  context: PDFContext,
  bytes: Uint8Array,
  { settings, data }: NonNullable<Operation["picture"]>,
  resources: PDFDict | undefined,
): string | undefined => {
  const code = new TextDecoder("latin1").decode(bytes.subarray(...settings));
  const dict = PDFObjectParser.forBytes(
    new TextEncoder().encode(`<<${code}>>`),
    context,
  ).parseObject();
  if (!(dict instanceof PDFDict)) return undefined;
  const named = dict.get(name("CS")) ?? dict.get(name("ColorSpace"));
  if (!named) return undefined;
  const space = readColorSpace(context, named, resources);
  if (space.kind === "gray") return undefined;
  const stream = PDFRawStream.of(dict, bytes.slice(...data));
  const { bytes: samples, format } = readStream(stream);
  if (format) return undefined;
  const width = readNumber(dict, "W", readNumber(dict, "Width", 0));
  const height = readNumber(dict, "H", readNumber(dict, "Height", 0));
  const bits = readNumber(dict, "BPC", readNumber(dict, "BitsPerComponent", 8));
  const decode = readNumbers(readArray(dict, "D") ?? readArray(dict, "Decode"));
  const gray = toGrayPixels(
    samplesToPixels(
      unpackSamples(samples, width, height, space.parts, bits),
      width,
      height,
      bits,
      space,
      decode,
    ),
  );
  // Written as letters, so that no byte of the picture can be taken for its end.
  const hex = Array.from(
    context.flateStream(new Uint8Array(gray.data.buffer)).contents,
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
  return `BI /W ${width} /H ${height} /CS /G /BPC 8 /F [/AHx /Fl] ID ${hex}> EI`;
};

/** Rewrites drawing code so that every color in it becomes the gray of the same brightness. */
export const grayCode = (
  context: PDFContext,
  bytes: Uint8Array,
  resources: PDFDict | undefined,
): Uint8Array | undefined => {
  const changes: { start: number; end: number; text: string }[] = [];
  type Spaces = { fill?: ColorSpace; line?: ColorSpace };
  let spaces: Spaces = {};
  const saved: Spaces[] = [];

  readCode(bytes, ({ operator, operands, start, end, picture }) => {
    /** Notes what the instruction becomes. */
    const put = (text: string) => changes.push({ start, end, text });
    const values = operands.flatMap(({ number }) => number ?? []);
    switch (operator) {
      case "q":
        saved.push(spaces);
        return;
      case "Q":
        spaces = saved.pop() ?? spaces;
        return;
      case "g":
      case "G":
        spaces = { ...spaces, [operator === "g" ? "fill" : "line"]: undefined };
        return;
      case "rg":
      case "RG":
      case "k":
      case "K": {
        const isFill = operator === "rg" || operator === "k";
        const gray = guessGray(values);
        if (gray !== undefined) put(`${short(gray)} ${isFill ? "g" : "G"}`);
        spaces = { ...spaces, [isFill ? "fill" : "line"]: undefined };
        return;
      }
      case "cs":
      case "CS": {
        const isFill = operator === "cs";
        const wanted = operands[0]?.name;
        let space: ColorSpace | undefined;
        try {
          space = readColorSpace(context, name(wanted ?? ""), resources);
        } catch {
          // Colors of an unknown space are judged by their numbers.
        }
        spaces = { ...spaces, [isFill ? "fill" : "line"]: space };
        if (space && space.kind !== "pattern")
          put(`${short(grayOf(space, space.start))} ${isFill ? "g" : "G"}`);
        return;
      }
      case "sc":
      case "SC":
      case "scn":
      case "SCN": {
        const isFill = operator.startsWith("s");
        const space = isFill ? spaces.fill : spaces.line;
        const pattern = operands.find((operand) => operand.name !== undefined);
        const gray =
          space && space.kind !== "pattern"
            ? grayOf(space, values)
            : space && space.parts === values.length && values.length
              ? grayOf(space, values)
              : guessGray(values);
        if (pattern) {
          if (gray !== undefined && values.length)
            put(`${short(gray)} /${pattern.name} ${operator}`);
        } else if (gray !== undefined)
          put(`${short(gray)} ${isFill ? "g" : "G"}`);
        return;
      }
      case "BI": {
        if (!picture) return;
        try {
          const text = grayInlinePicture(context, bytes, picture, resources);
          if (text) put(text);
        } catch {
          // The check afterwards finds the page if color is left.
        }
      }
    }
  });
  return changes.length ? replaceCode(bytes, changes) : undefined;
};

/** Steps in which the colors of a gradient are read. */
const GRADIENT_STEPS = 256;

/** Turns the colors of a gradient into gray. Those with colors inside their data stay as they are. */
const grayShading = (
  context: PDFContext,
  dict: PDFDict,
  resources: PDFDict | undefined,
): void => {
  const space = readColorSpace(
    context,
    dict.get(name("ColorSpace")),
    resources,
  );
  if (space.kind === "gray") return;
  const kind = readNumber(dict, "ShadingType", 0);
  const colors = dict.get(name("Function"));
  if (!colors || kind === 1) return;
  const run = readFunction(context, colors);
  const domain = readNumbers(readArray(dict, "Domain"));
  const decode = readNumbers(readArray(dict, "Decode"));
  const [from, to] =
    domain.length === 2 ? domain : kind > 3 ? decode.slice(-2) : [0, 1];
  const table = Uint8Array.from({ length: GRADIENT_STEPS }, (_, step) =>
    Math.round(
      255 *
        grayOf(
          space,
          run([from + ((to - from) * step) / (GRADIENT_STEPS - 1)]),
        ),
    ),
  );
  dict.set(
    name("Function"),
    context.register(
      context.flateStream(table, {
        FunctionType: 0,
        Domain: [from, to],
        Range: [0, 1],
        Size: [GRADIENT_STEPS],
        BitsPerSample: 8,
      }),
    ),
  );
  dict.set(name("ColorSpace"), GRAY);
  const background = readArray(dict, "Background");
  if (background)
    dict.set(
      name("Background"),
      context.obj([grayOf(space, readNumbers(background))]),
    );
};

/** Finds the gradients written directly inside an object, not as objects of their own. */
const shadingsIn = (object: PDFObject | undefined): PDFDict[] => {
  if (object instanceof PDFArray) return object.asArray().flatMap(shadingsIn);
  const dict = object instanceof PDFRawStream ? object.dict : object;
  if (!(dict instanceof PDFDict)) return [];
  return dict.has(name("ShadingType"))
    ? [dict]
    : dict.values().flatMap(shadingsIn);
};

/** Turns a color of a comment, link or form field into gray. */
const grayColorArray = (dict: PDFDict, key: string): void => {
  const color = readNumbers(readArray(dict, key));
  const gray = color.length > 1 ? guessGray(color) : undefined;
  if (gray !== undefined) dict.set(name(key), dict.context.obj([gray]));
};

/** Turns the colors of comments, links and form fields into gray. */
const grayAnnotation = (context: PDFContext, dict: PDFDict): void => {
  grayColorArray(dict, "C");
  grayColorArray(dict, "IC");
  const look = readDict(dict, "MK");
  if (look) for (const key of ["BG", "BC"]) grayColorArray(look, key);
  const style = readText(dict.lookup(name("DA")));
  const changed =
    style && grayCode(context, new TextEncoder().encode(style), undefined);
  if (changed)
    dict.set(name("DA"), PDFString.of(new TextDecoder().decode(changed)));
};

/** Puts new code into a stream that keeps its other settings. */
const replaceStreamCode = (
  context: PDFContext,
  ref: PDFRef,
  stream: PDFRawStream,
  code: Uint8Array,
): void => {
  const dict = stream.dict.clone(context);
  for (const key of ["DecodeParms", "Length"]) dict.delete(name(key));
  dict.set(name("Filter"), name("FlateDecode"));
  context.assign(
    ref,
    PDFRawStream.of(dict, context.flateStream(code).contents),
  );
};

/** Changes everything that draws with color except pictures: pages, reusable drawings, patterns, gradients and comments. */
export const grayDrawings = (document: PDFDocument): void => {
  const { context } = document;
  const { pages, form } = readStructure(document);
  for (const node of pages) {
    const { page, annotations } = node;
    const resources = readDict(page.node, "Resources");
    try {
      const code = grayCode(context, readPageCode(node), resources);
      if (code)
        page.node.set(
          name("Contents"),
          context.register(context.flateStream(code)),
        );
    } catch {
      // The check afterwards finds pages that still have color.
    }
    for (const { dict } of annotations) grayAnnotation(context, dict);
  }
  if (form) grayAnnotation(context, form);

  for (const ref of reachable(context, [context.trailerInfo.Root])) {
    const object = context.lookup(ref);
    const dict = object instanceof PDFRawStream ? object.dict : object;
    if (!(dict instanceof PDFDict)) continue;
    const resources = readDict(dict, "Resources");
    try {
      for (const shading of shadingsIn(object))
        grayShading(context, shading, resources);
      const isDrawing =
        readName(dict, "Subtype") === "Form" || dict.has(name("PaintType"));
      if (isDrawing && object instanceof PDFRawStream) {
        const code = grayCode(context, readStream(object).bytes, resources);
        if (code) replaceStreamCode(context, ref, object, code);
      }
      if (readName(dict, "Subtype") === "Type3")
        for (const [, glyph] of readDict(dict, "CharProcs")?.entries() ?? []) {
          const stream = context.lookup(glyph);
          if (!(glyph instanceof PDFRef) || !(stream instanceof PDFRawStream))
            continue;
          const code = grayCode(context, readStream(stream).bytes, resources);
          if (code) replaceStreamCode(context, glyph, stream, code);
        }
    } catch {
      // As above.
    }
  }
  grayPatternSpaces(context);
};

/** Lets patterns that are drawn in a chosen color take a single number for it. */
const grayPatternSpaces = (context: PDFContext): void => {
  /** Changes the color spaces in one set of resources. */
  const visit = (spaces: PDFDict | undefined) => {
    for (const [key, value] of spaces?.entries() ?? []) {
      const space = context.lookup(value);
      if (
        space instanceof PDFArray &&
        space.size() > 1 &&
        space.lookup(0) === name("Pattern")
      )
        spaces!.set(key, context.obj(["Pattern", GRAY]));
    }
  };
  for (const [, object] of context.enumerateIndirectObjects()) {
    const dict = object instanceof PDFRawStream ? object.dict : object;
    if (!(dict instanceof PDFDict)) continue;
    visit(readDict(dict, "ColorSpace"));
    visit(readDict(readDict(dict, "Resources"), "ColorSpace"));
  }
};

/** Whether a picture is gray or black and white already. */
const isGrayAlready = (context: PDFContext, stream: PDFRawStream): boolean => {
  const { dict } = stream;
  if (dict.lookup(name("ImageMask")) === PDFBool.True) return true;
  const space = dict.get(name("ColorSpace"));
  return !!space && readColorSpace(context, space).kind === "gray";
};

/** Turns the pictures of a file into gray ones. */
const grayPictures = async (
  document: PDFDocument,
  codec: Codec,
  report?: Report,
): Promise<void> => {
  const { context } = document;
  const pictures = listPictures(context);
  for (const [index, picture] of pictures.entries()) {
    report?.(index, pictures.length);
    const { stream, width, height } = picture;
    try {
      if (isGrayAlready(context, stream) || hasColorKey(stream)) continue;
      const read = await readPicture(context, stream, width, height, codec);
      if (!read) continue;
      const gray = toGrayPixels(read.pixels);
      const jpeg = {
        bytes: await writeJpeg(gray, QUALITY, codec),
        width: gray.width,
        height: gray.height,
        space: GRAY,
        filter: "DCTDecode" as const,
      };
      const exact = read.lossless ? packPicture(context, gray, GRAY) : jpeg;
      // A drawing stays exact, unless that would make the file grow a lot.
      const isFine = exact.bytes.length <= stream.contents.length * 1.1;
      replacePicture(context, picture, isFine ? exact : jpeg);
    } catch (problem) {
      ignoreUnreadable(problem);
    }
  }
};

/** Turns a whole PDF gray. Text stays text, and only its colors change. */
export const grayPdf = async (
  { source, name: fileName }: GrayInput,
  report?: Report,
  codec?: Codec,
): Promise<OutputFile[]> => {
  const document = await openDocument(source);
  grayDrawings(document);
  await grayPictures(
    document,
    codec ?? (await import("../_kit/browser-codec")).browserCodec,
    report,
  );
  return [{ name: fileName, data: await saveDocument(document) }];
};
