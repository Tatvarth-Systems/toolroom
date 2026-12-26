import type { Report } from "@/tools/pdf/_kit/document";

export type { Report };

/** What is known about the picture of a video. Width and height are as people see it, already turned upright. */
export type VideoInfo = {
  /** Short name of the format inside, such as "avc". Missing when it is unknown. */
  codec?: string;
  width: number;
  height: number;
  /** Whether this browser can read it. */
  readable: boolean;
  /** Pictures a second, measured at the start of the video. */
  frameRate?: number;
  /** Extra bright colors, as phones record them. */
  hdr: boolean;
};

/** What is known about the sound of a file. */
export type AudioInfo = {
  codec?: string;
  channels: number;
  sampleRate: number;
  /** Whether the engine can read it in this browser. */
  readable: boolean;
};

/** What is known about a file after a first look. */
export type MediaInfo = {
  /** Name of the container, such as "MP4". */
  kind: string;
  /** Length in seconds. */
  duration: number;
  video?: VideoInfo;
  audio?: AudioInfo;
};

/** Sound that is unpacked already, for browsers in which the engine can't read it. */
export type Pcm = { channels: Float32Array[]; sampleRate: number };

/** Where sound comes from: a file, and its unpacked sound if the page had to unpack it. */
export type AudioSource = { file: File; pcm?: Pcm };

/** A stretch of time in seconds. */
export type Range = { start: number; end: number };

/** A finished file. The data is missing when it was written straight to disk. */
export type MadeMedia = {
  name: string;
  size: number;
  data?: Blob;
  duration: number;
  /** Things the visitor should know about the result. */
  notes: string[];
};
