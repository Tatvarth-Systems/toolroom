import {
  AudioSample,
  AudioSampleSource,
  BufferTarget,
  canEncodeAudio,
  FlacOutputFormat,
  Mp3OutputFormat,
  Mp4OutputFormat,
  OggOutputFormat,
  Output,
  Quality,
  WavOutputFormat,
  type AudioCodec,
  type MetadataTags,
  type OutputFormat,
} from "mediabunny";

import {
  audioFormat,
  fitSampleRate,
  mostKbps,
  type AudioKind,
} from "./audio-formats";
import { mix, type Block, type Sound } from "./blocks";
import { addFlacEncoder } from "./flac-encoder";
import { addMp3Encoder } from "./mp3-encoder";
import { NO_SOUND, Problem } from "./problems";
import { createResampler } from "./resample";
import type { MadeMedia, Report } from "./types";

/** How a new audio file should be written. */
export type SoundSettings = {
  kind: AudioKind;
  kbps: number;
  /** Bits for each sample in WAV and FLAC. */
  bits: 16 | 24;
  /** Samples a second; left out to stay with the original. */
  sampleRate?: number;
  /** Mono or stereo; left out to stay with the original. */
  channels?: 1 | 2;
};

/** Makes the wrapper for a kind of file. */
const container = (kind: AudioKind): OutputFormat => {
  if (kind === "mp3") return new Mp3OutputFormat();
  if (kind === "m4a") return new Mp4OutputFormat({ fastStart: "in-memory" });
  if (kind === "wav") return new WavOutputFormat();
  if (kind === "flac") return new FlacOutputFormat();
  return new OggOutputFormat();
};

/** Names the format of the sound inside. */
const codecOf = (kind: AudioKind, bits: 16 | 24): AudioCodec => {
  if (kind === "m4a") return "aac";
  if (kind === "wav") return bits === 24 ? "pcm-s24" : "pcm-s16";
  return kind;
};

/** Changes the channels and the rate of sound to what a format takes. */
async function* fitBlocks(
  sound: Sound,
  channels: number,
  sampleRate: number,
): AsyncGenerator<Block> {
  if (sound.sampleRate === sampleRate) {
    for await (const block of sound.blocks) yield mix(block, channels);
    return;
  }
  const resampler = createResampler(sound.sampleRate, sampleRate, channels);
  for await (const block of sound.blocks)
    yield resampler.push(mix(block, channels));
  yield resampler.finish();
}

/** Hands sound to a track of a new file, from the first sample to the last. Gives the number of samples. */
export const pumpSound = async (
  source: AudioSampleSource,
  sound: Sound,
  { sides, rate, report }: { sides: number; rate: number; report?: Report },
): Promise<number> => {
  const total = Math.max(1, Math.round(sound.duration * rate));
  let position = 0;
  for await (const block of fitBlocks(sound, sides, rate)) {
    const [{ length }] = block;
    if (!length) continue;
    const data = new Float32Array(length * sides);
    block.forEach((samples, channel) => data.set(samples, channel * length));
    const sample = new AudioSample({
      data,
      format: "f32-planar",
      numberOfChannels: sides,
      sampleRate: rate,
      timestamp: position / rate,
    });
    await source.add(sample);
    sample.close();
    position += length;
    report?.(Math.min(position, total), total);
  }
  return position;
};

/** Writes sound into a new file. */
export const writeSound = async (
  sound: Sound,
  { kind, kbps, bits, sampleRate, channels }: SoundSettings,
  { stem, tags, report }: { stem: string; tags?: MetadataTags; report: Report },
): Promise<MadeMedia> => {
  if (kind === "mp3") addMp3Encoder();
  if (kind === "flac") addFlacEncoder();
  const { extension, mime, lossy } = audioFormat(kind);
  const rate = fitSampleRate(kind, sampleRate ?? sound.sampleRate);
  const sides = Math.min(2, channels ?? sound.channels);
  const codec = codecOf(kind, bits);
  if (
    !(await canEncodeAudio(codec, {
      numberOfChannels: sides,
      sampleRate: rate,
    }))
  )
    throw new Problem(
      `This browser can't write ${audioFormat(kind).name}. Choose MP3, or open the page in current Chrome, Edge or Safari.`,
    );
  const target = new BufferTarget();
  const output = new Output({ format: container(kind), target });
  const source = new AudioSampleSource({
    codec,
    ...(lossy && {
      quality: new Quality({
        bitrate: Math.min(kbps, mostKbps(kind, rate, sides)) * 1000,
      }),
    }),
    ...(kind === "flac" && {
      transform: { sampleFormat: bits === 24 ? "s32" : "s16" } as const,
    }),
  });
  output.addAudioTrack(source);
  if (tags) output.setMetadataTags(tags);
  await output.start();
  const position = await pumpSound(source, sound, { sides, rate, report });
  if (!position) throw new Problem(NO_SOUND);
  await output.finalize();
  const data = new Blob([target.buffer!], { type: mime });
  return {
    name: `${stem}.${extension}`,
    size: data.size,
    data,
    duration: position / rate,
    notes: [],
  };
};
