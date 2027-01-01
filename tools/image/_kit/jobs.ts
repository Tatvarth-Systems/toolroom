/** Work that runs in the image worker, by name; pages may import types from here but never the module itself. */
export const jobs = {
  /** Loads the usual code ahead of time. */
  warmUp: async () => {
    const [{ warmUpEncoders }] = await Promise.all([
      import("./encode"),
      import("./look"),
      import("./open"),
      import("./make"),
    ]);
    return warmUpEncoders;
  },
  look: () => import("./look").then((m) => m.lookAt),
  open: () => import("./open").then((m) => m.openPicture),
  make: () => import("./make").then((m) => m.makePicture),
  ink: () => import("./ink").then((m) => m.makeInk),
  caption: () => import("./caption").then((m) => m.makeCaption),
  join: () => import("./join").then((m) => m.makeJoined),
  compose: () => import("./compose").then((m) => m.composePictures),
  split: () => import("./split").then((m) => m.splitPicture),
  seams: () => import("./find-seams").then((m) => m.findSeams),
  gif: () => import("./make-gif").then((m) => m.makeGif),
  gifLook: () => import("./gif-frames").then((m) => m.listGifFrames),
  gifSave: () => import("./gif-frames").then((m) => m.saveGifFrames),
  person: () => import("./person").then((m) => m.findPerson),
  cutLook: () => import("./cut-out").then((m) => m.lookAtCut),
  cutSave: () => import("./cut-out").then((m) => m.saveCut),
  design: () =>
    import("@/tools/social/_maker/design").then((m) => m.makeDesign),
  sheet: () => import("../passport-photo-maker/sheet").then((m) => m.makeSheet),
};

type Jobs = typeof jobs;
export type JobName = keyof Jobs;
type JobRun<N extends JobName> = Awaited<ReturnType<Jobs[N]>>;
export type JobInput<N extends JobName> = Parameters<JobRun<N>>[0];
export type JobOutput<N extends JobName> = Awaited<ReturnType<JobRun<N>>>;

export type JobReply<Output = unknown> =
  { state: "done"; output: Output } | { state: "failed"; message: string };
