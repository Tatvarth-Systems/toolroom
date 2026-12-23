import { findAndReplace } from "@/tools/text/find-and-replace/logic";

import {
  baseName,
  folderOf,
  safeName,
  splitName,
  uniquePaths,
} from "../_kit/safe-path";

export type RenameOptions = {
  /** The new name without its ending; words in curly brackets are filled in. */
  pattern: string;
  find: string;
  replace: string;
  matchCase: boolean;
  /** Treat `find` as a regular expression. */
  regex: boolean;
  letters: "keep" | "lower" | "upper" | "title";
  spaces: "keep" | "underscore" | "hyphen" | "remove";
  ending: "keep" | "lower" | "upper";
  /** First number, and how many digits it has at least. */
  start: number;
  digits: number;
  order: "name" | "date" | "added";
  /** Starts counting again in every folder. */
  perFolder: boolean;
};

export type RenameTask = {
  paths: readonly string[];
  /** When each file was taken or last changed, in milliseconds. */
  dates: readonly number[];
  options: RenameOptions;
};

export type Renamed = { from: string; to: string; note?: string };
export type RenameResult = {
  /** What the names were made from, to tell an old result from a current one. */
  key: string;
  items: Renamed[];
  error?: string;
};

export const DEFAULT_OPTIONS: RenameOptions = {
  pattern: "{name}",
  find: "",
  replace: "",
  matchCase: false,
  regex: false,
  letters: "keep",
  spaces: "keep",
  ending: "keep",
  start: 1,
  digits: 2,
  order: "name",
  perFolder: false,
};

/** Words that a pattern can hold, for the buttons on the page. */
export const TOKENS = [
  { token: "{name}", label: "Old name" },
  { token: "{n}", label: "Number" },
  { token: "{date}", label: "Date" },
  { token: "{time}", label: "Time" },
  { token: "{folder}", label: "Folder" },
] as const;

const TOKEN = /\{(name|n|date|time|year|month|day|folder)\}/gi;
/** An archive with two endings, such as .tar.gz, keeps both. */
const DOUBLE_ENDING = /^(.+)(\.tar\.[a-z0-9]{1,4})$/i;
const SPACES = { underscore: "_", hyphen: "-", remove: "" } as const;

/** Sorts names the way people expect, so that "2" comes before "10". */
const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Whether a pattern needs dates. */
export const usesDates = ({ pattern, order }: RenameOptions): boolean =>
  order === "date" || /\{(date|time|year|month|day)\}/i.test(pattern);

/** Describes what a result was made from. */
export const taskKey = ({ paths, dates, options }: RenameTask): string =>
  JSON.stringify([options, paths, usesDates(options) ? dates : []]);

/** Splits a file name before its ending, or before both when it has two. */
const splitEnding = (name: string): [string, string] => {
  const double = DOUBLE_ENDING.exec(name);
  return double ? [double[1], double[2]] : splitName(name);
};

/** Gives the first letter of every word a capital. */
const titleCase = (text: string): string =>
  text.replace(
    /(\p{L})([\p{L}\p{M}\p{N}'’]*)/gu,
    (_, first: string, rest: string) =>
      first.toLocaleUpperCase("en") + rest.toLocaleLowerCase("en"),
  );

/** Changes the capitals of a name. */
const setLetters = (text: string, letters: RenameOptions["letters"]): string =>
  letters === "lower"
    ? text.toLocaleLowerCase("en")
    : letters === "upper"
      ? text.toLocaleUpperCase("en")
      : letters === "title"
        ? titleCase(text)
        : text;

/** Writes a date in parts that sort well, in the time zone of this device. */
const dateParts = (time: number): Record<string, string> => {
  const date = new Date(time);
  const [year, month, day, hour, minute, second] = [
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
  ].map((part) => String(part).padStart(2, "0"));
  return {
    year,
    month,
    day,
    date: `${year}-${month}-${day}`,
    // Colons aren't allowed in names on Windows.
    time: `${hour}.${minute}.${second}`,
  };
};

/** Gives every file its number, in the chosen order. */
const numberFiles = ({ paths, dates, options }: RenameTask): number[] => {
  const order = paths.map((_, index) => index);
  if (options.order === "name")
    order.sort((a, b) => names.compare(paths[a], paths[b]) || a - b);
  if (options.order === "date")
    order.sort(
      (a, b) => dates[a] - dates[b] || names.compare(paths[a], paths[b]),
    );
  const numbers: number[] = Array(paths.length);
  const counters = new Map<string, number>();
  for (const index of order) {
    const counter = options.perFolder ? folderOf(paths[index]) : "";
    const number = counters.get(counter) ?? options.start;
    numbers[index] = number;
    counters.set(counter, number + 1);
  }
  return numbers;
};

/** Works out the new name of every file. Files stay in their folders. */
export const renameFiles = (task: RenameTask): RenameResult => {
  const { paths, dates, options } = task;
  const key = taskKey(task);
  const numbers = numberFiles(task);
  let error: string | undefined;

  const wanted = paths.map((path, index) => {
    const [stem, ending] = splitEnding(baseName(path));
    let name = stem;
    if (options.find && !error) {
      const replaced = findAndReplace({
        text: stem,
        rules: [{ find: options.find, replace: options.replace }],
        options: {
          matchCase: options.matchCase,
          wholeWord: false,
          regex: options.regex,
          keepCapitals: false,
        },
      });
      error = replaced.rules[0].error;
      name = replaced.text;
    }
    const values: Record<string, string> = {
      name,
      n: String(numbers[index]).padStart(options.digits, "0"),
      folder: baseName(folderOf(path)),
      ...dateParts(dates[index]),
    };
    let made = options.pattern.replace(
      TOKEN,
      (_, token: string) => values[token.toLowerCase()],
    );
    if (options.spaces !== "keep")
      made = made.trim().replace(/\s+/g, SPACES[options.spaces]);
    made = setLetters(made, options.letters);
    // Spaces that a change left at the edges go; a name that stays as it is keeps them.
    if (made !== stem) made = made.trim();
    const newEnding =
      options.ending === "keep" ? ending : setLetters(ending, options.ending);
    // Slashes would move the file into another folder.
    return made ? `${made}${newEnding}`.replace(/[/\\]/g, "_") : "";
  });
  if (error)
    return {
      key,
      error,
      items: paths.map((path) => ({ from: path, to: path })),
    };

  const cleaned = wanted.map((name, index) => {
    const old = baseName(paths[index]);
    // A name that stays as it is needs no correction.
    return name === "" || name === old ? old : safeName(name) || old;
  });
  const placed = cleaned.map((name, index) => {
    const folder = folderOf(paths[index]);
    return folder ? `${folder}/${name}` : name;
  });
  const unique = uniquePaths(placed);
  return {
    key,
    items: paths.map((from, index) => ({
      from,
      to: unique[index],
      note:
        unique[index] !== placed[index]
          ? "Name was taken, number added"
          : wanted[index] === ""
            ? "Nothing would be left, old name kept"
            : cleaned[index] !== wanted[index]
              ? "Changed to a name every system allows"
              : undefined,
    })),
  };
};
