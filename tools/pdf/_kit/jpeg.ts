/** What the header of a JPEG says. */
export type JpegHeader = { width: number; height: number; components: number };

/** Walks over the parts of a JPEG that come before the picture data. */
const walkParts = (
  data: Uint8Array,
  visit: (marker: number, start: number, end: number) => boolean | void,
): void => {
  let at = 2;
  while (at + 4 <= data.length) {
    if (data[at] !== 0xff) return;
    const marker = data[at + 1];
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    const end = at + 2 + ((data[at + 2] << 8) | data[at + 3]);
    if (visit(marker, at, end) || marker === 0xda) return;
    at = end;
  }
};

/** Reads the size and the number of color channels of a JPEG, or gives undefined for anything else. */
export const readJpegHeader = (data: Uint8Array): JpegHeader | undefined => {
  if (data[0] !== 0xff || data[1] !== 0xd8) return undefined;
  let header: JpegHeader | undefined;
  walkParts(data, (marker, start) => {
    // C4, C8 and CC lie in the same range but describe tables.
    if (marker < 0xc0 || marker > 0xcf || [0xc4, 0xc8, 0xcc].includes(marker))
      return false;
    header = {
      height: (data[start + 5] << 8) | data[start + 6],
      width: (data[start + 7] << 8) | data[start + 8],
      components: data[start + 9],
    };
    return true;
  });
  return header;
};

/** Takes out camera data and color profiles, which PDF viewers ignore but browsers act on. */
export const stripJpeg = (data: Uint8Array): Uint8Array<ArrayBuffer> => {
  const parts: Uint8Array[] = [data.subarray(0, 2)];
  let rest = 2;
  walkParts(data, (marker, start, end) => {
    const isExtra = (marker >= 0xe1 && marker <= 0xed) || marker === 0xfe;
    if (!isExtra) parts.push(data.subarray(start, end));
    rest = end;
  });
  parts.push(data.subarray(rest));
  const result = new Uint8Array(
    parts.reduce((sum, part) => sum + part.length, 0),
  );
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    at += part.length;
  }
  return result;
};

/** Order in which JPEG stores the 64 values of a block. */
const ZIGZAG = [
  0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40,
  48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29,
  22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54,
  47, 55, 62, 63,
];

/** Brightness table from annex K of the JPEG standard, in reading order. */
const LUMINANCE = [
  16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16,
  24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109,
  103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101,
  72, 92, 95, 98, 112, 100, 103, 99,
];

/** Code lengths and values of the standard Huffman tables for brightness. */
const DC_COUNTS = [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
const DC_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const AC_COUNTS = [0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 125];
const AC_VALUES = [
  0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06, 0x13,
  0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08, 0x23, 0x42,
  0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a,
  0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x34, 0x35,
  0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a,
  0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67,
  0x68, 0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84,
  0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98,
  0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3,
  0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7,
  0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1,
  0xe2, 0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4,
  0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa,
];

/** Gives each value its code and code length, indexed by value. */
const buildCodes = (counts: readonly number[], values: readonly number[]) => {
  const codes = new Uint16Array(256);
  const lengths = new Uint8Array(256);
  let code = 0;
  let next = 0;
  counts.forEach((count, index) => {
    for (let step = 0; step < count; step += 1) {
      codes[values[next]] = code++;
      lengths[values[next++]] = index + 1;
    }
    code <<= 1;
  });
  return { codes, lengths };
};

const DC = buildCodes(DC_COUNTS, DC_VALUES);
const AC = buildCodes(AC_COUNTS, AC_VALUES);

/** Factors that the fast transform below leaves in its results. */
const AAN = [
  1, 1.387039845, 1.306562965, 1.175875602, 1, 0.785694958, 0.5411961,
  0.275899379,
];

/** Runs the fast cosine transform of Arai, Agui and Nakajima over eight values, `step` apart. */
const transform = (block: Float32Array, at: number, step: number): void => {
  const v = (index: number) => block[at + index * step];
  const [s07, d07] = [v(0) + v(7), v(0) - v(7)];
  const [s16, d16] = [v(1) + v(6), v(1) - v(6)];
  const [s25, d25] = [v(2) + v(5), v(2) - v(5)];
  const [s34, d34] = [v(3) + v(4), v(3) - v(4)];
  const [e0, e3] = [s07 + s34, s07 - s34];
  const [e1, e2] = [s16 + s25, s16 - s25];
  const z1 = (e2 + e3) * 0.707106781;
  block[at] = e0 + e1;
  block[at + 4 * step] = e0 - e1;
  block[at + 2 * step] = e3 + z1;
  block[at + 6 * step] = e3 - z1;
  const [o0, o1, o2] = [d34 + d25, d25 + d16, d16 + d07];
  const z5 = (o0 - o2) * 0.382683433;
  const z2 = 0.5411961 * o0 + z5;
  const z4 = 1.306562965 * o2 + z5;
  const z3 = o1 * 0.707106781;
  const [z11, z13] = [d07 + z3, d07 - z3];
  block[at + 5 * step] = z13 + z2;
  block[at + 3 * step] = z13 - z2;
  block[at + step] = z11 + z4;
  block[at + 7 * step] = z11 - z4;
};

/** Collects bytes in a buffer that grows. */
const createWriter = (guess: number) => {
  let buffer = new Uint8Array(Math.max(1024, guess));
  let size = 0;
  let bits = 0;
  let held = 0;
  /** Adds one byte. */
  const byte = (value: number) => {
    if (size === buffer.length) {
      const larger = new Uint8Array(buffer.length * 2);
      larger.set(buffer);
      buffer = larger;
    }
    buffer[size++] = value;
  };
  /** Adds some bits, with the extra zero that JPEG wants after a full byte of ones. */
  const put = (value: number, length: number) => {
    for (let index = length - 1; index >= 0; index -= 1) {
      bits = (bits << 1) | ((value >> index) & 1);
      held += 1;
      if (held < 8) continue;
      byte(bits);
      if (bits === 0xff) byte(0);
      bits = 0;
      held = 0;
    }
  };
  return {
    bytes: (values: readonly number[]) => values.forEach(byte),
    put,
    finish: (): Uint8Array<ArrayBuffer> => {
      if (held) put(0x7f, 8 - held);
      byte(0xff);
      byte(0xd9);
      return buffer.slice(0, size);
    },
  };
};

/** Writes a gray picture as a JPEG with a single channel, which browsers can't do. Quality runs from 0 to 1. */
export const encodeGrayJpeg = (
  gray: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  quality: number,
): Uint8Array<ArrayBuffer> => {
  const percent = Math.min(100, Math.max(1, Math.round(quality * 100)));
  const scale = percent < 50 ? 5000 / percent : 200 - percent * 2;
  const table = LUMINANCE.map((value) =>
    Math.min(255, Math.max(1, Math.floor((value * scale + 50) / 100))),
  );
  const factors = Float32Array.from(
    table,
    (value, index) => 1 / (value * AAN[index >> 3] * AAN[index & 7] * 8),
  );
  const writer = createWriter((width * height) >> 3);
  /** Splits a number into two bytes. */
  const two = (value: number) => [value >> 8, value & 255];
  writer.bytes([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0]);
  writer.bytes([1, 1, 0, 0, 1, 0, 1, 0, 0]);
  writer.bytes([0xff, 0xdb, 0, 67, 0, ...ZIGZAG.map((index) => table[index])]);
  writer.bytes([0xff, 0xc0, 0, 11, 8, ...two(height), ...two(width)]);
  writer.bytes([1, 1, 0x11, 0]);
  writer.bytes([0xff, 0xc4, ...two(19 + DC_VALUES.length), 0x00]);
  writer.bytes([...DC_COUNTS, ...DC_VALUES]);
  writer.bytes([0xff, 0xc4, ...two(19 + AC_VALUES.length), 0x10]);
  writer.bytes([...AC_COUNTS, ...AC_VALUES]);
  writer.bytes([0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0]);

  /** Writes a value as its length class and its bits. */
  const putValue = (value: number, run: number, codes: typeof DC) => {
    const size = 32 - Math.clz32(Math.abs(value));
    const symbol = (run << 4) | size;
    writer.put(codes.codes[symbol], codes.lengths[symbol]);
    if (size) writer.put(value < 0 ? value + (1 << size) - 1 : value, size);
  };

  const block = new Float32Array(64);
  const coded = new Int32Array(64);
  let previous = 0;
  for (let top = 0; top < height; top += 8)
    for (let left = 0; left < width; left += 8) {
      for (let y = 0; y < 8; y += 1) {
        // Blocks over the edge repeat the last row and column.
        const row = Math.min(top + y, height - 1) * width;
        for (let x = 0; x < 8; x += 1)
          block[y * 8 + x] = gray[row + Math.min(left + x, width - 1)] - 128;
      }
      for (let index = 0; index < 8; index += 1) transform(block, index * 8, 1);
      for (let index = 0; index < 8; index += 1) transform(block, index, 8);
      let last = 0;
      for (let index = 0; index < 64; index += 1) {
        const from = ZIGZAG[index];
        coded[index] = Math.round(block[from] * factors[from]);
        if (coded[index]) last = index;
      }
      putValue(coded[0] - previous, 0, DC);
      previous = coded[0];
      let run = 0;
      for (let index = 1; index <= last; index += 1) {
        if (!coded[index]) {
          run += 1;
          continue;
        }
        for (; run > 15; run -= 16)
          writer.put(AC.codes[0xf0], AC.lengths[0xf0]);
        putValue(coded[index], run, AC);
        run = 0;
      }
      if (last < 63) writer.put(AC.codes[0], AC.lengths[0]);
    }
  return writer.finish();
};
