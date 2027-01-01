/**
 * Work that runs in the files worker, by name. Each entry loads its code only when it is asked for.
 * Pages may import types from here but never the module itself, or the ZIP library would end up in them.
 */
export const jobs = {
  /** Loads the ZIP code ahead of time, so that the tools also work when the connection is gone. */
  warmUp: async () => {
    await Promise.all([
      import("./zip-read"),
      import("./zip-write"),
      import("../repair-zip/logic"),
      import("./crc"),
      import("../zip-splitter/logic"),
      import("../zip-password-remover/logic"),
      import("./copy-files"),
      import("./photo-date"),
      import("../duplicate-file-finder/find"),
      import("./checksum"),
      import("../compare-folders/compare"),
      import("../compare-files/compare"),
      import("@/tools/data/dummy-file-generator/make"),
      import("../hex-viewer/find"),
    ]);
    return async ({
      archives,
      office,
      mail,
      details,
    }: {
      archives: boolean;
      office?: boolean;
      mail?: boolean;
      details?: boolean;
    }) => {
      if (details)
        await Promise.all([
          import("../file-metadata-viewer/read"),
          import("../file-metadata-viewer/read-documents"),
          import("../file-metadata-viewer/read-old-office"),
          import("@/tools/security/_kit/image-report"),
          import("../file-metadata-viewer/read-media").then((m) =>
            m.loadReaders(),
          ),
        ]);
      if (mail)
        await Promise.all([
          import("../_mail/read-mail"),
          import("../mbox-viewer/mailbox"),
        ]);
      if (office)
        await Promise.all([
          import("./shrink-office"),
          import("./reduce-picture"),
          import("../extract-images-from-office-files/extract"),
          import("../office-metadata-remover/clean"),
          import("../unprotect-excel-sheet/unprotect"),
        ]);
      if (archives)
        await Promise.all([
          import("./archive-read"),
          import("./archive-write"),
          import("./engine").then((m) => m.warmUpEngine()),
        ]);
    };
  },
  list: () => import("./zip-read").then((m) => m.listZip),
  unpack: () => import("./zip-read").then((m) => m.unpackZip),
  unpackToFolder: () => import("./zip-read").then((m) => m.unpackZipToFolder),
  zip: () => import("./zip-write").then((m) => m.makeZip),
  rewrite: () => import("./zip-write").then((m) => m.rewriteZip),
  unlock: () =>
    import("../zip-password-remover/logic").then((m) => m.unlockZips),
  listArchive: () => import("./archive-read").then((m) => m.listArchive),
  unpackArchive: () => import("./archive-read").then((m) => m.unpackArchive),
  unpackArchiveToFolder: () =>
    import("./archive-read").then((m) => m.unpackArchiveToFolder),
  archiveToZip: () => import("./archive-write").then((m) => m.archiveToZip),
  packArchive: () => import("./archive-write").then((m) => m.packArchive),
  convert: () => import("./archive-write").then((m) => m.convertArchives),
  repair: () => import("../repair-zip/logic").then((m) => m.repairZip),
  copy: () => import("./copy-files").then((m) => m.copyFiles),
  photoDates: () => import("./photo-date").then((m) => m.readPhotoDates),
  duplicates: () =>
    import("../duplicate-file-finder/find").then((m) => m.findDuplicates),
  checksum: () => import("./checksum").then((m) => m.checksumOf),
  compareFolders: () =>
    import("../compare-folders/compare").then((m) => m.compareFolders),
  compareFiles: () =>
    import("../compare-files/compare").then((m) => m.compareFiles),
  dummy: () =>
    import("@/tools/data/dummy-file-generator/make").then((m) => m.makeDummies),
  shrink: () => import("./shrink-office").then((m) => m.shrinkOffices),
  extract: () =>
    import("../extract-images-from-office-files/extract").then(
      (m) => m.extractPictures,
    ),
  inspectOffice: () =>
    import("../office-metadata-remover/clean").then((m) => m.inspectOffices),
  cleanOffice: () =>
    import("../office-metadata-remover/clean").then((m) => m.cleanOffices),
  inspectWorkbooks: () =>
    import("../unprotect-excel-sheet/unprotect").then(
      (m) => m.inspectWorkbooks,
    ),
  unprotect: () =>
    import("../unprotect-excel-sheet/unprotect").then(
      (m) => m.unprotectWorkbooks,
    ),
  readMail: () => import("../_mail/read-mail").then((m) => m.readMail),
  mailsToEml: () => import("../_mail/read-mail").then((m) => m.mailsToEml),
  openMbox: () => import("../mbox-viewer/mailbox").then((m) => m.openMbox),
  readMboxMail: () =>
    import("../mbox-viewer/mailbox").then((m) => m.readMboxMail),
  exportMbox: () => import("../mbox-viewer/mailbox").then((m) => m.exportMbox),
  readDetails: () =>
    import("../file-metadata-viewer/read").then((m) => m.readDetails),
  listDetails: () =>
    import("../file-metadata-viewer/read").then((m) => m.listDetails),
  findBytes: () => import("../hex-viewer/find").then((m) => m.findBytes),
  split: () => import("../zip-splitter/logic").then((m) => m.splitZip),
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
