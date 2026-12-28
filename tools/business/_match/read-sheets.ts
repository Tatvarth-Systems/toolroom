import { parseCsv } from "@/tools/data/_table/csv";
import { readFileText } from "@/tools/data/_table/decode";

import type { Sheet } from "./columns";

/** Loads the Excel reader in the browser only, which keeps it out of the server. */
const loadExcel = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Files are read in the browser."))
    : import("@/tools/data/excel-to-csv/logic");

/** Reads the sheets of an Excel or CSV file. A JSON file is handed to the tool's own reader. */
export const readSheets = async (
  file: File,
  readJson?: (text: string) => Sheet[],
): Promise<Sheet[]> => {
  const start = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isExcel =
    (start[0] === 0x50 && start[1] === 0x4b) ||
    (start[0] === 0xd0 && start[1] === 0xcf);
  if (isExcel) {
    const { readWorkbook } = await loadExcel();
    return readWorkbook(new Uint8Array(await file.arrayBuffer()), {
      mode: "plain",
      fillMerged: false,
    }).filter(({ rows }) => rows.length > 0);
  }
  const { text } = await readFileText(file);
  if (readJson && /^\s*\{/.test(text)) return readJson(text);
  return [{ name: file.name, rows: parseCsv(text).rows }];
};
