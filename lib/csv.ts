/** Quotes a CSV cell, and disarms text that a spreadsheet would run as a formula. */
const csvCell = (text: string): string => {
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

/** Turns rows of text into a CSV file's contents, ready for a spreadsheet. */
export const toCsv = (rows: readonly (readonly string[])[]): string =>
  rows.map((cells) => cells.map(csvCell).join(",")).join("\r\n");
