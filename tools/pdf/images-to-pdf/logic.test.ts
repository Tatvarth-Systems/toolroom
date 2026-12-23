import { inflateSync } from "node:zlib";
import { PDFArray, PDFDocument, PDFRawStream } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { concatBytes } from "@/tools/developer/_kit/bytes";

import type { OutputFile } from "../_kit/document";
import { encodeGrayJpeg } from "../_kit/jpeg";
import { MM } from "../_kit/paper";
import { drawPhoto, oneChannel } from "../_kit/picture-fixtures";
import { listPictures } from "../_kit/pictures";
import { name as key, readName } from "../_kit/structure";
import {
  bindPictures,
  smallSize,
  type BindInput,
  type ReadPixels,
} from "./logic";
import { planPages, type LayoutSettings } from "./plan";
import { isLossless, readPlainJpeg } from "./read-image";

const [WIDTH, HEIGHT] = [120, 80];
const JPEG = encodeGrayJpeg(
  oneChannel(drawPhoto(WIDTH, HEIGHT)),
  WIDTH,
  HEIGHT,
  0.9,
);

/** Turns text into bytes, one for each letter. */
const latin = (text: string) =>
  Uint8Array.from(text, (letter) => letter.charCodeAt(0));

/** Wraps data as a JPEG segment. */
const segment = (marker: number, ...body: Uint8Array[]) => {
  const data = concatBytes(...body);
  const length = data.length + 2;
  return concatBytes(
    Uint8Array.of(0xff, marker, length >> 8, length & 255),
    data,
  );
};

/** Makes a phone photo: held sideways, with a color profile and a note of the place. */
const makePhoto = (orientation: number, space = "GRAY") => {
  const profile = new Uint8Array(128);
  profile.set(latin(space), 16);
  profile.set(latin("acsp"), 36);
  return concatBytes(
    JPEG.subarray(0, 2),
    segment(
      0xe1,
      latin("Exif\0\0MM\0*\0\0\0\b\0\x01\x01\x12\0\x03\0\0\0\x01\0"),
      Uint8Array.of(orientation, 0, 0, 0, 0, 0, 0),
      latin("secret place"),
    ),
    segment(0xe2, latin("ICC_PROFILE\0\x01\x01"), profile),
    JPEG.subarray(2),
  );
};

const PNG = latin("\x89PNG\r\n\x1a\n");

const LAYOUT: LayoutSettings = {
  paper: "a4",
  direction: "auto",
  fit: "whole",
  margin: 10,
  perPage: 1,
};

/** Stands in for the browser and gives soft grays. */
const read: ReadPixels = async (_, width, height) => ({
  width,
  height,
  channels: 4,
  data: Uint8ClampedArray.from(
    { length: width * height * 4 },
    (_, at) => (at >> 2) % 251,
  ),
});

/** Lists a picture for the job. */
const listed = (bytes: Uint8Array<ArrayBuffer>, extra = {}) => ({
  file: new Blob([bytes]),
  name: "photo",
  width: WIDTH,
  height: HEIGHT,
  turn: 0,
  ...extra,
});

/** Runs the job with everyday settings. */
const bind = (extra: Partial<BindInput>) =>
  bindPictures(
    {
      pictures: [],
      layout: LAYOUT,
      isSmall: false,
      names: ["out.pdf"],
      ...extra,
    },
    undefined,
    read,
  );

/** Opens a finished file and reads its pictures and the code of its first page. */
const look = async ({ data }: OutputFile) => {
  const document = await PDFDocument.load(data);
  const { context } = document;
  const code = context.lookup(document.getPage(0).node.get(key("Contents")));
  if (!(code instanceof PDFRawStream)) throw new Error("No code");
  return {
    document,
    pictures: listPictures(context),
    code: inflateSync(code.contents).toString("latin1"),
  };
};

describe("planPages", () => {
  const wide = { width: 3000, height: 2000, turn: 0 };
  const tall = { width: 2000, height: 3000, turn: 0 };

  it("turns the paper to suit the picture", () => {
    const [first, second, third] = planPages(
      [wide, tall, { ...wide, turn: 90 }],
      LAYOUT,
    );
    expect(first.width).toBeGreaterThan(first.height);
    expect(second.width).toBeLessThan(second.height);
    expect(third.width).toBeLessThan(third.height);
  });

  it("shows a whole picture inside the white edge", () => {
    const [{ width, height, pictures }] = planPages([tall], LAYOUT);
    const [{ left, top, ...size }] = pictures;
    expect(size.width / size.height).toBeCloseTo(2 / 3);
    expect(left).toBeGreaterThanOrEqual(10 * MM - 1e-6);
    expect(left * 2 + size.width).toBeCloseTo(width);
    expect(top * 2 + size.height).toBeCloseTo(height);
  });

  it("fills the space and cuts off the rest", () => {
    const [{ width, height, pictures }] = planPages([wide], {
      ...LAYOUT,
      direction: "portrait",
      fit: "fill",
      margin: 0,
    });
    expect(pictures[0].clip).toEqual({ left: 0, top: 0, width, height });
    expect(pictures[0].height).toBeCloseTo(height);
    expect(pictures[0].width).toBeGreaterThan(width);
  });

  it("doesn't enlarge a small picture", () => {
    const [{ pictures }] = planPages(
      [{ width: 40, height: 30, turn: 0 }],
      LAYOUT,
    );
    expect(pictures[0]).toMatchObject({ width: 40, height: 30 });
  });

  it("puts several pictures on a page without overlaps", () => {
    const pages = planPages(Array(5).fill(wide), { ...LAYOUT, perPage: 4 });
    expect(pages.map(({ pictures }) => pictures.length)).toEqual([4, 1]);
    const [a, b, c] = pages[0].pictures;
    expect(a.left + a.width).toBeLessThan(b.left);
    expect(a.top + a.height).toBeLessThan(c.top);
    expect(pages[1].pictures[0].index).toBe(4);
  });

  it("puts two wide pictures above each other and two tall ones side by side", () => {
    const layout: LayoutSettings = { ...LAYOUT, perPage: 2 };
    const [stacked] = planPages([wide, wide], layout);
    expect(stacked.width).toBeLessThan(stacked.height);
    expect(stacked.pictures[0].left).toBeCloseTo(stacked.pictures[1].left);
    const [beside] = planPages([tall, tall], layout);
    expect(beside.width).toBeGreaterThan(beside.height);
    expect(beside.pictures[0].top).toBeCloseTo(beside.pictures[1].top);
  });

  it("gives pages the shape of their pictures", () => {
    const [{ width, height }] = planPages([{ ...wide, turn: 270 }], {
      ...LAYOUT,
      paper: "picture",
      margin: 0,
    });
    expect(width / height).toBeCloseTo(2 / 3);
  });

  it("keeps room for pictures when the edge is too wide for the paper", () => {
    const [{ pictures }] = planPages(Array(4).fill(tall), {
      ...LAYOUT,
      paper: "a6",
      margin: 50,
      perPage: 4,
    });
    for (const { width, height } of pictures) {
      expect(width).toBeGreaterThan(20);
      expect(height).toBeGreaterThan(20);
    }
  });
});

describe("readPlainJpeg", () => {
  it("drops notes and keeps profile and orientation", () => {
    const jpeg = readPlainJpeg(makePhoto(6))!;
    expect(jpeg).toMatchObject({
      width: WIDTH,
      height: HEIGHT,
      components: 1,
      orientation: 6,
      isAdobe: false,
    });
    expect(jpeg.profile).toHaveLength(128);
    expect(jpeg.bytes).toEqual(JPEG);
  });

  it("leaves out a profile for another kind of color", () => {
    expect(readPlainJpeg(makePhoto(1, "RGB "))?.profile).toBeUndefined();
  });

  it("gives nothing for other formats and damaged files", () => {
    expect(readPlainJpeg(PNG)).toBeUndefined();
    expect(readPlainJpeg(JPEG.subarray(0, 12))).toBeUndefined();
  });
});

describe("isLossless", () => {
  it("knows formats that keep every pixel", () => {
    expect(isLossless(PNG)).toBe(true);
    expect(isLossless(latin("GIF89a"))).toBe(true);
    expect(isLossless(JPEG)).toBe(false);
  });
});

describe("bindPictures", () => {
  it("puts a JPEG in unchanged and turns it by its orientation", async () => {
    const [file] = await bind({
      pictures: [listed(makePhoto(6), { width: HEIGHT, height: WIDTH })],
    });
    const { document, pictures, code } = await look(file);
    expect(pictures).toHaveLength(1);
    const [{ stream }] = pictures;
    expect(new Uint8Array(stream.contents)).toEqual(JPEG);
    expect(stream.dict.lookup(key("ColorSpace"))).toBeInstanceOf(PDFArray);
    expect(Buffer.from(file.data).includes("secret")).toBe(false);
    const { width, height } = document.getPage(0).getSize();
    const left = (width - HEIGHT) / 2;
    const bottom = (height - WIDTH) / 2;
    // The first row of a photo with orientation 6 is its right edge.
    const numbers = code
      .match(/^q (.*) cm/)![1]
      .split(" ")
      .map(Number);
    [0, -WIDTH, HEIGHT, 0, left, bottom + WIDTH].forEach((value, at) =>
      expect(numbers[at]).toBeCloseTo(value, 2),
    );
  });

  it("stores screenshots without loss", async () => {
    const [file] = await bind({ pictures: [listed(PNG)] });
    const [{ stream }] = (await look(file)).pictures;
    expect(readName(stream.dict, "Filter")).toBe("FlateDecode");
    expect(readName(stream.dict, "ColorSpace")).toBe("DeviceGray");
  });

  it("draws large pictures smaller when asked, unless that gains nothing", async () => {
    const big = encodeGrayJpeg(
      oneChannel(drawPhoto(2400, 1600)),
      2400,
      1600,
      0.95,
    );
    const pictures = [listed(big, { width: 2400, height: 1600 }), listed(JPEG)];
    const [large] = await bind({ pictures });
    const [small] = await bind({ pictures, isSmall: true });
    expect(small.data.byteLength).toBeLessThan(large.data.byteLength / 2);
    const found = (await look(small)).pictures;
    expect(found).toHaveLength(2);
    expect(
      found.some(({ stream }) => stream.contents.length === JPEG.length),
    ).toBe(true);
  }, 30_000);

  it("makes a file for every page", async () => {
    const files = await bind({
      pictures: [listed(JPEG), listed(JPEG), listed(JPEG)],
      layout: { ...LAYOUT, perPage: 2 },
      names: ["a.pdf", "b.pdf"],
    });
    expect(files.map(({ name }) => name)).toEqual(["a.pdf", "b.pdf"]);
    const counts = [];
    for (const file of files)
      counts.push((await look(file)).code.match(/ Do/g)!.length);
    expect(counts).toEqual([2, 1]);
  });
});

describe("smallSize", () => {
  it("counts pixels along the side that is shown across", () => {
    const picture = { width: 3000, height: 2000, turn: 90 };
    // 480 points down the page are 1,000 pixels at 150 dots per inch.
    expect(smallSize(picture, { width: 320, height: 480 })).toEqual([
      1000, 667,
    ]);
  });
});
