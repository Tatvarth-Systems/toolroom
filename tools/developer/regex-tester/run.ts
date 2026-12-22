export type RegexTask = {
  pattern: string;
  flags: string;
  text: string;
  /** What to do besides finding matches. */
  mode: "match" | "replace" | "split";
  replacement: string;
};

export type RegexGroup = { name?: string; value?: string };
export type RegexMatch = {
  start: number;
  end: number;
  text: string;
  groups: RegexGroup[];
};

export type RegexReport = {
  matches: RegexMatch[];
  /** There were more matches than are listed. */
  more: boolean;
  /** The text after replacing. */
  replaced?: string;
  /** The pieces between matches. */
  pieces?: string[];
};

export const MAX_MATCHES = 1000;

/** Turns \n and \t typed into the replacement box into a line break and a tab. */
const readReplacement = (text: string): string =>
  text.replace(/\\([nt\\])/g, (_, char: string) =>
    char === "n" ? "\n" : char === "t" ? "\t" : "\\",
  );

/** Finds matches with their groups, and replaces or splits when asked. The pattern must already be valid. */
export const runRegex = (task: RegexTask): RegexReport => {
  const { pattern, flags, text, mode } = task;
  const regex = new RegExp(pattern, flags);
  const found = regex.global
    ? text.matchAll(regex)
    : [regex.exec(text)].filter((match) => match !== null);
  const names = groupNames(pattern);
  const matches: RegexMatch[] = [];
  let more = false;
  for (const match of found) {
    if (matches.length === MAX_MATCHES) {
      more = true;
      break;
    }
    matches.push({
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
      groups: match
        .slice(1)
        .map((value, index) => ({ name: names[index], value })),
    });
  }
  regex.lastIndex = 0;
  return {
    matches,
    more,
    ...(mode === "replace" && {
      replaced: text.replace(regex, readReplacement(task.replacement)),
    }),
    ...(mode === "split" && {
      pieces: text.split(regex).map((piece) => piece ?? ""),
    }),
  };
};

/** Lists the names of a pattern's capturing groups in order; undefined for groups without a name. */
export const groupNames = (pattern: string): (string | undefined)[] => {
  const names: (string | undefined)[] = [];
  let depth = 0;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === "\\") i += 1;
    else if (pattern[i] === "[") depth += 1;
    else if (pattern[i] === "]") depth = Math.max(0, depth - 1);
    else if (pattern[i] === "(" && !depth) {
      const name = /^\(\?<([^>=!]+)>/.exec(pattern.slice(i));
      if (name) names.push(name[1]);
      else if (pattern[i + 1] !== "?") names.push(undefined);
    }
    // Without the v flag a [ inside a class is an ordinary character.
    if (depth > 1) depth = 1;
  }
  return names;
};
