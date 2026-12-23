import { PDFDocument, PDFName, type PDFDict } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makePdf } from "../_kit/fixtures";
import { encodeGrayJpeg } from "../_kit/jpeg";
import { readPdfDate, writePdfDate } from "../_kit/pdf-date";
import { registerJpeg } from "../_kit/picture-pages";
import { makeDraft } from "../_kit/sample-checks";
import {
  dropArchiveClaim,
  NO_PROPERTIES,
  readArchiveClaim,
  readPacket,
  readXmp,
  writePacket,
  writeXmp,
} from "../_kit/xmp";
import { readMeta, writeMeta, type MetaInput } from "./logic";

/** Saves a file with new properties and reads it again. */
const change = async (file: Blob, settings: Partial<MetaInput>) => {
  const [{ data }] = await writeMeta({
    source: { file },
    properties: NO_PROPERTIES,
    dropExtras: true,
    dropTraces: true,
    showsTitle: false,
    name: "a.pdf",
    ...settings,
  });
  const again = new Blob([data]);
  return {
    data,
    document: await openDocument({ file: again }),
    report: await readMeta({ source: { file: again } }),
  };
};

/** Adds camera data to a JPEG. */
const withCamera = (jpeg: Uint8Array): Uint8Array => {
  const text = new TextEncoder().encode("Exif\0\0Made by CameraCo");
  return Uint8Array.from([
    ...jpeg.subarray(0, 2),
    0xff,
    0xe1,
    0,
    text.length + 2,
    ...text,
    ...jpeg.subarray(2),
  ]);
};

describe("dates", () => {
  it("reads and writes PDF dates with their time zone", () => {
    expect(readPdfDate("D:20260302091500+05'30'")).toBe(
      "2026-03-02T09:15:00+05:30",
    );
    expect(readPdfDate("D:20260302091500Z")).toBe("2026-03-02T09:15:00Z");
    expect(readPdfDate("D:2026")).toBe("2026-01-01T00:00:00");
    expect(readPdfDate("yesterday")).toBeUndefined();
    expect(readPdfDate("D:20269999")).toBeUndefined();
    expect(writePdfDate("2026-03-02T09:15:00+05:30")).toBe(
      "D:20260302091500+05'30'",
    );
    expect(writePdfDate("2026-03-02T09:15:00Z")).toBe("D:20260302091500Z");
  });
});

describe("XMP", () => {
  it("reads what it wrote, with signs that XML reserves", () => {
    const properties = {
      ...NO_PROPERTIES,
      title: 'Salt & "Pepper" <1>',
      author: "Asha; Ravi",
      created: "2026-03-02T09:15:00Z",
    };
    expect(readXmp(writeXmp(properties))).toEqual(properties);
  });

  it("reads attributes, lists and entities of other programs", () => {
    const xml = `<rdf:Description xmp:CreatorTool='Writer &#x26; Co' pdfaid:part="1" pdfaid:conformance="A">
      <dc:creator><rdf:Seq><rdf:li>One</rdf:li><rdf:li>Two</rdf:li></rdf:Seq></dc:creator>
      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">Main</rdf:li><rdf:li xml:lang="de">Haupt</rdf:li></rdf:Alt></dc:title>
    </rdf:Description>`;
    expect(readXmp(xml)).toMatchObject({
      creator: "Writer & Co",
      author: "One; Two",
      title: "Main",
    });
    expect(readArchiveClaim(xml)).toBe("PDF/A-1A");
    expect(readArchiveClaim(dropArchiveClaim(xml))).toBe("");
  });
});

describe("readMeta and writeMeta", () => {
  it("finds details, entries of programs and traces", async () => {
    const { data } = await makeDraft();
    const report = await readMeta({ source: { file: new Blob([data]) } });
    expect(report.properties).toMatchObject({
      title: "Sample draft",
      author: "A. Sample",
      creator: "Sample Writer 3.1",
    });
    expect(report.extras).toEqual([
      { name: "Company", value: "Sample Events" },
    ]);
    expect(report.traces).toEqual({
      people: ["A. Sample", "B. Sample"],
      photos: 0,
      notes: 1,
      thumbnails: 0,
    });
  });

  it("takes out everything that names people and programs", async () => {
    const { data } = await makeDraft();
    const { document, report, data: made } = await change(new Blob([data]), {});
    expect(report.properties).toEqual(NO_PROPERTIES);
    expect(report.extras).toEqual([]);
    expect(report.traces).toEqual({
      people: [],
      photos: 0,
      notes: 0,
      thumbnails: 0,
    });
    expect(document.context.trailerInfo.Info).toBeUndefined();
    expect(document.catalog.has(PDFName.of("Metadata"))).toBe(false);
    const text = new TextDecoder("latin1").decode(made);
    expect(text).not.toContain("Sample Writer");
    // Fields keep their names, comments their words.
    expect(document.getForm().getTextField("Phone").getText()).toBe("555 0100");
  });

  it("writes new properties into both places and keeps the archive claim", async () => {
    const document = await makePdf({ pages: 1 });
    writePacket(
      document,
      '<rdf:Description pdfaid:part="2" pdfaid:conformance="U"/>',
    );
    const { document: made, report } = await change(
      new Blob([await document.save()]),
      {
        properties: {
          ...NO_PROPERTIES,
          title: "नमस्ते",
          created: "2026-01-02T03:04:00+01:00",
        },
        showsTitle: true,
        dropTraces: false,
      },
    );
    expect(report).toMatchObject({
      properties: { title: "नमस्ते", created: "2026-01-02T03:04:00+01:00" },
      archive: "PDF/A-2U",
      showsTitle: true,
    });
    expect(readXmp(readPacket(made)).title).toBe("नमस्ते");
    expect(made.getTitle()).toBe("नमस्ते");
  });

  it("keeps entries of programs when asked to", async () => {
    const { data } = await makeDraft();
    const { report } = await change(new Blob([data]), { dropExtras: false });
    expect(report.extras).toHaveLength(1);
    expect(report.properties.author).toBe("");
  });

  it("takes camera data out of photos without touching the picture", async () => {
    const document = await PDFDocument.create({ updateMetadata: false });
    const jpeg = encodeGrayJpeg(new Uint8Array(64).fill(90), 8, 8, 0.8);
    const page = document.addPage([100, 100]);
    page.node.set(
      PDFName.of("Resources"),
      document.context.obj({
        XObject: { P: registerJpeg(document.context, withCamera(jpeg)) },
      }) as PDFDict,
    );
    const file = new Blob([await document.save()]);
    expect((await readMeta({ source: { file } })).traces.photos).toBe(1);
    const { data, report } = await change(file, {});
    expect(report.traces.photos).toBe(0);
    expect(new TextDecoder("latin1").decode(data)).not.toContain("CameraCo");
  });
});
