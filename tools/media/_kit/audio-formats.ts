/** Kinds of audio files that can be made here. */
export type AudioKind = "mp3" | "m4a" | "wav" | "flac" | "opus";

export type AudioFormat = {
  id: AudioKind;
  name: string;
  extension: string;
  mime: string;
  /** Whether sound is simplified to save room. Only then does a bit rate matter. */
  lossy: boolean;
  /** One line that helps to choose. */
  hint: string;
};

export const AUDIO_FORMATS: readonly AudioFormat[] = [
  {
    id: "mp3",
    name: "MP3",
    extension: "mp3",
    mime: "audio/mpeg",
    lossy: true,
    hint: "Plays on everything, from car radios to old phones.",
  },
  {
    id: "m4a",
    name: "M4A (AAC)",
    extension: "m4a",
    mime: "audio/mp4",
    lossy: true,
    hint: "A little better than MP3 at the same size. At home on iPhone and Mac.",
  },
  {
    id: "wav",
    name: "WAV",
    extension: "wav",
    mime: "audio/wav",
    lossy: false,
    hint: "No loss and very large. For editing programs and devices that ask for it.",
  },
  {
    id: "flac",
    name: "FLAC",
    extension: "flac",
    mime: "audio/flac",
    lossy: false,
    hint: "No loss at roughly half the size of WAV. For archives and hi-fi players.",
  },
  {
    id: "opus",
    name: "Opus (OGG)",
    extension: "ogg",
    mime: "audio/ogg",
    lossy: true,
    hint: "The smallest for speech and music. Not every older device plays it.",
  },
];

/** Finds a kind of audio file. */
export const audioFormat = (id: AudioKind): AudioFormat =>
  AUDIO_FORMATS.find((format) => format.id === id)!;

/** Bit rates in kilobits a second that people can choose. */
export const BITRATES = [320, 256, 192, 160, 128, 96, 64, 48] as const;

const MP3_RATES = [
  8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000,
];
/** Rates that AAC encoders in browsers accept everywhere. */
const AAC_RATES = [44100, 48000];

/** Rates that the FLAC encoder knows. */
const FLAC_RATES = [
  8000, 16000, 22050, 24000, 32000, 44100, 48000, 88200, 96000, 176400, 192000,
];

/** Picks the lowest rate that keeps everything a recording has, or the highest one there is. */
const cover = (rates: readonly number[], rate: number): number =>
  rates.find((candidate) => candidate >= rate) ?? rates.at(-1)!;

/** Gives the sample rate a file gets, since most formats allow only some. */
export const fitSampleRate = (kind: AudioKind, rate: number): number => {
  if (kind === "mp3") return cover(MP3_RATES, rate);
  if (kind === "m4a") return cover(AAC_RATES, rate);
  if (kind === "flac") return cover(FLAC_RATES, rate);
  if (kind === "opus") return 48000;
  return rate;
};

/** The highest bit rate an MP3 may have at a sample rate; low rates belong to a version with a lower limit. */
export const mostKbps = (
  kind: AudioKind,
  sampleRate: number,
  channels: number,
): number => {
  if (kind === "mp3")
    return sampleRate < 16000 ? 64 : sampleRate < 32000 ? 160 : 320;
  if (kind === "m4a") return channels === 1 ? 160 : 320;
  return 510;
};

/** Estimates the size of a file in bytes. FLAC depends on the sound, so it has no estimate. */
export const estimateAudio = ({
  kind,
  kbps,
  seconds,
  sampleRate,
  channels,
  bits,
}: {
  kind: AudioKind;
  kbps: number;
  seconds: number;
  sampleRate: number;
  channels: number;
  bits: number;
}): number | undefined => {
  if (kind === "flac") return undefined;
  if (kind === "wav") return 44 + seconds * sampleRate * channels * (bits / 8);
  return (
    (seconds * Math.min(kbps, mostKbps(kind, sampleRate, channels)) * 1000) / 8
  );
};
