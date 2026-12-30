import { updateCrc } from "@/tools/files/_kit/crc";
import { Problem } from "@/tools/files/_kit/problems";
import type { MadeFile, Report } from "@/tools/files/_kit/types";

import { SMALLEST, type DummyInput, type DummyKind } from "./logic";

/** Pictures of 32 × 32 pixels that everything else is added to. */
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAK0lEQVR42mM4cekOTRHDqAWjFoxaMGrBqAWjFoxaMGrBqAWjFoxaMFQsAAC7cNiIj0zOkQAAAABJRU5ErkJggg==";
const JPG =
  "/9j/4AAQSkZJRgABAQAASABIAAD/wAARCAAgACADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwAGBgYGBgYKBgYKDgoKCg4SDg4ODhIXEhISEhIXHBcXFxcXFxwcHBwcHBwcIiIiIiIiJycnJycsLCwsLCwsLCws/9sAQwEHBwcLCgsTCgoTLh8aHy4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4u/90ABAAC/9oADAMBAAIRAxEAPwD2uiiiugwCiiigD//Q9roooroMAooooA//2Q==";

/** Filling is made once and then repeated, so that a file of gigabytes needs hardly any memory. */
const BLOCK = 4 * 1024 * 1024;
const encoder = new TextEncoder();

type Bytes = Uint8Array<ArrayBuffer>;

/** Decodes Base64. */
const decode = (text: string): Bytes =>
  Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

/** Writes a number in several bytes, the largest first. */
const big = (value: number, count: number): number[] =>
  Array.from(
    { length: count },
    (_, index) => Math.floor(value / 256 ** (count - 1 - index)) % 256,
  );

/** Writes a number in several bytes, the smallest first. */
const small = (value: number, count: number): number[] =>
  big(value, count).reverse();

/** Makes a block of random bytes, which can't be compressed. */
const randomBlock = (): Bytes => {
  const block = new Uint8Array(BLOCK);
  // Browsers give at most 65,536 random bytes at a time.
  for (let at = 0; at < BLOCK; at += 65_536)
    crypto.getRandomValues(block.subarray(at, at + 65_536));
  return block;
};

/** Repeats a block until a size is reached. */
const repeat = (block: Bytes, size: number): Blob => {
  const whole = new Blob([block]);
  return new Blob([
    ...Array<Blob>(Math.floor(size / block.length)).fill(whole),
    whole.slice(0, size % block.length),
  ]);
};

/** Makes lines of 64 characters, so that a text file can be opened by every editor. */
const textBlock = (): Bytes =>
  encoder.encode(
    "This line is filling for a test file and has 64 characters ....\n".repeat(
      1024,
    ),
  );

/** Builds a chunk of a PNG that programs skip when they don't know it. */
const pngChunk = (body: Bytes): Blob => {
  // The small letters say that it may be ignored and copied.
  const name = encoder.encode("teSt");
  const crc = updateCrc(updateCrc(0, name), body);
  return new Blob([
    Uint8Array.from(big(body.length, 4)),
    name,
    body,
    Uint8Array.from(big(crc, 4)),
  ]);
};

/** Makes a picture larger with chunks that aren't shown. */
const makePng = (size: number, block: Bytes): Blob => {
  const picture = decode(PNG);
  const end = picture.length - 12;
  const extra = size - picture.length;
  const parts: Blob[] = [];
  const full = extra > BLOCK * 2 ? pngChunk(block) : undefined;
  let left = extra;
  // The last chunk needs 12 bytes for itself, so it takes at least that.
  for (; full && left >= full.size + 12; left -= full.size) parts.push(full);
  while (left > 0) {
    const most = Math.min(left - 12, BLOCK);
    const body =
      left - 12 - most > 0 && left - 12 - most < 12 ? most - 12 : most;
    parts.push(pngChunk(block.slice(0, body)));
    left -= body + 12;
  }
  return new Blob([picture.slice(0, end), ...parts, picture.slice(end)]);
};

/** Makes a photo larger with comments, which every program skips. */
const makeJpg = (size: number, block: Bytes): Blob => {
  const picture = decode(JPG);
  /** Builds a comment of this size, with the four bytes it needs for itself. */
  const comment = (whole: number): Blob =>
    new Blob([
      Uint8Array.from([0xff, 0xfe, ...big(whole - 2, 2)]),
      block.slice(0, whole - 4),
    ]);
  const most = 65_000;
  const full = comment(most);
  const parts: Blob[] = [];
  let left = size - picture.length;
  for (; left >= most + 4; left -= most) parts.push(full);
  // What remains fits into one or two comments.
  if (left > 65_537) {
    parts.push(comment(left - 1000));
    left = 1000;
  }
  if (left) parts.push(comment(left));
  return new Blob([picture.slice(0, 2), ...parts, picture.slice(2)]);
};

/** Builds a PDF of one page that says what it is, with filling that no page uses. */
const makePdf = (size: number, block: Bytes, label: string): Blob => {
  const text = `BT /F1 24 Tf 72 740 Td (Test file) Tj 0 -32 Td /F1 14 Tf (${label}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let head = "%PDF-1.4\n";
  const places: number[] = [];
  /** Writes a number with ten digits, so that its length never changes. */
  const ten = (value: number) => String(value).padStart(10, "0");
  objects.forEach((object, index) => {
    places.push(head.length);
    head += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  places.push(head.length);
  /** Writes everything around the filling. */
  const around = (length: number): [string, string] => {
    const before = `${head}6 0 obj\n<< /Length ${ten(length)} >>\nstream\n`;
    const after = "\nendstream\nendobj\n";
    const table = [
      `xref\n0 ${places.length + 1}\n0000000000 65535 f \n`,
      ...places.map((place) => `${ten(place)} 00000 n \n`),
      `trailer\n<< /Size ${places.length + 1} /Root 1 0 R >>\nstartxref\n${ten(before.length + length + after.length)}\n%%EOF\n`,
    ].join("");
    return [before, after + table];
  };
  const length = size - around(0).join("").length;
  const [before, after] = around(length);
  return new Blob([before, repeat(block, length), after]);
};

/** Builds a ZIP with one uncompressed file. */
const makeZip = (size: number, block: Bytes, report: Report): Blob => {
  const name = encoder.encode("filling.bin");
  const length = size - 30 - 46 - 22 - name.length * 2;
  let crc = 0;
  for (let done = 0; done < length; done += BLOCK) {
    crc = updateCrc(crc, block.subarray(0, Math.min(BLOCK, length - done)));
    report(done, length);
  }
  // Version 1.0, no flags, stored, 1 January 2026.
  const facts = [
    ...[10, 0, 0, 0, 0, 0, 0, 0, 0x21, 0x5c],
    ...small(crc, 4),
    ...small(length, 4),
    ...small(length, 4),
    ...small(name.length, 2),
    ...[0, 0],
  ];
  const directory = 30 + name.length + length;
  return new Blob([
    Uint8Array.from([0x50, 0x4b, 3, 4, ...facts]),
    name,
    repeat(block, length),
    Uint8Array.from([0x50, 0x4b, 1, 2, 10, 0, ...facts]),
    new Uint8Array(14),
    name,
    Uint8Array.from([
      ...[0x50, 0x4b, 5, 6, 0, 0, 0, 0, 1, 0, 1, 0],
      ...small(46 + name.length, 4),
      ...small(directory, 4),
      ...[0, 0],
    ]),
  ]);
};

/** Makes one file with exactly this many bytes. */
export const makeDummy = (
  kind: DummyKind,
  size: number,
  block: Bytes,
  report: Report = () => undefined,
): Blob => {
  if (size < SMALLEST[kind])
    throw new Problem(
      `A working file of this kind needs at least ${SMALLEST[kind].toLocaleString("en-US")} bytes.`,
    );
  if (kind === "txt") return repeat(textBlock(), size);
  if (kind === "png") return makePng(size, block);
  if (kind === "jpg") return makeJpg(size, block);
  if (kind === "pdf")
    return makePdf(size, block, `${size.toLocaleString("en-US")} bytes`);
  if (kind === "zip") return makeZip(size, block, report);
  return repeat(block, size);
};

/** Makes files of exact sizes. */
export const makeDummies = async (
  { kind, files, zeros }: DummyInput,
  report?: Report,
): Promise<MadeFile[]> => {
  // Pictures and archives always get random filling, since many services compress what they receive.
  const block = kind === "bin" && zeros ? new Uint8Array(BLOCK) : randomBlock();
  return files.map(({ name, size }) => ({
    name,
    data: makeDummy(kind, size, block, report),
  }));
};
