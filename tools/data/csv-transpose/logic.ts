/** Swaps rows and columns: the first column becomes the first row, and so on. Short rows are padded. */
export const transpose = (rows: readonly (readonly string[])[]): string[][] => {
  const width = rows.reduce((widest, row) => Math.max(widest, row.length), 0);
  return Array.from({ length: width }, (_, column) =>
    rows.map((row) => row[column] ?? ""),
  );
};
