/** What people call the formats inside a file. */
const NAMES: Record<string, string> = {
  avc: "H.264",
  hevc: "H.265 (HEVC)",
  vp8: "VP8",
  vp9: "VP9",
  av1: "AV1",
  prores: "ProRes",
  aac: "AAC",
  opus: "Opus",
  mp3: "MP3",
  vorbis: "Vorbis",
  flac: "FLAC",
  ac3: "Dolby Digital",
  eac3: "Dolby Digital Plus",
  dts: "DTS",
  truehd: "Dolby TrueHD",
};

/** Gives the common name of a format inside a file. */
export const codecName = (codec: string | undefined): string => {
  if (!codec) return "an unknown format";
  if (/^pcm|law$/.test(codec)) return "uncompressed sound";
  return NAMES[codec] ?? codec;
};
