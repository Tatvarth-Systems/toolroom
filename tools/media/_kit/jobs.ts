/** Work on files, by name. Each entry loads its code only when it is asked for. */
const work = {
  inspect: () => import("./open").then((m) => m.inspectMedia),
  keyFrames: () => import("./key-frames").then((m) => m.findKeyFrames),
  peaks: () => import("./waveform").then((m) => m.findPeaks),
  thumbnails: () => import("./thumbnails").then((m) => m.makeThumbnails),
  sample: () => import("./sample").then((m) => m.makeSample),
  convertVideo: () => import("./convert-video").then((m) => m.convertVideo),
  convertAudio: () =>
    import("../audio-converter/convert").then((m) => m.convertAudio),
  extractSound: () =>
    import("../video-to-mp3/extract").then((m) => m.extractSound),
  compressVideo: () =>
    import("../video-compressor/compress").then((m) => m.compressVideo),
  findBars: () => import("../video-cropper/find-bars").then((m) => m.findBars),
  cutAudio: () => import("../audio-trimmer/cut").then((m) => m.cutAudio),
};

/**
 * Everything that runs in the media worker.
 * Pages may import types from here but never the module itself, or the engine would end up in them.
 */
export const jobs = {
  ...work,
  /** Loads the code and the encoders ahead of time, so that the tools also work when the connection is gone. */
  warmUp: async () => {
    await Promise.all([
      ...Object.values(work).map((load) => load()),
      fetch("/media/mp3-encoder.js"),
      fetch("/media/flac-encoder.js"),
    ]);
    return async () => undefined;
  },
};

type Jobs = typeof jobs;
export type JobName = keyof Jobs;
type JobRun<N extends JobName> = Awaited<ReturnType<Jobs[N]>>;
export type JobInput<N extends JobName> = Parameters<JobRun<N>>[0];
export type JobOutput<N extends JobName> = Awaited<ReturnType<JobRun<N>>>;

export type JobReply<Output = unknown> =
  | { state: "progress"; done: number; total: number }
  | { state: "done"; output: Output }
  | { state: "failed"; message: string };
