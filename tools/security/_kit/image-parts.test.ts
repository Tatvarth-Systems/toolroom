import { describe, expect, it } from "vitest";

import { concatBytes, utf8Encode } from "@/tools/developer/_kit/bytes";

import { cleanImage, readFormat, splitImage } from "./image-parts";
import { readReport } from "./image-report";

/** Turns a mix of texts, numbers and bytes into bytes. */
const bytes = (...parts: (string | number | Uint8Array)[]) =>
  concatBytes(
    ...parts.map((part) =>
      typeof part === "string"
        ? Uint8Array.from(part, (char) => char.charCodeAt(0))
        : typeof part === "number"
          ? Uint8Array.of(part)
          : part,
    ),
  );

/** Writes a number in 4 bytes. */
const u32 = (value: number, little = false) => {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value, little);
  return out;
};

/** Writes a number in 2 bytes. */
const u16 = (value: number) => Uint8Array.of(value >> 8, value & 255);

type Tag = [tag: number, type: number, count: number, data: Uint8Array];

/** Writes one directory of tags, with long values placed after it. */
const directory = (at: number, tags: Tag[], next = 0) => {
  let place = at + 2 + tags.length * 12 + 4;
  const long: Uint8Array[] = [];
  const entries = tags.map(([tag, type, count, data]) => {
    const value =
      data.length <= 4
        ? bytes(data, new Uint8Array(4 - data.length))
        : u32(place);
    if (data.length > 4) {
      long.push(data);
      place += data.length;
    }
    return bytes(u16(tag), u16(type), u32(count), value);
  });
  return bytes(u16(tags.length), ...entries, u32(next), ...long);
};

/** Writes a text value. */
const text = (tag: number, value: string): Tag => [
  tag,
  2,
  value.length + 1,
  bytes(value, 0),
];

/** Writes fractions. */
const ratios = (tag: number, ...values: [number, number][]): Tag => [
  tag,
  5,
  values.length,
  bytes(...values.flatMap(([a, b]) => [u32(a), u32(b)])),
];

const PREVIEW = bytes(0xff, 0xd8, 0xff, 0xd9);

/** Writes EXIF like a phone does, with a position in Pune and a preview. */
const makeExif = (orientation = 6) => {
  const gpsAt = 400;
  const exifAt = 250;
  const previewAt = 600;
  const main = directory(
    8,
    [
      text(0x010f, "Apple"),
      text(0x0110, "Phone 15"),
      [0x0112, 3, 1, u16(orientation)],
      [0x8769, 4, 1, u32(exifAt)],
      [0x8825, 4, 1, u32(gpsAt)],
    ],
    previewAt,
  );
  const exif = directory(exifAt, [
    ratios(0x829a, [1, 125]),
    text(0x9003, "2026:03:14 09:26:53"),
    text(0xa431, "SN-4417"),
  ]);
  const gps = directory(gpsAt, [
    text(1, "S"),
    ratios(2, [18, 1], [30, 1], [0, 1]),
    text(3, "E"),
    ratios(4, [73, 1], [51, 1], [0, 1]),
  ]);
  const second = directory(previewAt, [
    [0x0201, 4, 1, u32(700)],
    [0x0202, 4, 1, u32(PREVIEW.length)],
  ]);
  const out = new Uint8Array(710);
  out.set(bytes("MM", u16(42), u32(8)));
  out.set(main, 8);
  out.set(exif, exifAt);
  out.set(gps, gpsAt);
  out.set(second, previewAt);
  out.set(PREVIEW, 700);
  return out;
};

const XMP = `<rdf:Description xmp:CreatorTool="A &amp; B" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"><dc:creator><rdf:Seq><rdf:li>Asha</rdf:li><rdf:li>Ravi</rdf:li></rdf:Seq></dc:creator></rdf:Description>`;

/** Writes a JPEG segment. */
const segment = (marker: number, ...body: (string | number | Uint8Array)[]) => {
  const data = bytes(...body);
  return bytes(0xff, marker, u16(data.length + 2), data);
};

const SCAN = bytes(segment(0xda, 1, 2, 3), 9, 0xff, 0, 7, 0xff, 0xd0, 5);
const TABLE = segment(0xdb, 1, 2, 3, 4);
const JFIF = segment(0xe0, "JFIF\0", 1, 2, 1, 0, 72, 0, 72, 0, 0);
const COLOR = segment(0xe2, "ICC_PROFILE\0", 1, 1, "profile");
const ADOBE = segment(0xee, "Adobe", 0, 100, 0, 0, 0, 0, 2);
const END = bytes(0xff, 0xd9);

/** Writes a JPEG with every kind of extra data. */
const makeJpeg = (exif = makeExif()) =>
  bytes(
    bytes(0xff, 0xd8),
    JFIF,
    segment(0xe1, "Exif\0\0", exif),
    segment(0xe1, "http://ns.adobe.com/xap/1.0/\0", XMP),
    COLOR,
    segment(
      0xed,
      ...["Photoshop 3.0\0", "8BIM", 4, 4, 0, 0, u32(13)],
      ...[0x1c, 2, 120, u16(8), "At home!"],
    ),
    segment(0xeb, "JP jumb c2pa"),
    segment(0xe5, "maker"),
    ADOBE,
    segment(0xfe, "a comment"),
    TABLE,
    SCAN,
    TABLE,
    SCAN,
    END,
    bytes(u32(20), "ftypmp42 and a video"),
  );

/** Returns the bytes as text, to look for leftovers. */
const asText = (data: Uint8Array) => new TextDecoder("latin1").decode(data);
const PRIVATE = /Apple|SN-4417|Asha|2026|At home|comment|maker|c2pa|ftypmp42/;

/** Cleans a file from its bytes. */
const clean = (data: Uint8Array) => cleanImage(splitImage(data));

describe("JPEG", () => {
  it("reports what the photo gives away", async () => {
    const report = await readReport(makeJpeg());
    const found = Object.fromEntries(
      report.findings.map(({ kind, detail }) => [kind, detail]),
    );
    expect(found.location).toBe("-18.50000, 73.85000");
    expect(found.time).toBe("2026-03-14 09:26:53");
    expect(found.device).toBe("Apple Phone 15, serial number SN-4417");
    expect(found.people).toBe("Asha, Ravi");
    expect(found.software).toBe("A & B");
    expect(found.ai).toContain("made with AI");
    expect(found.text).toBe("At home!, a comment");
    expect(found.extra).toContain("video");
    expect(found.credentials).toBeTruthy();
    expect(report.preview).toEqual(PREVIEW);
    expect(report.fields).toContainEqual({
      group: "Camera",
      label: "Exposure time",
      value: "1/125 s",
    });
  });

  it("keeps the picture, its colours and which way is up, and nothing else", async () => {
    const result = clean(makeJpeg());
    const turn = result.subarray(20, 20 + 36);
    expect(asText(turn)).toContain("Exif");
    expect(
      bytes(result.subarray(0, 20), result.subarray(20 + turn.length)),
    ).toEqual(
      bytes(0xff, 0xd8, JFIF, COLOR, ADOBE, TABLE, SCAN, TABLE, SCAN, END),
    );
    expect(asText(result)).not.toMatch(PRIVATE);
    expect((await readReport(result)).findings).toEqual([]);
    expect(clean(result)).toEqual(result);
  });

  it("adds no EXIF when the picture is upright", () => {
    expect(asText(clean(makeJpeg(makeExif(1))))).not.toContain("Exif");
  });
});

/** Writes a PNG chunk with an empty checksum, which the reader doesn't look at. */
const chunk = (name: string, ...body: (string | number | Uint8Array)[]) => {
  const data = bytes(...body);
  return bytes(u32(data.length), name, data, u32(0));
};

it("cleans a PNG and reads the prompt of an AI generator", async () => {
  const head = bytes("\x89PNG\r\n\x1a\n");
  const picture = [chunk("IDAT", 1, 2, 3), chunk("IEND")];
  const file = bytes(
    head,
    chunk("IHDR", new Uint8Array(13)),
    chunk("gAMA", u32(45455)),
    chunk("tEXt", "parameters\0Asha as a cat"),
    chunk("iTXt", "XML:com.adobe.xmp\0", 0, 0, 0, 0, XMP),
    chunk("caBX", "c2pa"),
    chunk("tIME", 7, 234, 3, 14, 9, 26, 53),
    chunk("prVt", "maker"),
    ...picture,
    "ftypmp42",
  );
  const { findings, fields } = await readReport(file);
  expect(findings.map(({ kind }) => kind)).toContain("ai");
  expect(fields).toContainEqual({
    group: "Text notes",
    label: "Last changed (UTC)",
    value: "2026-03-14 09:26",
  });
  expect(clean(file)).toEqual(
    bytes(
      head,
      chunk("IHDR", new Uint8Array(13)),
      chunk("gAMA", u32(45455)),
      ...picture,
    ),
  );
});

it("cleans a WebP and corrects its header", async () => {
  /** Writes a WebP chunk. */
  const riff = (name: string, data: Uint8Array) =>
    bytes(name, u32(data.length, true), data, new Uint8Array(data.length % 2));
  /** Writes a WebP file. */
  const webp = (...chunks: Uint8Array[]) => {
    const body = bytes("WEBP", ...chunks);
    return bytes("RIFF", u32(body.length, true), body);
  };
  const picture = riff("VP8 ", bytes(1, 2, 3));
  /** Writes the extended header with its flags. */
  const header = (flags: number) =>
    riff("VP8X", bytes(flags, new Uint8Array(9)));
  const file = webp(
    header(0x2c),
    riff("ICCP", bytes("color")),
    picture,
    riff("EXIF", makeExif(1)),
    riff("XMP ", bytes(XMP)),
  );
  expect((await readReport(file)).location).toBeDefined();
  expect(clean(file)).toEqual(
    webp(header(0x20), riff("ICCP", bytes("color")), picture),
  );
});

it("empties the hidden data of a HEIC without moving anything", async () => {
  /** Writes a box. */
  const box = (type: string, ...body: (string | number | Uint8Array)[]) => {
    const data = bytes(...body);
    return bytes(u32(data.length + 8), type, data);
  };
  const exif = bytes(u32(6), "Exif\0\0", makeExif());
  const xmp = bytes(XMP);
  const picture = bytes(1, 2, 3, 4);
  /** Writes the file for given places, which are only known once it is written. */
  const build = (at: number) => {
    /** Writes the place of one item. */
    const place = (id: number, start: number, length: number) =>
      bytes(u16(id), u16(0), u16(1), u32(start), u32(length));
    return bytes(
      box("ftyp", "heic", u32(0), "mif1heic"),
      box(
        "meta",
        u32(0),
        box(
          "iinf",
          ...[u32(0), u16(3)],
          box("infe", 2, 0, 0, 0, u16(1), u16(0), "hvc1\0"),
          box("infe", 2, 0, 0, 0, u16(2), u16(0), "Exif\0"),
          box(
            "infe",
            2,
            0,
            0,
            0,
            u16(3),
            u16(0),
            "mime\0application/rdf+xml\0",
          ),
        ),
        box(
          "iloc",
          ...[u32(0), 0x44, 0, u16(3)],
          place(1, at, 4),
          place(2, at + 4, exif.length),
          place(3, at + 4 + exif.length, xmp.length),
        ),
      ),
      box("mdat", picture, exif, xmp),
      box("mpvd", "ftypmp42 and a video"),
    );
  };
  const at = asText(build(0)).indexOf("mdat") + 4;
  const file = build(at);
  const report = await readReport(file);
  expect(report.format).toBe("HEIC");
  expect(report.findings.map(({ kind }) => kind)).toEqual(
    expect.arrayContaining(["location", "people", "ai", "extra"]),
  );
  const result = clean(file);
  expect(asText(result)).not.toMatch(PRIVATE);
  expect(result.subarray(0, at + 4)).toEqual(file.subarray(0, at + 4));
  expect(result).toHaveLength(file.length - 28);
  expect((await readReport(result)).findings).toEqual([]);
});

describe("damaged and foreign files", () => {
  it("are refused with a sentence", async () => {
    await expect(readReport(bytes("hello"))).rejects.toThrow("isn't a JPEG");
    await expect(readReport(new Uint8Array())).rejects.toThrow("isn't a JPEG");
    expect(readFormat(bytes("GIF89a"))).toBeUndefined();
  });

  it("never crash the reader, wherever they are cut or changed", async () => {
    const file = makeJpeg();
    for (let cut = 3; cut < file.length; cut += 7)
      await readReport(file.slice(0, cut)).catch((error: Error) =>
        expect(error.message).toContain("damaged"),
      );
    for (let at = 3; at < file.length; at += 5) {
      const changed = file.slice();
      changed[at] ^= 0xff;
      await readReport(changed).catch((error: Error) =>
        expect(error.message).toContain("damaged"),
      );
    }
  });
});

it("reads text notes in any script", async () => {
  const note = chunk("iTXt", "Title\0", 0, 0, 0, 0, utf8Encode("नमस्ते"));
  const file = bytes("\x89PNG\r\n\x1a\n", note, chunk("IDAT"), chunk("IEND"));
  expect((await readReport(file)).fields[0].value).toBe("नमस्ते");
});
