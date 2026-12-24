/** Kilobits a second for each index in the header of an MP3 frame, Layer III. */
const KBPS_1 = [
  0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320,
];
const KBPS_2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const RATES = [44100, 48000, 32000];

export type Mp3Frame = {
  /** Length of the whole frame in bytes. */
  size: number;
  /** Sound samples in it, for each channel. */
  samples: number;
};

/** Reads the four bytes at the start of an MP3 frame. Undefined when no frame starts there. */
export const readMp3Frame = (word: number): Mp3Frame | undefined => {
  if (word >>> 21 !== 0x7ff) return undefined;
  const version = (word >>> 19) & 3;
  const layer = (word >>> 17) & 3;
  const kbps = (word >>> 12) & 15;
  const rate = (word >>> 10) & 3;
  if (version === 1 || layer !== 1 || kbps === 0 || kbps === 15 || rate === 3)
    return undefined;
  const isFirst = version === 3;
  const sampleRate = RATES[rate] / (isFirst ? 1 : version === 2 ? 2 : 4);
  const samples = isFirst ? 1152 : 576;
  const bits = (isFirst ? KBPS_1 : KBPS_2)[kbps] * 1000;
  return {
    size: Math.floor(((samples / 8) * bits) / sampleRate) + ((word >>> 9) & 1),
    samples,
  };
};
