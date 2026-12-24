/** The rules of https://support.google.com/youtube/answer/9884579, checked 2026-12-24. */
export const RULES = { least: 3, shortest: 10 } as const;

export type Chapter = { seconds: number; title: string };

export type ReadChapters = {
  chapters: Chapter[];
  /** Numbers of lines without a time. */
  ignored: number[];
};

// The third colon or semicolon comes from video editors, which add the number of the frame.
const TIME =
  /(?<![\d:.])(\d{1,3}):([0-5]?\d)(?::([0-5]?\d))?(?:[:;]\d{1,3}|[.,]\d{1,3})?(?![\d:])/;

/** Finds the time in a line and takes the rest as the title. */
const readLine = (line: string): Chapter | undefined => {
  const match = TIME.exec(line);
  if (!match) return undefined;
  const [first, second, third] = match
    .slice(1, 4)
    .map((part) => (part === undefined ? undefined : Number(part)));
  const seconds =
    third === undefined
      ? (first ?? 0) * 60 + (second ?? 0)
      : (first ?? 0) * 3600 + (second ?? 0) * 60 + third;
  const title =
    `${line.slice(0, match.index)} ${line.slice(match.index + match[0].length)}`
      // Brackets that held the time, and signs that stood between it and the title.
      .replace(/\(\s*\)|\[\s*\]/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^[\s\-–—|:•*]+|[\s\-–—|:]+$/g, "");
  return { seconds, title };
};

/** Reads chapters from a list with one time in each line, in any usual form. */
export const readChapters = (text: string): ReadChapters => {
  const chapters: Chapter[] = [];
  const ignored: number[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const chapter = readLine(line);
    if (chapter) chapters.push(chapter);
    else ignored.push(index + 1);
  });
  return { chapters, ignored };
};

/** Reads a length such as 12:30 or 1:02:03. */
export const readLength = (text: string): number | undefined =>
  readLine(text.trim())?.seconds;

/** Writes a time as YouTube does, with hours only when the list needs them. */
export const writeTime = (seconds: number, withHours: boolean): string => {
  const [h, m, s] = [
    Math.floor(seconds / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ];
  /** Writes two digits. */
  const two = (value: number): string => String(value).padStart(2, "0");
  return withHours ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
};

export type FixOptions = {
  sort: boolean;
  /** Adds a first chapter at 00:00 when there is none. */
  addStart: boolean;
  /** Seconds to add to every time, such as the length of a new intro. */
  shift: number;
};

/** Applies the chosen corrections. */
export const fixChapters = (
  chapters: readonly Chapter[],
  { sort, addStart, shift }: FixOptions,
): Chapter[] => {
  const moved = chapters.map(({ seconds, title }) => ({
    seconds: Math.max(0, seconds + shift),
    title,
  }));
  if (sort) moved.sort((a, b) => a.seconds - b.seconds);
  return addStart && moved.length && moved.every(({ seconds }) => seconds > 0)
    ? [{ seconds: 0, title: "Intro" }, ...moved]
    : moved;
};

/** Lists what keeps YouTube from showing the chapters. */
export const findProblems = (
  chapters: readonly Chapter[],
  length?: number,
): string[] => {
  if (!chapters.length) return [];
  const withHours = needsHours(chapters);
  /** Names a chapter by its time. */
  const at = ({ seconds }: Chapter): string => writeTime(seconds, withHours);
  const problems: string[] = [];
  if (chapters[0].seconds !== 0)
    problems.push("The first chapter has to start at 00:00.");
  if (chapters.length < RULES.least)
    problems.push(
      `YouTube needs at least ${RULES.least} chapters, and there ${chapters.length === 1 ? "is 1" : `are ${chapters.length}`}.`,
    );
  chapters.forEach((chapter, index) => {
    if (!chapter.title)
      problems.push(`The chapter at ${at(chapter)} has no title.`);
    const next = chapters[index + 1];
    const end = next?.seconds ?? length;
    if (end === undefined) return;
    if (next && end < chapter.seconds)
      problems.push(
        `${at(next)} comes after ${at(chapter)}. Times have to go up.`,
      );
    else if (!next && end <= chapter.seconds)
      problems.push(
        `The chapter at ${at(chapter)} starts after the video ends.`,
      );
    else if (end - chapter.seconds < RULES.shortest)
      problems.push(
        `The chapter at ${at(chapter)} lasts ${end - chapter.seconds} s. The least is ${RULES.shortest} s.`,
      );
  });
  return problems;
};

/** Tells whether any time is an hour or more. */
export const needsHours = (chapters: readonly Chapter[]): boolean =>
  chapters.some(({ seconds }) => seconds >= 3600);

/** Writes the list for the description. */
export const writeChapters = (chapters: readonly Chapter[]): string => {
  const withHours = needsHours(chapters);
  return chapters
    .map(({ seconds, title }) =>
      `${writeTime(seconds, withHours)} ${title}`.trim(),
    )
    .join("\n");
};
