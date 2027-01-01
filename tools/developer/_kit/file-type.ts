export type FileType = { mime: string; extension: string; name: string };

type Signature = FileType & { offset?: number; hex: string };

const SIGNATURES: readonly Signature[] = [
  {
    mime: "image/png",
    extension: "png",
    name: "PNG image",
    hex: "89504e470d0a1a0a",
  },
  { mime: "image/jpeg", extension: "jpg", name: "JPEG image", hex: "ffd8ff" },
  { mime: "image/gif", extension: "gif", name: "GIF image", hex: "47494638" },
  {
    mime: "image/webp",
    extension: "webp",
    name: "WebP image",
    hex: "57454250",
    offset: 8,
  },
  {
    mime: "image/avif",
    extension: "avif",
    name: "AVIF image",
    hex: "6674797061766966",
    offset: 4,
  },
  { mime: "image/bmp", extension: "bmp", name: "BMP image", hex: "424d" },
  { mime: "image/x-icon", extension: "ico", name: "ICO icon", hex: "00000100" },
  {
    mime: "application/pdf",
    extension: "pdf",
    name: "PDF document",
    hex: "255044462d",
  },
  {
    mime: "application/zip",
    extension: "zip",
    name: "ZIP archive (also used by .docx, .xlsx and .jar)",
    hex: "504b0304",
  },
  {
    mime: "application/gzip",
    extension: "gz",
    name: "Gzip archive",
    hex: "1f8b",
  },
  {
    mime: "application/wasm",
    extension: "wasm",
    name: "WebAssembly module",
    hex: "0061736d",
  },
  {
    mime: "font/woff2",
    extension: "woff2",
    name: "WOFF2 font",
    hex: "774f4632",
  },
  { mime: "font/woff", extension: "woff", name: "WOFF font", hex: "774f4646" },
  { mime: "audio/mpeg", extension: "mp3", name: "MP3 audio", hex: "494433" },
  {
    mime: "audio/wav",
    extension: "wav",
    name: "WAV audio",
    hex: "57415645",
    offset: 8,
  },
  { mime: "audio/ogg", extension: "ogg", name: "Ogg audio", hex: "4f676753" },
  {
    mime: "video/mp4",
    extension: "mp4",
    name: "MP4 video",
    hex: "66747970",
    offset: 4,
  },
  {
    mime: "video/webm",
    extension: "webm",
    name: "WebM or Matroska video",
    hex: "1a45dfa3",
  },
];

/** Returns whether the bytes contain a hex signature at an offset. */
const matches = (bytes: Uint8Array, hex: string, offset: number): boolean => {
  if (bytes.length < offset + hex.length / 2) return false;
  for (let i = 0; i < hex.length / 2; i++) {
    if (bytes[offset + i] !== Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16))
      return false;
  }
  return true;
};

/** Recognises a common file type from its first bytes, or returns undefined. */
export const detectFileType = (bytes: Uint8Array): FileType | undefined => {
  const found = SIGNATURES.find(
    ({ hex, offset = 0, extension }) =>
      matches(bytes, hex, offset) &&
      // Ordinary text can start with BM or ID3 too, but what follows them is fixed.
      !(extension === "bmp" && bytes.subarray(6, 10).some(Boolean)) &&
      !(extension === "mp3" && bytes[3] > 9),
  );
  return (
    found && {
      mime: found.mime,
      extension: found.extension,
      name: found.name,
    }
  );
};
