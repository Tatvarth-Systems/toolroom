import { PDFDocument, type PDFContext } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { brightness, readColorSpace } from "./color-space";
import { readFunction } from "./functions";

/** Makes an empty file to build objects in. */
const makeContext = async (): Promise<PDFContext> =>
  (await PDFDocument.create()).context;

/** Rounds every number to two decimals. */
const round = (values: number[]) =>
  values.map((value) => Math.round(value * 100) / 100);

describe("readFunction", () => {
  it("reads a power function and a chain of them", async () => {
    const context = await makeContext();
    const ramp = { FunctionType: 2, Domain: [0, 1], C0: [0], C1: [1], N: 2 };
    const back = { FunctionType: 2, Domain: [0, 1], C0: [1], C1: [0], N: 1 };
    expect(readFunction(context, context.obj(ramp))([0.5])).toEqual([0.25]);
    const chain = readFunction(
      context,
      context.obj({
        FunctionType: 3,
        Domain: [0, 1],
        Functions: [ramp, back],
        Bounds: [0.5],
        Encode: [0, 1, 0, 1],
      }),
    );
    expect(chain([0.25])).toEqual([0.25]);
    expect(chain([0.75])).toEqual([0.5]);
  });

  it("reads a table and fills in between its values", async () => {
    const context = await makeContext();
    const table = context.flateStream(Uint8Array.of(0, 255, 51), {
      FunctionType: 0,
      Domain: [0, 1],
      Range: [0, 1],
      Size: [3],
      BitsPerSample: 8,
    });
    const run = readFunction(context, table);
    expect(round(run([0.25]))).toEqual([0.5]);
    expect(round(run([1]))).toEqual([0.2]);
  });

  it("runs a PostScript program", async () => {
    const context = await makeContext();
    const program = context.flateStream(
      "{ dup 0.5 gt { 1 exch sub } { 2 mul } ifelse 3 1 roll pop 0.25 exch }",
      { FunctionType: 4, Domain: [0, 1, 0, 1, 0, 1], Range: [0, 1, 0, 1] },
    );
    // Stack: a b c → a b f(c) → f(c) a b → f(c) a → f(c) 0.25 a.
    expect(round(readFunction(context, program)([0.1, 0.2, 0.75]))).toEqual([
      0.25, 0.1,
    ]);
  });
});

describe("readColorSpace", () => {
  it("reads the plain spaces and the simple mix of inks", async () => {
    const context = await makeContext();
    const cmyk = readColorSpace(context, context.obj("DeviceCMYK"));
    expect(cmyk.toRgb([0, 1, 1, 0])).toEqual([1, 0, 0]);
    expect(brightness(cmyk.toRgb(cmyk.start))).toBe(0);
    expect(round([brightness([1, 0, 0])])).toEqual([0.3]);
  });

  it("reads palettes, spot colors and Lab", async () => {
    const context = await makeContext();
    const palette = context.flateStream(Uint8Array.of(0, 0, 0, 255, 128, 0));
    const indexed = readColorSpace(
      context,
      context.obj(["Indexed", "DeviceRGB", 1, context.register(palette)]),
    );
    expect(round(indexed.toRgb([1]))).toEqual([1, 0.5, 0]);
    const spot = readColorSpace(
      context,
      context.obj([
        "Separation",
        "Brand",
        "DeviceCMYK",
        {
          FunctionType: 2,
          Domain: [0, 1],
          C0: [0, 0, 0, 0],
          C1: [0, 1, 1, 0],
          N: 1,
        },
      ]),
    );
    expect(spot.toRgb([0.5])).toEqual([1, 0.5, 0.5]);
    const lab = readColorSpace(
      context,
      context.obj(["Lab", { WhitePoint: [0.9642, 1, 0.8249] }]),
    );
    expect(round(lab.toRgb([100, 0, 0]))).toEqual([1, 1, 1]);
    expect(round(lab.toRgb([0, 0, 0]))).toEqual([0, 0, 0]);
  });
});
