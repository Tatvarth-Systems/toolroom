import {
  ALL_FORMATS,
  BlobSource,
  Input,
  type InputAudioTrack,
  type InputVideoTrack,
} from "mediabunny";

import { CUT_OFF, NOT_MEDIA, Problem } from "./problems";
import type { MediaInfo } from "./types";

/** How many frames are enough to tell the frame rate. */
export const FRAMES = 120;

/** Opens a file for reading, piece by piece, however large it is. */
export const openInput = async (file: Blob): Promise<Input> => {
  const input = new Input({
    formats: ALL_FORMATS,
    source: new BlobSource(file),
  });
  if (!(await input.canRead())) throw new Problem(NOT_MEDIA);
  return input;
};

/** Finds the picture and the sound that a player would show. */
export const mainTracks = async (
  input: Input,
): Promise<{
  video: InputVideoTrack | null;
  audio: InputAudioTrack | null;
}> => {
  const [video, audio, sounds] = await Promise.all([
    input.getPrimaryVideoTrack(),
    input.getPrimaryAudioTrack(),
    input.getAudioTracks(),
  ]);
  // iPhones may put a second, spatial sound beside the usual one, which nothing else can read.
  if (audio && !(await audio.getCodec()))
    for (const sound of sounds)
      if (await sound.getCodec()) return { video, audio: sound };
  return { video, audio };
};

/** Takes a first look at a file. */
export const inspectMedia = async ({
  file,
}: {
  file: File;
}): Promise<MediaInfo> => {
  try {
    return await inspect(file);
  } catch (problem) {
    // The engine has many ways to say that a file ends too early or contradicts itself.
    if (problem instanceof Problem || problem instanceof DOMException)
      throw problem;
    throw new Problem(CUT_OFF);
  }
};

/** Reads what is inside a file. */
const inspect = async (file: File): Promise<MediaInfo> => {
  const input = await openInput(file);
  const { video, audio } = await mainTracks(input);
  if (!video && !audio) throw new Problem(NOT_MEDIA);
  const tracks = [video, audio].filter((track) => track !== null);
  const [start, end] = await Promise.all([
    input.getFirstTimestamp(tracks),
    input.computeDuration(tracks),
  ]);
  const { name: kind } = await input.getFormat();
  const pace = (await video?.computePacketStats(FRAMES))?.averagePacketRate;
  return {
    kind,
    duration: Math.max(0, end - Math.max(0, start)),
    video: video
      ? {
          codec: (await video.getCodec()) ?? undefined,
          width: await video.getDisplayWidth(),
          height: await video.getDisplayHeight(),
          readable: await video.canDecode(),
          frameRate: pace && Number.isFinite(pace) ? pace : undefined,
          hdr: await video.hasHighDynamicRange(),
        }
      : undefined,
    audio: audio
      ? {
          codec: (await audio.getCodec()) ?? undefined,
          channels: await audio.getNumberOfChannels(),
          sampleRate: await audio.getSampleRate(),
          readable: await audio.canDecode(),
        }
      : undefined,
  };
};
