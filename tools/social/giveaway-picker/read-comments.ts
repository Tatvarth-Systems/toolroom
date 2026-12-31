import { parseCsv } from "@/tools/data/_table/csv";
import { splitLines } from "@/tools/text/_kit/lines";

export type Comment = { name: string; text: string };

/** How a pasted list was understood. */
export type Layout = "table" | "page" | "lines";

const NAME_HEADER =
  /^(?:user ?name|user|name|author|handle|account|commenter|from|profile)(?: ?(?:name|display ?name))?$/i;
const TEXT_HEADER =
  /^(?:comments?|text|message|content|reply)(?: ?(?:text|body))?$/i;

const TIME = String.raw`(?:\d+ ?(?:s|m|h|d|w|y|sec|min|hr|wk|mo|yr)s?|(?:\d+|an?) (?:second|minute|hour|day|week|month|year)s?(?: ago)?)(?: ?\((?:edited)\))?`;
const TIME_LINE = new RegExp(`^[•·]?\\s*${TIME}$`, "i");
const NAME_AND_TIME = new RegExp(
  `^@?([\\p{L}\\p{N}._-]+)\\s*[•·]?\\s+${TIME}$`,
  "iu",
);
const HANDLE = /^@?[\p{L}\p{N}._-]+$/u;
/** Buttons and counters that come along when comments are copied from a page. */
const BUTTON =
  /^(?:reply|like|edited|pinned.*|see translation|translate.*|read more|show less|(?:view|hide|show).*repl(?:y|ies).*|[\d,.]+[km]? (?:likes?|repl(?:y|ies)))$/i;
const COUNT = /^[\d,.]+[km]?$/i;

/** Longest line that is taken for a name with spaces, such as "Asha Rao". */
const LONGEST_NAME = 60;
/** Lines per time from which on a time is part of what people wrote and not of the page. */
const MOST_PER_TIME = 8;

/** Takes the @ and spaces off a name. */
const cleanName = (name: string): string => name.trim().replace(/^@/, "");

/** Reads a table with a heading for the name column, or returns nothing. */
const readTable = (text: string): Comment[] | undefined => {
  const first = text.trimStart().split(/\r?\n/, 1)[0];
  const cells = first
    .split(/[,;\t|]/)
    .map((cell) => cell.trim().replace(/^"|"$/g, ""));
  if (!cells.some((cell) => NAME_HEADER.test(cell))) return undefined;
  const [head, ...rows] = parseCsv(text.trimStart()).rows;
  const heads = head.map((cell) => cell.trim());
  const name = heads.findIndex((cell) => NAME_HEADER.test(cell));
  if (name < 0) return undefined;
  const comment = heads.findIndex((cell) => TEXT_HEADER.test(cell));
  return rows.map((row) => ({
    name: cleanName(row[name] ?? ""),
    text: (row[comment] ?? "").trim(),
  }));
};

/** Tells whether a line could be a name with spaces in it. */
const isFullName = (line: string): boolean =>
  line.length <= LONGEST_NAME &&
  !/^@|:/.test(line) &&
  !BUTTON.test(line) &&
  !COUNT.test(line) &&
  !TIME_LINE.test(line);

/** Reads comments whose time stands below them, as on Facebook: name, comment, time. Returns nothing for other lists. */
const readTimeLast = (all: readonly string[]): Comment[] | undefined => {
  const lines = all.filter((line) => !BUTTON.test(line));
  const times = lines.filter((line) => TIME_LINE.test(line)).length;
  if (
    !times ||
    times * MOST_PER_TIME < lines.length ||
    !TIME_LINE.test(lines.at(-1) ?? "") ||
    TIME_LINE.test(lines[1] ?? "") ||
    lines.some((line) => !TIME_LINE.test(line) && NAME_AND_TIME.test(line))
  )
    return undefined;
  const comments: Comment[] = [];
  let parts: string[] = [];
  for (const line of lines) {
    if (!TIME_LINE.test(line)) {
      parts.push(line);
      continue;
    }
    const [name, ...rest] = parts;
    if (name) comments.push({ name: cleanName(name), text: rest.join(" ") });
    parts = [];
  }
  return comments;
};

/** Reads comments copied from a page, where a name is followed by "2d" or "3 days ago". */
const readPage = (lines: readonly string[]): Comment[] | undefined => {
  const isPage =
    lines.filter((line) => TIME_LINE.test(line)).length * MOST_PER_TIME >=
    lines.length;
  const comments: Comment[] = [];
  let times = 0;
  let parts: string[] = [];
  /** Hands the lines collected so far to the last comment. */
  const close = () => {
    const last = comments.at(-1);
    if (last) last.text = parts.join(" ");
    parts = [];
  };
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const next = lines[index + 1] ?? "";
    const together = NAME_AND_TIME.exec(line);
    if (together && !TIME_LINE.test(line)) {
      times += 1;
      close();
      comments.push({ name: cleanName(together[1]), text: "" });
    } else if (
      TIME_LINE.test(next) &&
      ((HANDLE.test(line) && !COUNT.test(line)) || (isPage && isFullName(line)))
    ) {
      times += 1;
      close();
      comments.push({ name: cleanName(line), text: "" });
      index += 1;
    } else if (TIME_LINE.test(line)) times += 1;
    // A lone number may be a guess, but only as the first line of a comment.
    else if (!BUTTON.test(line) && !(parts.length && COUNT.test(line)))
      parts.push(line);
  }
  close();
  return comments.length > 0 && comments.length * 2 >= times
    ? comments
    : undefined;
};

/** Reads one line: "@name comment", "name: comment", a name and a comment with a tab between, or a name. */
const readLine = (line: string): Comment => {
  const match =
    /^(@[\p{L}\p{N}._-]+)(?::|,)?(?:\s+(.*))?$/u.exec(line) ??
    /^([^\t]+)\t+(.*)$/.exec(line) ??
    /^([^:]{1,60}):\s+(.+)$/.exec(line);
  return match
    ? { name: cleanName(match[1]), text: (match[2] ?? "").trim() }
    : { name: cleanName(line), text: "" };
};

/** Reads a pasted list of comments or names and says how it was understood. */
export const readComments = (
  text: string,
): { layout: Layout; comments: Comment[] } => {
  const table = readTable(text);
  if (table)
    return { layout: "table", comments: table.filter(({ name }) => name) };
  const lines = splitLines(text)
    .map((line) => line.trim())
    .filter(Boolean);
  const page = readTimeLast(lines) ?? readPage(lines);
  if (page) return { layout: "page", comments: page };
  return {
    layout: "lines",
    comments: lines.map(readLine).filter(({ name }) => name),
  };
};
