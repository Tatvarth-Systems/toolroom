import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { saveDocument } from "../_kit/document";
import { makeFile } from "../_kit/fixtures";
import { addPicturePage, drawPhoto } from "../_kit/picture-fixtures";
import { analyzePdf } from "./logic";
import { advise, type SizeReport } from "./report";

/** Makes a file of three pages, where the last two show the same photo at different sizes. */
const makePhotoFile = async (): Promise<Blob> => {
  const document = await PDFDocument.create();
  const { context } = document;
  const picture = context.register(
    context.flateStream(drawPhoto(300, 300), {
      Type: "XObject",
      Subtype: "Image",
      Width: 300,
      Height: 300,
      BitsPerComponent: 8,
      ColorSpace: "DeviceRGB",
    }),
  );
  document.addPage([200, 300]);
  addPicturePage(document, picture, [72, 72]);
  addPicturePage(document, picture, [36, 36]);
  return new Blob([await saveDocument(document)]);
};

it("finds what takes the space and where it is", async () => {
  const file = await makePhotoFile();
  const report = await analyzePdf({ source: { file } });
  expect(report.total).toBe(file.size);
  expect(report.parts[0].kind).toBe("pictures");
  expect(report.parts.reduce((sum, { bytes }) => sum + bytes, 0)).toBe(
    file.size,
  );
  expect(report.pictures).toHaveLength(1);
  expect(report.pictures[0]).toMatchObject({
    width: 300,
    dpi: 300,
    pages: [1, 2],
    format: "Lossless",
  });
  expect(report.pages[0]).toBe(0);
  // The shared picture is split between its two pages.
  expect(Math.abs(report.pages[1] - report.pages[2])).toBeLessThan(10);
  expect(report.pages[1]).toBeGreaterThan(report.pictures[0].bytes / 2);
  expect(advise(report)[0].slug).toBe("compress-pdf");
});

it("keeps the weight of one page apart from pages it links to", async () => {
  const report = await analyzePdf({
    source: { file: await makeFile({ pages: 3, links: [[0, 2]] }) },
  });
  expect(report.pages).toHaveLength(3);
  expect(Math.max(...report.pages)).toBeLessThan(
    2 * Math.min(...report.pages) + 50,
  );
});

it("counts versions of a file that were replaced later as leftovers", async () => {
  const file = await makePhotoFile();
  // Programs that save quickly add the new version behind the old one.
  const twice = new Blob([file, file]);
  const { parts } = await analyzePdf({ source: { file: twice } });
  const old = parts.find(({ kind }) => kind === "leftovers")?.bytes ?? 0;
  expect(old).toBeGreaterThan(file.size * 0.9);
  expect(old).toBeLessThanOrEqual(file.size);
});

describe("advise", () => {
  const plain: SizeReport = {
    total: 1000,
    parts: [{ kind: "structure", bytes: 1000, count: 1 }],
    pictures: [],
    fonts: [],
    pages: [1000],
  };

  it("always has something to say", () => {
    expect(advise(plain)).toHaveLength(1);
    expect(advise(plain)[0].slug).toBe("split-pdf");
  });

  it("names fonts, attachments and leftovers", () => {
    const advice = advise({
      ...plain,
      parts: [
        { kind: "fonts", bytes: 400, count: 2 },
        { kind: "attachments", bytes: 300, count: 1 },
        { kind: "leftovers", bytes: 300, count: 4 },
      ],
      fonts: [
        { name: "A", bytes: 300 },
        { name: "B", bytes: 100 },
      ],
    });
    expect(advice.map(({ text }) => text).join(" ")).toMatch(
      /2 fonts take.*earlier versions.*attached/,
    );
  });
});
