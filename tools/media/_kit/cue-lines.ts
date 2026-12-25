/** A piece of a line with one look. */
export type Run = { text: string; i: boolean; b: boolean; u: boolean };

/** Takes text with <i>, <b> and <u> apart into lines of pieces. */
export const toRuns = (text: string): Run[][] => {
  const look = { i: false, b: false, u: false };
  const lines: Run[][] = [[]];
  for (const part of text.split(/(<\/?[ibu]>|\n)/)) {
    const tag = /^<(\/?)([ibu])>$/.exec(part);
    if (part === "\n") lines.push([]);
    else if (tag) look[tag[2] as "i"] = !tag[1];
    else if (part) lines.at(-1)!.push({ ...look, text: part });
  }
  return lines;
};

/** Joins neighbors that look alike. Text in one piece keeps its order in Arabic and its joined letters in Hindi. */
const joinRuns = (runs: readonly Run[]): Run[] => {
  const joined: Run[] = [];
  for (const run of runs) {
    const last = joined.at(-1);
    if (last && last.i === run.i && last.b === run.b && last.u === run.u)
      last.text += run.text;
    else joined.push({ ...run });
  }
  return joined;
};

/** Breaks lines that are too wide between words, or between letters where there are no spaces. */
export const wrapRuns = (
  lines: readonly Run[][],
  widest: number,
  measure: (runs: readonly Run[]) => number,
): Run[][] => {
  const made: Run[][] = [];
  for (const line of lines) {
    if (measure(line) <= widest) {
      made.push(joinRuns(line));
      continue;
    }
    const words = line.flatMap((run) =>
      (run.text.match(/\s+|\S+/g) ?? []).flatMap((text) => {
        const word = { ...run, text };
        return measure([word]) <= widest
          ? [word]
          : [...new Intl.Segmenter().segment(text)].map(({ segment }) => ({
              ...run,
              text: segment,
            }));
      }),
    );
    let current: Run[] = [];
    for (const word of words) {
      if (!word.text.trim() && !current.length) continue;
      const next = joinRuns([...current, word]);
      if (word.text.trim() && current.length && measure(next) > widest) {
        made.push(current);
        current = [{ ...word }];
      } else current = next;
    }
    if (current.length) made.push(current);
  }
  return made
    .map((line) => {
      const last = line.at(-1);
      return last
        ? [...line.slice(0, -1), { ...last, text: last.text.trimEnd() }]
        : line;
    })
    .filter((line) => line.some(({ text }) => text));
};
