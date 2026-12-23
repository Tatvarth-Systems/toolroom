import { keepPages } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { readStructure } from "../_kit/structure";

/** Saves files without their password and limits. The password has to be right, since nothing can be read without it. */
export const unlockPdfs = async (
  { files }: { files: readonly { source: Source; name: string }[] },
  report?: Report,
): Promise<OutputFile[]> => {
  const made: OutputFile[] = [];
  for (const [index, { source, name }] of files.entries()) {
    report?.(index, files.length);
    const document = keepPages(readStructure(await openDocument(source)));
    made.push({ name, data: await saveDocument(document) });
  }
  return made;
};
