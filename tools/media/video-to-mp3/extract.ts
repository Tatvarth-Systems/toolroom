import {
  BufferTarget,
  Conversion,
  FlacOutputFormat,
  MkvOutputFormat,
  Mp3OutputFormat,
  Mp4OutputFormat,
  OggOutputFormat,
  Output,
  WavOutputFormat,
  type OutputFormat,
} from "mediabunny";

import { mainTracks, openInput } from "../_kit/open";
import { NO_SOUND, Problem } from "../_kit/problems";
import type { MadeMedia, Report } from "../_kit/types";

/** Finds a kind of audio file that can hold a sound format without changing it. */
const homeOf = (
  codec: string | null,
): { format: OutputFormat; extension: string; mime: string } => {
  if (codec === "mp3")
    return {
      format: new Mp3OutputFormat(),
      extension: "mp3",
      mime: "audio/mpeg",
    };
  if (codec === "opus" || codec === "vorbis")
    return {
      format: new OggOutputFormat(),
      extension: "ogg",
      mime: "audio/ogg",
    };
  if (codec === "flac")
    return {
      format: new FlacOutputFormat(),
      extension: "flac",
      mime: "audio/flac",
    };
  if (
    codec &&
    new WavOutputFormat().getSupportedCodecs().includes(codec as "pcm-s16")
  )
    return {
      format: new WavOutputFormat(),
      extension: "wav",
      mime: "audio/wav",
    };
  if (codec && ["aac", "ac3", "eac3"].includes(codec))
    return {
      format: new Mp4OutputFormat({ fastStart: "in-memory" }),
      extension: "m4a",
      mime: "audio/mp4",
    };
  return {
    format: new MkvOutputFormat(),
    extension: "mka",
    mime: "audio/x-matroska",
  };
};

/** Takes the soundtrack out of a video exactly as it is. */
export const extractSound = async (
  { file, stem }: { file: File; stem: string },
  report: Report,
): Promise<MadeMedia> => {
  const input = await openInput(file);
  const { audio } = await mainTracks(input);
  if (!audio) throw new Problem(NO_SOUND);
  const { format, extension, mime } = homeOf(await audio.getCodec());
  const target = new BufferTarget();
  const conversion = await Conversion.init({
    input,
    output: new Output({ format, target }),
    video: { discard: true },
    audio: (track) => (track.id === audio.id ? {} : { discard: true }),
    copy: { mode: "forced", shiftTolerance: Infinity },
    tags: {},
    showWarnings: false,
  });
  if (!conversion.isValid)
    throw new Problem(
      "This soundtrack can't be taken out unchanged. Choose MP3 instead.",
    );
  conversion.onProgress = (done) => report(done, 1);
  await conversion.execute();
  const data = new Blob([target.buffer!], { type: mime });
  return {
    name: `${stem}.${extension}`,
    size: data.size,
    data,
    duration: await audio.computeDuration(),
    notes: [],
  };
};
