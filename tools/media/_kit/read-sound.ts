import { AudioSampleSink } from "mediabunny";

import type { Block, Sound } from "./blocks";
import { mainTracks, openInput } from "./open";
import { NO_SOUND, Problem, SOUND_UNREADABLE } from "./problems";
import type { AudioSource, Range } from "./types";

/** Samples in a piece of sound that is unpacked already. */
const PIECE = 16384;

/** Gaps shorter than this, in seconds, come from rounded times in the file and are no real pauses. */
const JITTER = 0.03;

/** Cuts unpacked sound into pieces. */
function* cutPieces(
  channels: readonly Float32Array[],
  from: number,
  to: number,
): Generator<Block> {
  for (let at = from; at < to; at += PIECE)
    yield channels.map((samples) =>
      samples.subarray(at, Math.min(to, at + PIECE)),
    );
}

/** Reads a stretch of the sound of a file, without gaps, so that sample n is always n / rate seconds in. */
export const readSound = async (
  { file, pcm }: AudioSource,
  range?: Range,
): Promise<Sound> => {
  if (pcm) {
    const { channels, sampleRate } = pcm;
    const { length } = channels[0];
    const from = Math.round((range?.start ?? 0) * sampleRate);
    const to = Math.min(
      length,
      Math.round((range?.end ?? Infinity) * sampleRate),
    );
    return {
      sampleRate,
      channels: channels.length,
      duration: Math.max(0, to - from) / sampleRate,
      blocks: cutPieces(channels, from, to),
    };
  }
  const input = await openInput(file);
  const { audio } = await mainTracks(input);
  if (!audio) throw new Problem(NO_SOUND);
  if (!(await audio.canDecode())) throw new Problem(SOUND_UNREADABLE);
  const sampleRate = await audio.getSampleRate();
  const channels = await audio.getNumberOfChannels();
  const start = range?.start ?? 0;
  const end = Math.min(range?.end ?? Infinity, await audio.computeDuration());
  const total = Math.max(0, Math.round((end - start) * sampleRate));

  /** Unpacks the stretch and closes gaps with silence. */
  async function* unpack(): AsyncGenerator<Block> {
    let position = 0;
    const sink = new AudioSampleSink(audio!);
    for await (const sample of sink.samples(start, end)) {
      let place = Math.round((sample.timestamp - start) * sampleRate);
      if (position && Math.abs(place - position) < JITTER * sampleRate)
        place = position;
      const skip = Math.max(0, position - place);
      // Handed on only after the sample is closed, since the reader may stop at any piece.
      const pieces: Block[] = [];
      const count = Math.min(sample.numberOfFrames - skip, total - position);
      // The rate can change inside a file; such rare pieces are left out rather than played too fast.
      if (count > 0 && sample.sampleRate === sampleRate) {
        if (place > position) {
          const pause = Math.min(place, total) - position;
          pieces.push(
            Array.from({ length: channels }, () => new Float32Array(pause)),
          );
          position += pause;
        }
        const length = Math.min(count, total - position);
        if (length > 0) {
          pieces.push(
            Array.from({ length: channels }, (_, channel) => {
              const samples = new Float32Array(length);
              sample.copyTo(samples, {
                format: "f32-planar",
                planeIndex: Math.min(channel, sample.numberOfChannels - 1),
                frameOffset: skip,
                frameCount: length,
              });
              return samples;
            }),
          );
          position += length;
        }
      }
      sample.close();
      yield* pieces;
      if (position >= total) break;
    }
    input.dispose();
  }

  return {
    sampleRate,
    channels,
    duration: total / sampleRate,
    blocks: unpack(),
  };
};
