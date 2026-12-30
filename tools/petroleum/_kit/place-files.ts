import { unzipSync } from "fflate";

import { parseCsv } from "@/tools/data/_table/csv";
import { decodeBytes } from "@/tools/data/_table/decode";
import { buildWorkbook } from "@/tools/data/csv-to-excel/logic";
import { readWorkbook } from "@/tools/data/excel-to-csv/logic";

import { PlaceProblem, type PlaceFile } from "./places";
import { readPlaceText, readRows } from "./read-places";

/** The largest map file that is unpacked, so that a tiny archive can't fill the memory. */
const MOST_BYTES = 200 * 1024 * 1024;

/** Finds the map inside a KMZ. Google Earth names it doc.kml; other programs use other names. */
const unpackKmz = (bytes: Uint8Array): Uint8Array => {
  let isTooLarge = false;
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, {
      filter: ({ name, originalSize }) => {
        if (!/\.kml$/i.test(name)) return false;
        if (originalSize > MOST_BYTES) isTooLarge = true;
        return originalSize <= MOST_BYTES;
      },
    });
  } catch {
    throw new PlaceProblem("This KMZ file is damaged, so it can't be opened.");
  }
  const names = Object.keys(files);
  const main =
    names.find((name) => /^doc\.kml$/i.test(name)) ??
    names.sort((a, b) => a.length - b.length)[0];
  if (!main)
    throw new PlaceProblem(
      isTooLarge
        ? "The map inside this file is larger than 200 MB, which is too much for a browser."
        : "There is no KML map inside this file.",
    );
  return files[main];
};

/** Reads a map file or a sheet with coordinates, whatever its ending says. */
export const openPlaces = (name: string, bytes: Uint8Array): PlaceFile => {
  const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b;
  const isSheet = /\.(xlsx|xlsm|xlsb|xls|ods)$/i.test(name);
  if (isSheet) {
    const sheets = readWorkbook(bytes, { mode: "plain", fillMerged: false });
    const filled = sheets.filter(({ rows }) => rows.length);
    if (!filled.length) throw new PlaceProblem("This workbook is empty.");
    const file = readRows(filled[0].rows);
    return filled.length > 1
      ? {
          ...file,
          notes: [
            `The workbook has ${filled.length} sheets. Only the first, ${filled[0].name}, was read.`,
            ...file.notes,
          ],
        }
      : file;
  }
  const { text } = decodeBytes(isZip ? unpackKmz(bytes) : bytes);
  return readPlaceText(text) ?? readRows(parseCsv(text).rows);
};

/** Writes an Excel workbook from rows that were already turned into CSV. */
export const writeWorkbook = (csv: string): Uint8Array =>
  buildWorkbook([{ name: "Places", text: csv }], {
    detectTypes: true,
    hasHeader: true,
    fitColumns: true,
  });
