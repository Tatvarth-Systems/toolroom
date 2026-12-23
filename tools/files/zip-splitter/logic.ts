import { BlobReader, BlobWriter, ZipWriter } from "@zip.js/zip.js";

import { Problem } from "../_kit/problems";
import type { MadeFile, PlacedFile, Report } from "../_kit/types";
import { byteReport, openZip } from "../_kit/zip-read";
import { makeZip } from "../_kit/zip-write";
import { planParts } from "./plan";

export type SplitInput = {
  /** Files to pack, or a finished ZIP to divide. */
  from: { files: readonly PlacedFile[] } | { zip: Blob };
  /** Name of the parts without number and ending. */
  name: string;
  /** Most bytes that a part may have. */
  limit: number;
  keepOrder: boolean;
};

export type SplitResult = {
  files: MadeFile[];
  /** Files that are too large for a part even when compressed. */
  leftOut: { path: string; size: number }[];
};

/** Bytes that a file needs in a ZIP besides its data: two headers, dates and sizes. */
const OVERHEAD = 220;
/** Bytes for the end of a ZIP. */
const ENDING = 200;

const encoder = new TextEncoder();

/** Divides files among several complete ZIPs, each below a limit. Data is compressed only once. */
export const splitZip = async (
  { from, name, limit, keepOrder }: SplitInput,
  report?: Report,
): Promise<SplitResult> => {
  const zip =
    "zip" in from
      ? from.zip
      : (
          await makeZip(
            { files: from.files, name: "all.zip", compress: true },
            report,
          )
        ).data;
  const { items } = await openZip({ file: zip });
  const files = items.flatMap(({ info, raw }) =>
    raw.directory ? [] : [{ info, raw }],
  );
  if (!files.length) throw new Problem("There are no files in this ZIP.");
  const { parts, tooLarge } = planParts(
    files.map(
      ({ info, raw }) =>
        info.packed +
        OVERHEAD +
        2 * encoder.encode(info.path).length +
        2 * raw.rawExtraField.length,
    ),
    limit - ENDING,
    keepOrder,
  );
  const progress = byteReport(zip.size, report);
  const digits = String(parts.length).length;
  const made: MadeFile[] = [];
  for (const [number, indexes] of parts.entries()) {
    const writer = new ZipWriter(new BlobWriter("application/zip"));
    for (const index of indexes) {
      const { info, raw } = files[index];
      // Copied as it is, so files that are locked stay locked with the same password.
      const data = await raw.getData(new BlobWriter(), { passThrough: true });
      await writer.add(info.path, new BlobReader(data), {
        entry: raw,
        passThrough: true,
      });
      progress.add(info.packed);
      progress.during(0);
    }
    made.push({
      name: `${name}-${String(number + 1).padStart(digits, "0")}-of-${parts.length}.zip`,
      data: await writer.close(),
    });
  }
  return {
    files: made,
    leftOut: tooLarge.map((index) => ({
      path: files[index].info.path,
      size: files[index].info.packed,
    })),
  };
};
