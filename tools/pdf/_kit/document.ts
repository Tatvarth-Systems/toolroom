import {
  ParseSpeeds,
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFRef,
  PDFStream,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

/** A PDF as the visitor chose it, with the password when it needs one. */
export type Source = { file: Blob; password?: string };

/** A finished file, ready to save. */
export type OutputFile = { name: string; data: Uint8Array<ArrayBuffer> };

/** Told how far a job has come, e.g. pages done and pages in all. */
export type Report = (done: number, total: number) => void;

/** Opens a PDF for reading and writing. A password that opens it takes the encryption off in memory. */
export const openDocument = async ({
  file,
  password = "",
}: Source): Promise<PDFDocument> =>
  PDFDocument.load(new Uint8Array(await file.arrayBuffer()), {
    password,
    parseSpeed: ParseSpeeds.Fastest,
    updateMetadata: false,
  });

/** Lists the objects directly inside another one. */
const childrenOf = (object: PDFObject): PDFObject[] => {
  if (object instanceof PDFDict) return object.values();
  if (object instanceof PDFArray) return object.asArray();
  if (object instanceof PDFStream) return object.dict.values();
  return [];
};

/** Finds every object that can be reached from some starting points, following references. */
export const reachable = (
  context: PDFContext,
  start: readonly (PDFObject | undefined)[],
): Set<PDFRef> => {
  const found = new Set<PDFRef>();
  const queue = start.filter((object) => object !== undefined);
  while (queue.length) {
    const object = queue.pop()!;
    if (!(object instanceof PDFRef)) {
      queue.push(...childrenOf(object));
      continue;
    }
    if (found.has(object)) continue;
    found.add(object);
    const target = context.lookup(object);
    if (target) queue.push(target);
  }
  return found;
};

/**
 * Throws away objects that nothing points to any more. pdf-lib writes every object it holds, so
 * without this a page that was taken out would still be inside the saved file.
 */
export const prune = (context: PDFContext): void => {
  const { Root, Info, Encrypt } = context.trailerInfo;
  const kept = reachable(context, [Root, Info, Encrypt]);
  for (const [ref] of context.enumerateIndirectObjects())
    if (!kept.has(ref)) context.delete(ref);
};

/** Writes a PDF as bytes, holding only what its pages and settings still use. */
export const saveDocument = async (
  document: PDFDocument,
): Promise<Uint8Array<ArrayBuffer>> => {
  // Fonts and pictures that were added are only written out by this step, so it comes before pruning.
  await document.flush();
  prune(document.context);
  return document.save({
    useObjectStreams: true,
    addDefaultPage: false,
    objectsPerTick: Infinity,
    updateFieldAppearances: false,
    rewrite: true,
  });
};
