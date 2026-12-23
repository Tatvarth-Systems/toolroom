type Size = { width: number; height: number };

/** Finds the frame header of a JPEG, which holds the size. */
const jpegSize = (view: DataView): Size | undefined => {
  let at = 2;
  while (at + 9 < view.byteLength && view.getUint8(at) === 0xff) {
    const marker = view.getUint8(at + 1);
    // Frames have the numbers C0 to CF, except for three that mean something else.
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      ![0xc4, 0xc8, 0xcc].includes(marker)
    )
      return { height: view.getUint16(at + 5), width: view.getUint16(at + 7) };
    at += marker === 0xff ? 1 : 2 + view.getUint16(at + 2);
  }
  return undefined;
};

/** Reads the size of a WebP, which comes in three kinds. */
const webpSize = (view: DataView, kind: string): Size | undefined => {
  if (kind === "VP8X")
    return {
      width: (view.getUint32(24, true) & 0xffffff) + 1,
      height: (view.getUint32(26, true) >>> 8) + 1,
    };
  if (kind === "VP8L") {
    const bits = view.getUint32(21, true);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  return {
    width: view.getUint16(26, true) & 0x3fff,
    height: view.getUint16(28, true) & 0x3fff,
  };
};

/** Finds the largest size that a HEIC or AVIF file names; its tiles and previews are smaller. */
const heifSize = (view: DataView): Size | undefined => {
  let best: Size | undefined;
  const end = Math.min(view.byteLength, 1_000_000) - 16;
  for (let at = 0; at <= end; at += 1) {
    // The letters "ispe", then a version and two numbers.
    if (view.getUint32(at) !== 0x69737065) continue;
    const width = view.getUint32(at + 8);
    const height = view.getUint32(at + 12);
    if (!best || width * height > best.width * best.height)
      best = { width, height };
  }
  return best;
};

/** Reads the size of a picture in pixels from its header, as it is stored. */
export const readImageSize = (bytes: Uint8Array): Size | undefined => {
  if (bytes.length < 30) return undefined;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  /** Reads four letters. */
  const word = (at: number) =>
    String.fromCharCode(...bytes.subarray(at, at + 4));
  if (view.getUint16(0) === 0xffd8) return jpegSize(view);
  if (word(1).startsWith("PNG"))
    return { width: view.getUint32(16), height: view.getUint32(20) };
  if (word(0) === "GIF8")
    return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
  if (word(0).startsWith("BM"))
    return {
      width: Math.abs(view.getInt32(18, true)),
      // A negative height means that the rows are stored from the top.
      height: Math.abs(view.getInt32(22, true)),
    };
  if (word(0) === "RIFF" && word(8) === "WEBP") return webpSize(view, word(12));
  return word(4) === "ftyp" ? heifSize(view) : undefined;
};
