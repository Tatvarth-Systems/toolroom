import { crc32 } from "@/tools/data/_table/zip";

/** Writes dots per inch into the header of a JPEG that starts with a JFIF part, as browsers make them. */
const setJpegDpi = (
  bytes: Uint8Array<ArrayBuffer>,
  dpi: number,
): Uint8Array<ArrayBuffer> => {
  const isJfif =
    bytes[2] === 0xff &&
    bytes[3] === 0xe0 &&
    bytes[6] === 0x4a &&
    bytes[7] === 0x46;
  if (!isJfif) return bytes;
  // Unit 1 stands for inches, followed by the density across and down.
  bytes.set([1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255], 13);
  return bytes;
};

/** Where the first chunk of a PNG ends: 8 bytes of signature and 25 of header. */
const PNG_HEAD = 33;

/** Adds the chunk with the pixel density to a PNG. */
const setPngDpi = (
  bytes: Uint8Array<ArrayBuffer>,
  dpi: number,
): Uint8Array<ArrayBuffer> => {
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  const perMeter = Math.round(dpi / 0.0254);
  view.setUint32(0, 9);
  chunk.set(new TextEncoder().encode("pHYs"), 4);
  view.setUint32(8, perMeter);
  view.setUint32(12, perMeter);
  chunk[16] = 1;
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  const result = new Uint8Array(bytes.length + chunk.length);
  result.set(bytes.subarray(0, PNG_HEAD));
  result.set(chunk, PNG_HEAD);
  result.set(bytes.subarray(PNG_HEAD), PNG_HEAD + chunk.length);
  return result;
};

/** Notes in a picture how many dots make an inch, so that it prints at the size it had on the page. */
export const setDpi = (
  bytes: Uint8Array<ArrayBuffer>,
  dpi: number,
): Uint8Array<ArrayBuffer> => {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return setJpegDpi(bytes, dpi);
  return bytes[0] === 0x89 ? setPngDpi(bytes, dpi) : bytes;
};
