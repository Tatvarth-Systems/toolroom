/** One part of a pattern with its meaning; parts inside a group have a higher depth. */
export type RegexPart = { text: string; meaning: string; depth: number };

export type Explanation = { parts: RegexPart[]; warnings: string[] };

const ESCAPES: Record<string, string> = {
  d: "a digit, 0 to 9",
  D: "anything except a digit",
  w: "a letter A to Z, a digit or _",
  W: "anything except a letter, digit or _",
  s: "a space, tab or line break",
  S: "anything except a space, tab or line break",
  b: "the edge of a word",
  B: "a place that isn't the edge of a word",
  n: "a line break",
  r: "a carriage return",
  t: "a tab",
  v: "a vertical tab",
  f: "a form feed",
  "0": "a null character",
};
/** Escapes that match a place rather than a character. */
const PLACES = new Set(["b", "B"]);
const QUANTIFIER = /(?:[*+?]|\{\d+(?:,\d*)?\})\??/y;
const ESCAPE =
  /\\(?:u\{[\da-f]+\}|u[\da-f]{4}|x[\da-f]{2}|c[a-z]|[pP]\{[^}]*\}|k<[^>]*>|[1-9]\d*|[\s\S])/iy;

/** Says how often something repeats. */
const describeQuantifier = (quantifier: string): string => {
  const lazy = quantifier.length > 1 && quantifier.endsWith("?");
  const body = lazy ? quantifier.slice(0, -1) : quantifier;
  const [, min, comma, max] = /^\{(\d+)(,?)(\d*)\}$/.exec(body) ?? [];
  const count =
    body === "*"
      ? "any number of times, or not at all"
      : body === "+"
        ? "one or more times"
        : body === "?"
          ? "once or not at all"
          : !comma
            ? `exactly ${min} ${min === "1" ? "time" : "times"}`
            : max
              ? `${min} to ${max} times`
              : `${min} or more times`;
  return `${count}${lazy ? ", as few as possible" : ""}`;
};

/** Says what an escape such as \d or \u20b9 stands for. */
const describeEscape = (escape: string): string => {
  const kind = escape[1];
  if (/^\\[1-9]/.test(escape))
    return `the same text that group ${escape.slice(1)} matched`;
  if (escape.startsWith("\\k<"))
    return `the same text that group "${escape.slice(3, -1)}" matched`;
  if (/^\\p\{/i.test(escape))
    return `${kind === "P" ? "any character without" : "a character with"} the Unicode property ${escape.slice(3, -1)}`;
  if (/^\\(?:u|x)[\da-f{]/i.test(escape)) {
    const code = parseInt(escape.replace(/[^\da-f]/gi, ""), 16);
    return code <= 0x10ffff
      ? `the character "${String.fromCodePoint(code)}"`
      : "a character by its number";
  }
  return ESCAPES[kind] ?? `the character "${escape.slice(1)}"`;
};

/** Returns the index just after the ] that closes a character class. */
const classEnd = (pattern: string, start: number, nested: boolean): number => {
  let depth = 0;
  for (let i = start; i < pattern.length; i++) {
    if (pattern[i] === "\\") i += 1;
    else if (pattern[i] === "[" && (nested || !depth)) depth += 1;
    else if (pattern[i] === "]" && --depth === 0) return i + 1;
  }
  return pattern.length;
};

/** Says what a character class such as [a-z_] allows. */
const describeClass = (text: string, nested: boolean): string => {
  const negated = text[1] === "^";
  const body = text.slice(negated ? 2 : 1, -1);
  if (!body)
    return negated ? "any character at all" : "nothing, so it never matches";
  if (nested && /\[|--|&&|\\q/.test(body))
    return `one character from the set ${text}`;
  const items: string[] = [];
  const token =
    /\\(?:u\{[^}]*\}|u[\da-f]{4}|x[\da-f]{2}|c[a-z]|[pP]\{[^}]*\}|[\s\S])|[\s\S]/giu;
  const tokens = body.match(token) ?? [];
  let plain = "";
  /** Adds the single characters collected so far. */
  const flush = () => {
    if (plain) items.push([...plain].join(" "));
    plain = "";
  };
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i + 1] === "-" && tokens[i + 2] !== undefined) {
      flush();
      items.push(`${tokens[i]} to ${tokens[i + 2]}`);
      i += 2;
    } else if (tokens[i] === "\\b") {
      flush();
      items.push("a backspace");
    } else if (/^\\[a-z]/i.test(tokens[i])) {
      flush();
      items.push(describeEscape(tokens[i]));
    } else if (tokens[i] === " ") {
      flush();
      items.push("a space");
    } else plain += tokens[i].replace(/^\\/, "");
  }
  flush();
  return `${negated ? "any character except" : "one of"}: ${items.join(", ")}`;
};

const GROUPS: [RegExp, (match: RegExpExecArray) => string][] = [
  [/^\(\?:/, () => "a group, not captured"],
  [/^\(\?=/, () => "only if followed by"],
  [/^\(\?!/, () => "only if not followed by"],
  [/^\(\?<=/, () => "only if preceded by"],
  [/^\(\?<!/, () => "only if not preceded by"],
  [/^\(\?<([^>]+)>/, (match) => `a group named "${match[1]}"`],
  [
    /^\(\?([a-z]*)(?:-([a-z]+))?:/,
    (match) =>
      `a group with ${[match[1] && `${match[1]} switched on`, match[2] && `${match[2]} switched off`].filter(Boolean).join(" and ")}`,
  ],
];

/** Explains a valid JavaScript pattern part by part, and warns about patterns that can hang. */
export const explainRegex = (pattern: string, flags: string): Explanation => {
  const parts: RegexPart[] = [];
  const warnings: string[] = [];
  const unicode = /[uv]/.test(flags);
  let i = 0;
  let groups = 0;

  /** Reads a repeat sign at the current position. */
  const readQuantifier = (): string => {
    QUANTIFIER.lastIndex = i;
    const found = QUANTIFIER.exec(pattern)?.[0] ?? "";
    i += found.length;
    return found;
  };
  /** Adds a part, together with the repeat sign that follows it. */
  const add = (text: string, meaning: string, depth: number): boolean => {
    const quantifier = readQuantifier();
    parts.push({
      text: text + quantifier,
      meaning: quantifier
        ? `${meaning}, ${describeQuantifier(quantifier)}`
        : meaning,
      depth,
    });
    return isOpen(quantifier);
  };
  /** Returns whether a repeat sign has no upper limit. */
  const isOpen = (quantifier: string) => /^(?:[*+]|\{\d+,\})/.test(quantifier);

  /** Reads one level of the pattern; returns whether something in it repeats without limit. */
  const read = (depth: number): boolean => {
    let repeats = false;
    let literal = "";
    /** Adds the ordinary characters collected so far as one part. */
    const flush = () => {
      if (literal)
        parts.push({ text: literal, meaning: `the text "${literal}"`, depth });
      literal = "";
    };
    while (i < pattern.length && pattern[i] !== ")") {
      const char = pattern[i];
      if (char === "|") {
        flush();
        i += 1;
        parts.push({ text: "|", meaning: "or", depth });
      } else if (char === "(") {
        flush();
        const rest = pattern.slice(i, i + 80);
        const kind = GROUPS.map(
          ([test, say]) => [test.exec(rest), say] as const,
        ).find(([match]) => match);
        const opening = kind?.[0]?.[0] ?? "(";
        const captured = opening === "(" || /^\(\?<[^=!]/.test(opening);
        if (captured) groups += 1;
        const meaning = kind?.[0]
          ? kind[1](kind[0]) + (captured ? ` (group ${groups})` : "")
          : `group ${groups}`;
        const part: RegexPart = { text: opening, meaning, depth };
        parts.push(part);
        i += opening.length;
        const inner = read(depth + 1);
        i += 1;
        const quantifier = readQuantifier();
        part.text += `…)${quantifier}`;
        if (quantifier) part.meaning += `, ${describeQuantifier(quantifier)}`;
        if (inner && isOpen(quantifier))
          warnings.push(
            `${part.text} repeats a group that already repeats inside. On text that almost matches, this can take extremely long.`,
          );
        repeats ||= inner || isOpen(quantifier);
      } else if (char === "[") {
        flush();
        const nested = flags.includes("v");
        const end = classEnd(pattern, i, nested);
        const text = pattern.slice(i, end);
        i = end;
        repeats = add(text, describeClass(text, nested), depth) || repeats;
      } else if (char === "\\") {
        ESCAPE.lastIndex = i;
        const escape = ESCAPE.exec(pattern)?.[0] ?? pattern.slice(i, i + 2);
        const next = pattern[i + escape.length] ?? "";
        // An escaped sign such as \. reads best as part of the text around it.
        if (/^\\[^\da-z]$/i.test(escape) && !/[*+?{]/.test(next)) {
          literal += escape[1];
          i += escape.length;
          continue;
        }
        flush();
        i += escape.length;
        const meaning = describeEscape(escape);
        if (PLACES.has(escape[1])) parts.push({ text: escape, meaning, depth });
        else repeats = add(escape, meaning, depth) || repeats;
      } else if (char === "^" || char === "$") {
        flush();
        i += 1;
        const place = char === "^" ? "the start" : "the end";
        parts.push({
          text: char,
          meaning: `${place} of ${flags.includes("m") ? "a line" : "the text"}`,
          depth,
        });
      } else if (char === ".") {
        flush();
        i += 1;
        repeats =
          add(
            ".",
            flags.includes("s")
              ? "any character, line breaks too"
              : "any character except a line break",
            depth,
          ) || repeats;
      } else {
        const text = unicode
          ? String.fromCodePoint(pattern.codePointAt(i)!)
          : char;
        QUANTIFIER.lastIndex = i + text.length;
        if (QUANTIFIER.test(pattern)) {
          flush();
          i += text.length;
          repeats = add(text, `the character "${text}"`, depth) || repeats;
        } else {
          literal += text;
          i += text.length;
        }
      }
    }
    flush();
    return repeats;
  };

  read(0);
  return { parts, warnings };
};
