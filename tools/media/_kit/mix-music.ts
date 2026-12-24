import type { Block, Sound } from "./blocks";
import { readSound } from "./read-sound";
import { cutToLength, fitBlocks, silence } from "./sound-tools";
import type { AudioSource } from "./types";

/** How a song or voice is laid over a video, as plain data. Times are in seconds, loudness is 1 for unchanged. */
export type MusicPlan = {
  volume: number;
  /** Loudness of the sound the video has already. */
  original: number;
  /** Moment of the video at which it begins. */
  at: number;
  /** How much is left out at its beginning. */
  from: number;
  /** Starts again when it is shorter than the video. */
  loop: boolean;
  fadeOut: number;
};

export type Music = AudioSource & { plan: MusicPlan };

const CHANNELS = 2;

/** Loudness of the added sound at a moment of the video. */
export const musicGain = (
  time: number,
  end: number,
  { volume, at, fadeOut }: MusicPlan,
): number => {
  if (time < at || time >= end) return 0;
  const share = fadeOut > 0 ? Math.min(1, (end - time) / fadeOut) : 1;
  return volume * Math.sin((share * Math.PI) / 2);
};

/** Mixes music into the sound of a video, for exactly the length of the video. */
export const mixMusic = async (
  original: Sound | undefined,
  { plan, ...source }: Music,
  duration: number,
  sampleRate: number,
): Promise<Sound> => {
  const total = Math.max(1, Math.round(duration * sampleRate));
  const { duration: whole } = await readSound(source);
  const rest = Math.max(0, whole - plan.from);
  const end = plan.loop ? duration : Math.min(duration, plan.at + rest);

  /** Plays the music from its start, again and again if wanted. */
  async function* play(): AsyncGenerator<Block> {
    yield* silence(Math.round(plan.at * sampleRate), CHANNELS);
    if (rest < 0.05) return;
    do
      yield* fitBlocks(
        await readSound(source, { start: plan.from, end: whole }),
        CHANNELS,
        sampleRate,
      );
    while (plan.loop);
  }

  /** Adds both sounds, piece by piece. */
  async function* add(): AsyncGenerator<Block> {
    const music = cutToLength(play(), total, CHANNELS);
    const below =
      original && plan.original > 0
        ? cutToLength(
            fitBlocks(original, CHANNELS, sampleRate),
            total,
            CHANNELS,
          )
        : undefined;
    let position = 0;
    for await (const block of music) {
      const other = below && (await below.next()).value;
      const from = position;
      const gains = Float32Array.from(block[0], (_, index) =>
        musicGain((from + index) / sampleRate, end, plan),
      );
      yield block.map((samples, channel) =>
        samples.map((value, index) => {
          const sum =
            value * gains[index] +
            (other ? other[channel][index] * plan.original : 0);
          return Math.max(-1, Math.min(1, sum));
        }),
      );
      position += block[0].length;
    }
  }
  return { sampleRate, channels: CHANNELS, duration, blocks: add() };
};
