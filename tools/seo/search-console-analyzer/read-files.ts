import { parseCsv } from "@/tools/data/_table/csv";
import { readFileText } from "@/tools/data/_table/decode";
import { toTable } from "@/tools/data/_table/table";

import { readReport, type Report } from "./logic";

/** Loads the ZIP reader in the browser only, which keeps it out of the server. */
const loadZip = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Files are read in the browser."))
    : import("@/tools/files/_kit/zip-read");

/** Loads the Excel reader in the browser only. */
const loadExcel = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Files are read in the browser."))
    : import("@/tools/data/excel-to-csv/logic");

/** Reads the reports in one CSV text. */
export const readCsvReport = (text: string, name = ""): Report[] => {
  const report = readReport(toTable(parseCsv(text).rows, true), name);
  return report ? [report] : [];
};

/** Reads the reports in one file: a ZIP or an Excel file from Search Console, or a single CSV. */
const readFile = async (file: File): Promise<Report[]> => {
  const start = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  const isZip = start[0] === 0x50 && start[1] === 0x4b;
  if (/\.(?:xlsx|xls|ods)$/i.test(file.name)) {
    const { readWorkbook } = await loadExcel();
    return readWorkbook(new Uint8Array(await file.arrayBuffer()), {
      mode: "plain",
      fillMerged: false,
    }).flatMap(({ name, rows }) => {
      const report = readReport(toTable(rows, true), name);
      return report ? [report] : [];
    });
  }
  if (isZip) {
    const { listZip, unpackZip } = await loadZip();
    const source = { file };
    const { entries } = await listZip(source);
    const tables = entries.filter(
      ({ path, folder }) => !folder && /\.csv$/i.test(path),
    );
    const files = await unpackZip({
      source,
      indexes: tables.map(({ index }) => index),
    });
    const texts = await Promise.all(
      files.map(async ({ name, data }) => ({
        name,
        text: (await readFileText(data)).text,
      })),
    );
    return texts.flatMap(({ name, text }) => readCsvReport(text, name));
  }
  return readCsvReport((await readFileText(file)).text, file.name);
};

/** Reads all chosen files. A later table replaces an earlier one of the same kind. */
export const readFiles = async (files: readonly File[]): Promise<Report[]> =>
  (await Promise.all(files.map(readFile))).flat();
