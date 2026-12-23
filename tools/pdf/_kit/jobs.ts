/**
 * Work that runs in the PDF worker, by name. Each entry loads its code only when it is asked for.
 * Pages may import types from here but never the module itself, or pdf-lib would end up in them.
 */
export const jobs = {
  merge: () => import("../merge-pdf/logic").then((m) => m.mergePdfs),
  split: () => import("../split-pdf/logic").then((m) => m.splitPdf),
  pages: () => import("./pages").then((m) => m.buildPages),
  combine: () => import("./pages").then((m) => m.combinePages),
  pictures: () => import("./picture-pages").then((m) => m.buildPicturePages),
  compress: () => import("../compress-pdf/logic").then((m) => m.compressPdf),
  fit: () => import("../compress-pdf-to-size/logic").then((m) => m.fitPdf),
  gray: () => import("../grayscale-pdf/logic").then((m) => m.grayPdf),
  analyze: () => import("../pdf-size-analyzer/logic").then((m) => m.analyzePdf),
  cut: () => import("./cut-pages").then((m) => m.cutPages),
  sheets: () => import("./sheets").then((m) => m.buildSheets),
  resize: () => import("../resize-pdf-pages/logic").then((m) => m.resizePages),
  cards: () =>
    import("../id-card-front-and-back/logic").then((m) => m.buildCardSheet),
  extract: () =>
    import("../extract-images-from-pdf/logic").then((m) => m.extractPictures),
  bind: () => import("../images-to-pdf/logic").then((m) => m.bindPictures),
  sample: () => import("./sample").then((m) => m.makeSample),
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
