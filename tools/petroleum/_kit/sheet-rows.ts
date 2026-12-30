import { parseCsv } from "@/tools/data/_table/csv";
import { decodeBytes } from "@/tools/data/_table/decode";
import { readWorkbook } from "@/tools/data/excel-to-csv/logic";

/** Opens a sheet or a text file and returns its cells as text that can be pasted: tabs between columns. */
export const openSheet = (
  name: string,
  bytes: Uint8Array,
): { text: string; note?: string } => {
  const isBook =
    (bytes[0] === 0x50 && bytes[1] === 0x4b) ||
    /\.(xlsx|xlsm|xlsb|xls|ods)$/i.test(name);
  const sheets = isBook
    ? readWorkbook(bytes, { mode: "plain", fillMerged: false }).filter(
        ({ rows }) => rows.length,
      )
    : [{ name: "", rows: parseCsv(decodeBytes(bytes).text).rows }];
  if (!sheets.length) return { text: "" };
  return {
    text: sheets[0].rows
      .map((row) =>
        row.map((cell) => cell.replace(/\s+/g, " ").trim()).join("\t"),
      )
      .join("\n"),
    ...(sheets.length > 1 && {
      note: `The workbook has ${sheets.length} sheets. Only the first was read.`,
    }),
  };
};
