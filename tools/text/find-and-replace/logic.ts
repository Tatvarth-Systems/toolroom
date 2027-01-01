import {
  buildPattern,
  expandReplacement,
  matchCapitals,
  readEscapes,
  type ReplaceOptions,
} from "./replace";

export type { ReplaceOptions };

export type ReplaceRule = { find: string; replace: string };

export type ReplaceTask = {
  text: string;
  rules: readonly ReplaceRule[];
  options: ReplaceOptions;
};

export type RuleReport = { count: number; error?: string };

export type ReplaceReport = {
  text: string;
  rules: RuleReport[];
  total: number;
};

export const DEFAULT_REPLACE_OPTIONS: ReplaceOptions = {
  matchCase: false,
  wholeWord: false,
  regex: false,
  keepCapitals: true,
};

/** Applies the rules one after another, each to the result of the last, and counts replacements per rule. */
export const findAndReplace = ({
  text,
  rules,
  options,
}: ReplaceTask): ReplaceReport => {
  // In a pattern, ^ and $ would also match inside a Windows line break, so those are made plain and put back.
  const windows = options.regex && /\r\n/.test(text) && !/(?<!\r)\n/.test(text);
  let result = windows ? text.replace(/\r\n/g, "\n") : text;
  const reports = rules.map((rule): RuleReport => {
    if (!rule.find) return { count: 0 };
    const built = buildPattern(
      windows ? rule.find.replace(/\\r\??\\n/g, "\\n") : rule.find,
      options,
    );
    if (!built.ok) return { count: 0, error: built.error };
    const template = readEscapes(rule.replace);
    const adaptCase =
      !options.regex && !options.matchCase && options.keepCapitals;
    let count = 0;
    result = result.replace(built.regex, (...args: unknown[]) => {
      count++;
      const match = args[0] as string;
      if (!options.regex)
        return adaptCase ? matchCapitals(template, match) : template;
      const named = typeof args.at(-1) === "object" && args.at(-1) !== null;
      const tail = named ? 3 : 2;
      const captures = args.slice(1, -tail) as (string | undefined)[];
      const offset = args.at(-tail) as number;
      const input = args.at(-tail + 1) as string;
      return expandReplacement(
        template,
        match,
        captures,
        named ? (args.at(-1) as Record<string, string | undefined>) : undefined,
        input.slice(0, offset),
        input.slice(offset + match.length),
      );
    });
    return { count };
  });
  return {
    text: windows ? result.replace(/\n/g, "\r\n") : result,
    rules: reports,
    total: reports.reduce((sum, report) => sum + report.count, 0),
  };
};
