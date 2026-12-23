/** Eight lookup tables for CRC-32, which allow reading eight bytes at a time. */
const TABLES = (() => {
  const tables = Array.from({ length: 8 }, () => new Uint32Array(256));
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tables[0][n] = c >>> 0;
  }
  for (let n = 0; n < 256; n += 1)
    for (let t = 1; t < 8; t += 1) {
      const before = tables[t - 1][n];
      tables[t][n] = tables[0][before & 0xff] ^ (before >>> 8);
    }
  return tables;
})();

/** Continues a CRC-32 checksum with more bytes. Start with 0. */
export const updateCrc = (crc: number, bytes: Uint8Array): number => {
  const [t0, t1, t2, t3, t4, t5, t6, t7] = TABLES;
  let c = ~crc;
  let i = 0;
  for (const end = bytes.length - 7; i < end; i += 8) {
    c ^=
      bytes[i] |
      (bytes[i + 1] << 8) |
      (bytes[i + 2] << 16) |
      (bytes[i + 3] << 24);
    c =
      t7[c & 0xff] ^
      t6[(c >>> 8) & 0xff] ^
      t5[(c >>> 16) & 0xff] ^
      t4[c >>> 24] ^
      t3[bytes[i + 4]] ^
      t2[bytes[i + 5]] ^
      t1[bytes[i + 6]] ^
      t0[bytes[i + 7]];
  }
  for (; i < bytes.length; i += 1) c = t0[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return ~c >>> 0;
};

/** A stream that throws its data away and keeps only the checksum. */
export const crcStream = (): {
  stream: WritableStream<Uint8Array>;
  value: () => number;
} => {
  let crc = 0;
  return {
    stream: new WritableStream<Uint8Array>({
      write: (chunk) => {
        crc = updateCrc(crc, chunk);
      },
    }),
    value: () => crc,
  };
};
