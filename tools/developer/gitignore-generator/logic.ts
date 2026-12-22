import { TEMPLATES } from "./data";

/** Joins the chosen templates and extra rules; a rule that came before is left out. */
export const buildGitignore = (
  names: readonly string[],
  extra: string,
): string => {
  const seen = new Set<string>();
  const parts = TEMPLATES.filter(({ name }) => names.includes(name)).map(
    ({ name, rules }) => {
      // Rules with ! depend on their order, so they always stay.
      const fresh = rules
        .trim()
        .split(/\s*\n\s*/)
        .filter((rule) => rule.startsWith("!") || !seen.has(rule));
      fresh.forEach((rule) => seen.add(rule));
      return fresh.length ? `# ${name}\n${fresh.join("\n")}` : "";
    },
  );
  const own = extra.trim();
  return (
    [...parts, own && (names.length ? `# Own rules\n${own}` : own)]
      .filter(Boolean)
      .join("\n\n") + (names.length || own ? "\n" : "")
  );
};

type Rule = {
  text: string;
  line: number;
  negated: boolean;
  folderOnly: boolean;
  pattern: RegExp;
};

/** Escapes a letter for a regular expression. */
const escape = (text: string): string =>
  text.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");

const CLASSES: Record<string, string> = {
  alnum: "a-zA-Z0-9",
  alpha: "a-zA-Z",
  digit: "0-9",
  lower: "a-z",
  upper: "A-Z",
  space: "\\s",
  xdigit: "0-9a-fA-F",
  punct: "!-\\/:-@\\[-`{-~",
};

/** Turns a Git pattern into a regular expression, or undefined when Git could never match it. */
const toRegExp = (glob: string): RegExp | undefined => {
  const anchored = glob.includes("/");
  const text = glob.replace(/^\//, "");
  let source = "";
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === "*") {
      const stars = /^\*+/.exec(text.slice(i))![0].length;
      const start = i === 0 || text[i - 1] === "/";
      const next = text[i + stars];
      i += stars - 1;
      if (stars > 1 && start && next === "/") {
        source += "(?:[^/]+/)*";
        i += 1;
      } else
        source += stars > 1 && start && next === undefined ? ".+" : "[^/]*";
    } else if (char === "?") source += "[^/]";
    else if (char === "[") {
      let end = i + 1;
      if (/[!^]/.test(text[end] ?? "")) end += 1;
      if (text[end] === "]") end += 1;
      while (end < text.length && text[end] !== "]") {
        const named = /^\[:\w+:\]/.exec(text.slice(end));
        end += named ? named[0].length : text[end] === "\\" ? 2 : 1;
      }
      if (end >= text.length) return undefined;
      const negated = /[!^]/.test(text[i + 1]);
      const body = text
        .slice(i + (negated ? 2 : 1), end)
        .replace(
          /\[:(\w+):\]|\\([\s\S])|([\\\]^[])/g,
          (_, name?: string, escaped?: string, sign?: string) =>
            name
              ? (CLASSES[name] ?? "")
              : `\\${escaped && /\w/.test(escaped) ? `x${escaped.charCodeAt(0).toString(16)}` : (escaped ?? sign)}`,
        );
      source += `(?!/)[${negated ? "^" : ""}${body}]`;
      i = end;
    } else if (char === "\\") {
      i += 1;
      if (i >= text.length) return undefined;
      source += escape(text[i]);
    } else source += escape(char);
  }
  try {
    return new RegExp(`^${anchored ? "" : "(?:.*/)?"}${source}$`);
  } catch {
    return undefined;
  }
};

/** Reads the rules of a .gitignore file. */
export const readRules = (text: string): Rule[] =>
  text.split(/\r?\n/).flatMap((row, index) => {
    // Spaces at the end don't count unless they are escaped.
    let rule = row.replace(/((?:^|[^\\])(?:\\\\)*(?:\\ )?) +$/, "$1");
    if (!rule.trim() || rule.startsWith("#")) return [];
    const negated = rule.startsWith("!");
    if (negated) rule = rule.slice(1);
    const folderOnly = rule.endsWith("/");
    if (folderOnly) rule = rule.slice(0, -1);
    const pattern = rule ? toRegExp(rule) : undefined;
    return pattern
      ? [{ text: row.trim(), line: index + 1, negated, folderOnly, pattern }]
      : [];
  });

export type Verdict = {
  path: string;
  ignored: boolean;
  /** The rule that decided, if any. */
  rule?: { text: string; line: number };
  /** The folder above that is ignored, which settles everything in it. */
  folder?: string;
};

/** Checks one path; a slash at the end marks a folder. */
export const checkPath = (rules: readonly Rule[], input: string): Verdict => {
  const path = input
    .trim()
    .replaceAll("\\", "/")
    .replace(/^(?:\.?\/)+/, "");
  const isFolder = path.endsWith("/");
  const parts = path.replace(/\/+$/, "").split("/");
  let verdict: Verdict = { path, ignored: false };
  for (let depth = 1; depth <= parts.length; depth++) {
    const current = parts.slice(0, depth).join("/");
    const last = depth === parts.length;
    const rule = rules.findLast(
      ({ folderOnly, pattern }) =>
        (!folderOnly || !last || isFolder) && pattern.test(current),
    );
    if (last || (rule && !rule.negated))
      verdict = {
        path,
        ignored: Boolean(rule && !rule.negated),
        ...(rule && { rule: { text: rule.text, line: rule.line } }),
        ...(!last && { folder: `${current}/` }),
      };
    // Git never looks inside an ignored folder, so later rules can't bring a file back.
    if (verdict.ignored) break;
  }
  return verdict;
};
