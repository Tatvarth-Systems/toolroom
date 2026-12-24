import type { AudioCodec, VideoCodec } from "mediabunny";

/** Kinds of video files that can be made here. */
export type VideoKind = "mp4" | "webm" | "mov" | "mkv";

export type VideoFormat = {
  id: VideoKind;
  name: string;
  mime: string;
  /** Picture formats that may stay as they are, the one to write first. */
  pictures: readonly VideoCodec[];
  /** Sound formats that may stay as they are, the one to write first, then what to use where the browser can't. */
  sounds: readonly AudioCodec[];
  hint: string;
};

export const VIDEO_FORMATS: readonly VideoFormat[] = [
  {
    id: "mp4",
    name: "MP4",
    mime: "video/mp4",
    // Only H.264 stays, because many computers and TVs refuse an MP4 with a newer picture format.
    pictures: ["avc"],
    sounds: ["aac", "mp3"],
    hint: "Plays on nearly every phone, computer and TV. The right choice when unsure.",
  },
  {
    id: "webm",
    name: "WebM",
    mime: "video/webm",
    pictures: ["vp9", "vp8", "av1"],
    sounds: ["opus", "vorbis"],
    hint: "Made for websites. Small, but not every TV and editing program opens it.",
  },
  {
    id: "mov",
    name: "MOV",
    mime: "video/quicktime",
    pictures: ["avc", "hevc", "prores"],
    sounds: ["aac", "mp3", "pcm-s16", "pcm-s24"],
    hint: "For Final Cut, iMovie and other programs on a Mac.",
  },
  {
    id: "mkv",
    name: "MKV",
    mime: "video/x-matroska",
    pictures: ["avc", "hevc", "vp9", "vp8", "av1", "prores"],
    sounds: ["aac", "opus", "mp3", "vorbis", "flac", "ac3", "eac3", "dts"],
    hint: "Holds almost anything. For collections and players such as VLC.",
  },
];

/** Finds a kind of video file. */
export const videoFormat = (id: VideoKind): VideoFormat =>
  VIDEO_FORMATS.find((format) => format.id === id)!;

/** Tells whether picture and sound can move into a new file without any loss. */
export const keeps = (
  kind: VideoKind,
  { picture, sound }: { picture?: string; sound?: string },
): { picture: boolean; sound: boolean } => {
  const { pictures, sounds } = videoFormat(kind);
  return {
    picture: pictures.some((codec) => codec === picture),
    sound: sounds.some((codec) => codec === sound),
  };
};

/** Names of containers as the engine calls them, and as people do. */
const CONTAINERS: Record<string, { name: string; home: VideoKind }> = {
  MP4: { name: "MP4", home: "mp4" },
  "QuickTime File Format": { name: "MOV", home: "mov" },
  Matroska: { name: "MKV", home: "mkv" },
  WebM: { name: "WebM", home: "webm" },
  "MPEG Transport Stream": { name: "TS", home: "mp4" },
};

/** The same for files with sound only. */
const AUDIO_CONTAINERS: Record<string, string> = { WAVE: "WAV", ADTS: "AAC" };

/** Gives the short name of a container. */
export const containerName = (kind: string): string =>
  CONTAINERS[kind]?.name ?? AUDIO_CONTAINERS[kind] ?? kind;

/** Chooses what a changed video is saved as: WebM stays WebM, all others become MP4. */
export const changedKind = (kind: string): VideoKind =>
  CONTAINERS[kind]?.home === "webm" ? "webm" : "mp4";

/** Finds the kind of file that can take over everything from a container unchanged. */
export const homeKind = (kind: string): VideoKind =>
  CONTAINERS[kind]?.home ?? "mkv";
