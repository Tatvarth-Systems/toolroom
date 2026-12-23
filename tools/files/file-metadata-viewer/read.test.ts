import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { CFB } from "xlsx";

import { sampleDocument, sampleWorkbook } from "../_kit/office-sample";
import type { PlacedFile } from "../_kit/types";
import { makeZip } from "../_kit/zip-write";
import { readImageSize } from "./image-size";
import { durationText, toTable, toText, type Details } from "./logic";
import { listDetails, readDetails } from "./read";
import { readPhone } from "./read-media";
import { readPropertySet } from "./read-old-office";

/** Finds a detail by its label. */
const read = (details: Details, label: string) =>
  details.sections
    .flatMap(({ facts }) => facts)
    .find((fact) => fact.label === label)?.value;
/** Reads a file made of some data. */
const open = (name: string, ...data: BlobPart[]) =>
  readDetails({ file: new File(data, name) });
/** Packs files into a ZIP under another name. */
const pack = async (name: string, files: PlacedFile[]) =>
  (await makeZip({ files, name, compress: true })).data;
/** Makes a text file for a ZIP. */
const text = (path: string, content: string): PlacedFile => ({
  path,
  file: new File([content], path),
});

/** Makes a box of an MP4 file. */
const box = (name: string, ...parts: Uint8Array[]): Uint8Array => {
  const body = Buffer.concat(parts);
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length + 8);
  head.write(name, 4, "latin1");
  return Buffer.concat([head, body]);
};
/** Makes the header of a track with a matrix. */
const track = (first: number, second: number): Uint8Array => {
  const head = Buffer.alloc(84);
  head.writeInt32BE(first, 40);
  head.writeInt32BE(second, 44);
  return box("trak", box("tkhd", head));
};

/** Makes a frame of an ID3 tag with text in UTF-8. */
const frame = (id: string, content: string): Buffer => {
  const body = Buffer.concat([Buffer.from([3]), Buffer.from(content)]);
  const head = Buffer.alloc(10);
  head.write(id);
  head.writeUInt32BE(body.length, 4);
  return Buffer.concat([head, body]);
};

describe("readDetails", () => {
  it("reads the tags of music", async () => {
    const frames = Buffer.concat([
      frame("TIT2", "गोवा"),
      frame("TPE1", "Asha Naik"),
      frame("TRCK", "3/12"),
    ]);
    const head = Buffer.from([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 0]);
    head[8] = frames.length >> 7;
    head[9] = frames.length & 127;
    // Silence: frames of 104 bytes each, 128 kbit/s would be longer.
    const sound = Buffer.alloc(417 * 10);
    for (let index = 0; index < 10; index += 1)
      sound.set([0xff, 0xfb, 0x90, 0xc0], index * 417);
    const details = await open("a.mp3", head, frames, sound);
    expect(details.type).toBe("MP3 audio");
    expect(read(details, "Title")).toBe("गोवा");
    expect(read(details, "Artist")).toBe("Asha Naik");
    expect(read(details, "Track")).toBe("3 of 12");
    expect(read(details, "Sample rate")).toBe("44,100 Hz");
  });

  it("finds the place and the turn that phones write", async () => {
    const place = Buffer.from("\0\x12\x15\xc7+15.4909+073.8278/", "latin1");
    const movie = box(
      "moov",
      box("mvhd", Buffer.alloc(100)),
      track(0, 65536),
      box("udta", box("\xa9xyz", place)),
    );
    const upright = new Blob([
      new Uint8Array(box("ftyp", Buffer.from("isom"))),
      new Uint8Array(box("mdat", Buffer.alloc(5000))),
      new Uint8Array(movie),
    ]);
    expect(await readPhone(upright)).toEqual({
      place: { latitude: 15.4909, longitude: 73.8278 },
      turned: true,
    });
    const plain = new Blob([new Uint8Array(box("moov", track(65536, 0)))]);
    expect(await readPhone(plain)).toEqual({ place: undefined, turned: false });
    expect(await readPhone(new Blob([new Uint8Array(40)]))).toEqual({
      place: undefined,
      turned: false,
    });
  });

  it("reads PDF files, also locked ones", async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage([595.28, 841.89]);
    pdf.setTitle("Goa trip");
    pdf.setAuthor("Asha Naik");
    const details = await open("a.pdf", new Uint8Array(await pdf.save()));
    expect(read(details, "Title")).toBe("Goa trip");
    expect(read(details, "First page")).toBe("210 × 297 mm");
    expect(details.notes[0]).toMatchObject({
      kind: "people",
      detail: "Asha Naik",
    });
    pdf.encrypt({ userPassword: "secret" });
    const locked = await open("b.pdf", new Uint8Array(await pdf.save()));
    expect(locked.notes[0].title).toBe("Needs a password");
  });

  it("reads Office files and what is easy to overlook", async () => {
    const word = await open("a.docx", await pack("a.docx", sampleDocument([])));
    expect(read(word, "Author")).toBe("Asha Naik");
    expect(word.notes.map(({ detail }) => detail)).toEqual([
      "Asha Naik, Ravi Kamat",
      "2 tracked changes, 1 comment",
    ]);
    const excel = await open("a.xlsx", await pack("a.xlsx", sampleWorkbook()));
    expect(excel.notes[1].detail).toBe("1 hidden sheet");
  });

  it("reads LibreOffice files and e-books", async () => {
    const odt = await open(
      "a.odt",
      await pack("a.odt", [
        text("mimetype", "application/vnd.oasis.opendocument.text"),
        text("content.xml", "<x/>"),
        text(
          "meta.xml",
          `<office:document-meta xmlns:office="o" xmlns:meta="m" xmlns:dc="d"><office:meta><meta:initial-creator>Asha</meta:initial-creator><dc:creator>Ravi</dc:creator><meta:document-statistic meta:page-count="3"/></office:meta></office:document-meta>`,
        ),
      ]),
    );
    expect(odt.notes[0].detail).toBe("Asha, Ravi");
    expect(read(odt, "Pages")).toBe("3");
    const book = await open(
      "a.epub",
      await pack("a.epub", [
        text("mimetype", "application/epub+zip"),
        text(
          "META-INF/container.xml",
          `<container><rootfiles><rootfile full-path="OPS/book.opf"/></rootfiles></container>`,
        ),
        text(
          "OPS/book.opf",
          `<package xmlns:dc="d"><metadata><dc:title>Goa &amp; more</dc:title><dc:creator>Asha Naik</dc:creator><meta name="cover" content="c1"/></metadata><manifest><item id="c1" href="my%20cover.png" media-type="image/png"/></manifest></package>`,
        ),
        text("OPS/my cover.png", "picture"),
      ]),
    );
    expect(read(book, "Title")).toBe("Goa & more");
    expect(book.cover).toBe(`data:image/png;base64,${btoa("picture")}`);
  });

  it("reads Office files from before 2007", async () => {
    const set = Buffer.alloc(48 + 8 + 16 + 12 + 24);
    set.writeUInt32LE(48, 44);
    set.writeUInt32LE(2, 52);
    [1, 24, 4, 32].forEach((value, index) =>
      set.writeUInt32LE(value, 56 + index * 4),
    );
    set.writeUInt16LE(2, 72);
    set.writeUInt16LE(1251, 76);
    set.writeUInt16LE(30, 80);
    set.writeUInt32LE(5, 84);
    set.set([0xc0, 0xed, 0xed, 0xe0, 0], 88);
    expect(readPropertySet(set).get(4)).toBe("Анна");
    expect(readPropertySet(set.subarray(0, 60)).size).toBe(0);
    const container = CFB.utils.cfb_new();
    CFB.utils.cfb_add(container, "/WordDocument", new Uint8Array(5000));
    CFB.utils.cfb_add(container, "/\x05SummaryInformation", set);
    const bytes = CFB.write(container, { type: "array" }) as number[];
    const details = await open("a.doc", Uint8Array.from(bytes));
    expect(details.type).toBe("Word document (before 2007)");
    expect(read(details, "Author")).toBe("Анна");
  });

  it("sums up archives and texts", async () => {
    const zip = await open(
      "a.zip",
      await pack("a.zip", [text("a/run.exe", "MZ"), text("b.txt", "hello")]),
    );
    expect(read(zip, "Files")).toBe("2");
    expect(zip.notes[0].detail).toBe("a/run.exe");
    const list = await open("a.csv", "Name,City\r\nAsha,Pune");
    expect(read(list, "Lines")).toBe("2");
    expect(read(list, "Line endings")).toBe("Windows (CRLF)");
    const old = await open("a.txt", new Uint8Array([0x63, 0x61, 0x66, 0xe9]));
    expect(read(old, "Encoding")).toMatch(/older/);
  });

  it("copes with empty, unknown, damaged and misnamed files", async () => {
    expect((await open("a.bin")).type).toBe("Empty file");
    expect((await open("a", new Uint8Array([1, 0]))).next[0].slug).toBe(
      "hex-viewer",
    );
    const broken = await open("a.pdf", "%PDF-1.7 and no more");
    expect(broken.type).toBe("PDF document");
    const cut = await open(
      "a.mp4",
      new Uint8Array(box("ftyp", Buffer.from("isom\0\0\0\0"))),
    );
    expect(read(cut, "Content")).toBe("MP4 or QuickTime video");
    const wrong = await open("photo.jpg", "%PDF-1.7 and no more");
    expect(wrong.notes.at(-1)?.title).toBe("The name says .jpg");
  });
});

describe("tables and texts", () => {
  it("have a row for each file", async () => {
    const all = await listDetails({
      files: [new File(["a b"], "a.txt"), new File([], "b.bin")],
    });
    const [head, first, second] = toTable(all);
    expect(head.slice(0, 3)).toEqual(["File", "Content", "Size"]);
    expect(first[head.indexOf("Words")]).toBe("2");
    expect(second[head.indexOf("Words")]).toBe("");
    expect(toText(all[0])).toMatch(/^a\.txt\n\nFile\nContent: Plain text/);
  });

  it("tell labels with the same name apart", () => {
    const facts = [{ label: "Format", value: "x" }];
    const details: Details = {
      name: "a",
      type: "",
      notes: [],
      next: [],
      sections: [
        { title: "Picture", facts },
        { title: "Sound", facts },
      ],
    };
    expect(toTable([details])[0]).toEqual([
      "File",
      "Picture: Format",
      "Sound: Format",
    ]);
  });

  it("write lengths of time", () => {
    expect([1, 4.25, 187, 3765, 0, NaN].map(durationText)).toEqual([
      "1 second",
      "4.3 seconds",
      "3:07 minutes",
      "1:02:45 hours",
      "",
      "",
    ]);
  });
});

describe("readImageSize", () => {
  it("reads headers and ignores others", () => {
    const png = Buffer.alloc(40);
    png.set([0x89, 0x50, 0x4e, 0x47]);
    png.writeUInt32BE(640, 16);
    png.writeUInt32BE(480, 20);
    expect(readImageSize(png)).toEqual({ width: 640, height: 480 });
    const jpeg = Buffer.alloc(60);
    jpeg.set([0xff, 0xd8, 0xff, 0xe0, 0, 16]);
    jpeg.set([0xff, 0xc2, 0, 17, 8, 1, 0xe0, 2, 0x80], 20);
    expect(readImageSize(jpeg)).toEqual({ width: 640, height: 480 });
    const webp = Buffer.alloc(40);
    webp.write("RIFF");
    webp.write("WEBPVP8X", 8);
    webp.set([0x7f, 2, 0, 0xdf, 1, 0], 24);
    expect(readImageSize(webp)).toEqual({ width: 640, height: 480 });
    expect(readImageSize(Buffer.alloc(40))).toBeUndefined();
  });
});
