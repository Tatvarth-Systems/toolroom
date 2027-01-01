import { plainText, type Cue } from "./cues";

/** A subtitle in the editor. The number stays with it, whatever happens to its place. */
export type Entry = Cue & { id: number };

/** Characters a second that most people can still read. Common guides ask for 17 to 20. */
const FASTEST = 20;
/** Characters in a line that fit on every screen. */
const WIDEST = 42;

/** Finds what viewers may stumble over. */
export const checkEntry = (entry: Entry, next?: Entry): string[] => {
  const { start, end, text } = entry;
  const lines = plainText(text).split("\n");
  const length = lines.join(" ").trim().length;
  const seconds = end - start;
  return [
    seconds <= 0 && "It ends before it begins.",
    next && end > next.start + 0.001 && "It overlaps the next one.",
    !length && "It is empty.",
    seconds > 0 &&
      length / seconds > FASTEST &&
      `Fast to read: ${Math.round(length / seconds)} characters a second. Up to ${FASTEST - 1} is comfortable.`,
    lines.some((line) => line.length > WIDEST) &&
      `A line is longer than ${WIDEST} characters.`,
    lines.length > 2 && "More than two lines cover much of the picture.",
  ].filter((hint) => typeof hint === "string");
};

/** Puts entries in the order of their time. */
export const sortEntries = (entries: readonly Entry[]): Entry[] =>
  [...entries].sort((a, b) => a.start - b.start);

/** Gives a new, higher number than all others. */
export const nextId = (entries: readonly Entry[]): number =>
  entries.reduce((most, { id }) => Math.max(most, id), 0) + 1;

/** Adds an empty subtitle at a moment. It lasts two seconds, or until the next one. */
export const addEntry = (
  entries: readonly Entry[],
  time: number,
): { entries: Entry[]; id: number } => {
  const id = nextId(entries);
  const next = entries
    .filter(({ start }) => start > time)
    .reduce((least, { start }) => Math.min(least, start), Infinity);
  const room = next - time;
  const end = time + (room < 0.3 ? 2 : Math.min(2, room));
  return {
    id,
    entries: sortEntries([...entries, { id, start: time, end, text: "" }]),
  };
};

/** Divides one subtitle in two, at a moment inside of it or else in the middle of its text. */
export const splitEntry = (
  entries: readonly Entry[],
  id: number,
  time: number,
): Entry[] => {
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry) return [...entries];
  const { start, end, text } = entry;
  const isInside = time > start + 0.1 && time < end - 0.1;
  const share = isInside ? (time - start) / (end - start) : 0.5;
  // Between two words, and best at the end of a line.
  const gaps = [...text.matchAll(/\s+/g)];
  const [gap] = gaps.sort(
    (a, b) =>
      Math.abs(a.index / text.length - share) -
      (a[0].includes("\n") ? 0.15 : 0) -
      (Math.abs(b.index / text.length - share) -
        (b[0].includes("\n") ? 0.15 : 0)),
  );
  const [first, second] = gap
    ? [text.slice(0, gap.index), text.slice(gap.index + gap[0].length)]
    : [text, ""];
  const middle = isInside ? time : start + (end - start) * share;
  return sortEntries([
    ...entries.filter((candidate) => candidate.id !== id),
    { ...entry, end: middle, text: first },
    { id: nextId(entries), start: middle, end, text: second },
  ]);
};

/** Joins a subtitle with the one after it. */
export const mergeEntry = (entries: readonly Entry[], id: number): Entry[] => {
  const place = entries.findIndex((candidate) => candidate.id === id);
  const [entry, next] = [entries[place], entries[place + 1]];
  if (!entry || !next) return [...entries];
  return [
    ...entries.slice(0, place),
    {
      ...entry,
      end: Math.max(entry.end, next.end),
      text: [entry.text, next.text].filter((text) => text.trim()).join("\n"),
    },
    ...entries.slice(place + 2),
  ];
};

/** Turns typed or pasted text into subtitles, one for each paragraph or line, with a time that suits its length. */
export const fromPlainText = (text: string, from = 0): Entry[] => {
  let time = from;
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const length = Math.min(7, Math.max(1.5, line.length / 15));
      const entry = {
        id: index + 1,
        start: time,
        end: time + length,
        text: line,
      };
      time += length + 0.1;
      return entry;
    });
};
