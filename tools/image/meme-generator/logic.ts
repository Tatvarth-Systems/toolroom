/** Space between lines as a share of the letter height, as in the painter. */
export const LINE = 1.22;

/** Breaks a text into lines that are no wider than allowed. Breaks that were typed stay. */
export const wrapText = (
  text: string,
  width: number,
  measure: (line: string) => number,
): string[] =>
  text.split("\n").flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.split(" ")) {
      const longer = line ? `${line} ${word}` : word;
      if (line && measure(longer) > width) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    return [...lines, line];
  });

/** Finds the largest letters with which a text fits into an area, and where its lines break. */
export const fitText = (
  text: string,
  {
    width,
    height,
    largest,
  }: { width: number; height: number; largest: number },
  /** Width of a line with letters of one pixel. */
  measure: (line: string) => number,
): { text: string; size: number } => {
  let lines = [text];
  let size = largest;
  // Steps of 4% are too small to be seen.
  for (; size > largest / 40; size *= 0.96) {
    lines = wrapText(text, width / size, measure);
    if (
      lines.length * size * LINE <= height &&
      Math.max(...lines.map(measure)) * size <= width
    )
      break;
  }
  // Narrower lines, as long as there are no more of them, leave no word alone at the end.
  const widest = Math.max(...lines.map(measure));
  for (let share = 0.95; share > 0.4; share -= 0.05) {
    const even = wrapText(text, widest * share, measure);
    if (even.length > lines.length || Math.max(...even.map(measure)) > widest)
      break;
    lines = even;
  }
  return { text: lines.join("\n"), size };
};
