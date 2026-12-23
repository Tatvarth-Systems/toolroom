import { crc32 } from "@/tools/data/_table/zip";

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** Joins pieces of bytes. */
const join = (parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const all = new Uint8Array(
    parts.reduce((sum, { length }) => sum + length, 0),
  );
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};

/** Writes one block of a PNG file with its length and checksum. */
const chunk = (type: string, data: Uint8Array): Uint8Array => {
  const body = join([new TextEncoder().encode(type), data]);
  const block = new Uint8Array(body.length + 8);
  const view = new DataView(block.buffer);
  view.setUint32(0, data.length);
  block.set(body, 4);
  view.setUint32(body.length + 4, crc32(body));
  return block;
};

/** Compresses bytes the way PNG expects. */
const deflate = async (bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> =>
  new Uint8Array(
    await new Response(
      new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate")),
    ).arrayBuffer(),
  );

/**
 * Writes a PNG that has no channel for transparency at all. Browsers may add
 * one even to solid pictures, and App Store icons should not have it.
 */
export const solidPng = async (
  pixels: ArrayLike<number>,
  width: number,
  height: number,
): Promise<Uint8Array<ArrayBuffer>> => {
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 2], 8); // 8 bits per channel, red, green and blue

  // Each row starts with 2: values are the difference from the row above, which compresses well.
  const row = width * 3 + 1;
  const rows = new Uint8Array(row * height);
  for (let y = 0; y < height; y += 1) {
    rows[y * row] = 2;
    for (let x = 0; x < width; x += 1)
      for (let c = 0; c < 3; c += 1) {
        const from = (y * width + x) * 4 + c;
        rows[y * row + 1 + x * 3 + c] =
          pixels[from] - (y ? pixels[from - width * 4] : 0);
      }
  }
  return join([
    new Uint8Array(SIGNATURE),
    chunk("IHDR", header),
    chunk("IDAT", await deflate(rows)),
    chunk("IEND", new Uint8Array()),
  ]);
};

/** Packs PNG pictures into one ICO file. */
export const icoFile = (
  images: readonly { size: number; data: Uint8Array }[],
): Uint8Array<ArrayBuffer> => {
  const header = new Uint8Array(6 + images.length * 16);
  const view = new DataView(header.buffer);
  view.setUint16(2, 1, true); // an icon, not a cursor
  view.setUint16(4, images.length, true);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const at = 6 + index * 16;
    // One byte per side, where 0 stands for 256.
    header[at] = size % 256;
    header[at + 1] = size % 256;
    view.setUint16(at + 4, 1, true);
    view.setUint16(at + 6, 32, true);
    view.setUint32(at + 8, data.length, true);
    view.setUint32(at + 12, offset, true);
    offset += data.length;
  });
  return join([header, ...images.map(({ data }) => data)]);
};

/**
 * Returns how far the visible part of a picture reaches from its center. 1 is
 * the middle of its longer side, and about 1.41 the corner of a full square.
 */
export const reachOf = (
  pixels: ArrayLike<number>,
  width: number,
  height: number,
): number => {
  let reach = 0;
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1)
      if (pixels[(y * width + x) * 4 + 3] > 24)
        reach = Math.max(
          reach,
          Math.hypot(
            Math.max(width / 2 - x, x + 1 - width / 2),
            Math.max(height / 2 - y, y + 1 - height / 2),
          ),
        );
  return reach / (Math.max(width, height) / 2);
};
