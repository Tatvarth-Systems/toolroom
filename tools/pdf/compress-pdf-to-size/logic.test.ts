import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument, saveDocument } from "../_kit/document";
import { makeFile } from "../_kit/fixtures";
import { addPicturePage, drawPhoto, testCodec } from "../_kit/picture-fixtures";
import { fitPdf } from "./logic";
import { bestStep, readLimit, STEPS } from "./steps";

/** Makes a file with some different photos that fill their pages. */
const makePhotos = async (count: number): Promise<Blob> => {
  const document = await PDFDocument.create();
  const { context } = document;
  for (let index = 0; index < count; index += 1) {
    const samples = drawPhoto(150, 100 + index);
    addPicturePage(
      document,
      context.register(
        context.flateStream(samples, {
          Type: "XObject",
          Subtype: "Image",
          Width: 150,
          Height: 100 + index,
          BitsPerComponent: 8,
          ColorSpace: "DeviceRGB",
        }),
      ),
      [36, 24],
    );
  }
  return new Blob([await saveDocument(document)]);
};

describe("bestStep", () => {
  it("finds the first step that is small enough", async () => {
    const sizes = STEPS.map((_, step) => 1000 - step * 10);
    let calls = 0;
    /** Looks up a size and counts how often that happens. */
    const sizeAt = async (step: number) => {
      calls += 1;
      return sizes[step];
    };
    expect(await bestStep(sizeAt, 955)).toBe(5);
    expect(calls).toBeLessThanOrEqual(5);
    expect(await bestStep(sizeAt, 5000)).toBe(0);
    expect(await bestStep(sizeAt, 1)).toBe(STEPS.length - 1);
  });
});

describe("readLimit", () => {
  it("counts a thousand bytes as one KB", () => {
    expect(readLimit("100", "KB")).toBe(100_000);
    expect(readLimit(" 1,5 ", "MB")).toBe(1_500_000);
    expect(readLimit("", "MB")).toBeUndefined();
    expect(readLimit("-3", "KB")).toBeUndefined();
  });
});

describe("fitPdf", () => {
  it.each([3, 20])("gets %i photos below a limit", async (count) => {
    const file = await makePhotos(count);
    const limit = count * 2500;
    const { file: made, fits } = await fitPdf(
      { source: { file }, name: "out.pdf", limit },
      undefined,
      testCodec,
    );
    expect(fits).toBe(true);
    expect(made.data.length).toBeLessThanOrEqual(limit);
    // Close to the limit, so quality isn't given away.
    expect(made.data.length).toBeGreaterThan(limit * 0.4);
    const result = await openDocument({ file: new Blob([made.data]) });
    expect(result.getPageCount()).toBe(count);
  });

  it("leaves pictures alone when the file fits anyway", async () => {
    const file = await makePhotos(1);
    const result = await fitPdf(
      { source: { file }, name: "out.pdf", limit: file.size + 1000 },
      undefined,
      testCodec,
    );
    expect(result.fits).toBe(true);
    expect(result.step).toBeUndefined();
  });

  it("says when the limit can't be reached", async () => {
    const result = await fitPdf(
      {
        source: { file: await makeFile({ pages: 3 }) },
        name: "out.pdf",
        limit: 200,
      },
      undefined,
      testCodec,
    );
    expect(result.fits).toBe(false);
    expect(result.file.data.length).toBeGreaterThan(200);
  });
});
