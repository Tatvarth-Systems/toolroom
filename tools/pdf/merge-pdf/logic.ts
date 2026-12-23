import { assemble, type Pick } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { readStructure, type Structure } from "../_kit/structure";

export type MergeInput = {
  files: readonly {
    source: Source;
    /** Used as the title of the file's bookmark. */
    title: string;
    /** Page indexes to take, in order. */
    pages: readonly number[];
  }[];
  /** Adds a bookmark for each file, holding the bookmarks the file came with. */
  fileBookmarks: boolean;
  /** Adds an empty page after files with an odd number of pages. */
  newSheet: boolean;
  name: string;
};

/** Lists the pages of the merged file in order, with empty pages where a file should start on a new sheet. */
export const planMerge = (
  files: readonly {
    pages: readonly number[];
    size: (page: number) => { width: number; height: number };
  }[],
  newSheet: boolean,
): Pick[] =>
  files.flatMap(({ pages, size }, source): Pick[] => {
    const picks: Pick[] = pages.map((page) => ({ source, page }));
    const last = pages.at(-1);
    return newSheet &&
      last !== undefined &&
      pages.length % 2 === 1 &&
      source < files.length - 1
      ? [...picks, { blank: true, ...size(last) }]
      : picks;
  });

/** Joins files into one PDF, in the order given. */
export const mergePdfs = async (
  { files, fileBookmarks, newSheet, name }: MergeInput,
  report?: Report,
): Promise<OutputFile[]> => {
  const structures: Structure[] = [];
  for (const { source } of files) {
    report?.(structures.length, files.length);
    structures.push(readStructure(await openDocument(source)));
  }
  report?.(files.length, files.length);
  const picks = planMerge(
    files.map(({ pages }, index) => ({
      pages,
      size: (page) => structures[index].pages[page].page.getSize(),
    })),
    newSheet,
  );
  const document = await assemble(structures, picks, {
    titles: fileBookmarks ? files.map(({ title }) => title) : undefined,
  });
  return [{ name, data: await saveDocument(document) }];
};
