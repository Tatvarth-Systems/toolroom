import type { AudioInfo, Pcm } from "./types";

/** Files larger than this would need too much memory when they are unpacked at once. */
const MOST_BYTES = 300 * 1024 * 1024;

/** Unpacks the whole sound with the browser's player, for browsers in which the engine can't read it. */
export const unpackSound = async (
  file: File,
  info?: AudioInfo,
): Promise<Pcm | undefined> => {
  if (file.size > MOST_BYTES || typeof OfflineAudioContext === "undefined")
    return undefined;
  try {
    // The context decides the sample rate, so it gets the one of the file.
    const context = new OfflineAudioContext(1, 1, info?.sampleRate || 48000);
    const sound = await context.decodeAudioData(await file.arrayBuffer());
    return {
      sampleRate: sound.sampleRate,
      channels: Array.from({ length: sound.numberOfChannels }, (_, channel) =>
        sound.getChannelData(channel),
      ),
    };
  } catch {
    return undefined;
  }
};
