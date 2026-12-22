import { parseCsv } from "../_table/csv";
import { jsonToCsv } from "../json-to-csv/logic";

/** Reads pasted or opened text as rows: JSON when it starts with [ or {, otherwise CSV with its separator detected. */
export const rowsFromText = (
  text: string,
): { rows: string[][]; error?: string } => {
  const start = text.trimStart()[0];
  if (start === "[" || start === "{") {
    const result = jsonToCsv(text, {
      arrays: "join",
      delimiter: ",",
      header: true,
      bom: false,
      guardFormulas: false,
    });
    if (!result.ok) return { rows: [], error: result.error.message };
    return { rows: [result.table.headers, ...result.table.rows] };
  }
  return { rows: parseCsv(text).rows };
};
