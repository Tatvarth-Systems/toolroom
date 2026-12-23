import { reshape, type Pick } from "./assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Source,
} from "./document";
import { readStructure } from "./structure";

/** Builds one PDF from pages of another: any choice, order, turn, repeat or empty page. */
export const buildPages = async ({
  source,
  picks,
  name,
}: {
  source: Source;
  picks: readonly Pick[];
  name: string;
}): Promise<OutputFile[]> => {
  const structure = readStructure(await openDocument(source));
  const document = await reshape(structure, picks);
  return [{ name, data: await saveDocument(document) }];
};
