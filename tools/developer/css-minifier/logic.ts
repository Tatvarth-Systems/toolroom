import { failureAt, type CodeResult } from "../_kit/code-result";

type Item =
  | { type: "rule"; prelude: string; items: Item[] }
  | { type: "statement"; text: string }
  | { type: "comment"; text: string };

/** Text whose strings, addresses, escapes and comments are swapped for tokens, so patterns can't touch them. */
type Protected = {
  text: string;
  /** The original pieces, by token number. */
  pieces: string[];
  /** Where each token starts in `text` and in the input, for error positions. */
  shifts: { at: number; original: number }[];
};

/** Stands where a comment was the only thing between two words. */
const JOINT = "\u0003";
const TOKEN = /\u0001[a-z](\d+)\u0002/g;
/** A licence comment at the start of a statement. */
const LEADING_COMMENT = /^\s*(\u0001c\d+\u0002)/;
const WORD_END = /[\w%\u0080-\uffff\u0002-]$/;
const WORD_START = /[\w%.#\u0080-\uffff\\-]/;
const URL_START = /url\(\s*(?!["'\s])/iy;
const ESCAPE = /\\(?:[\da-f]{1,6}\s?|[^\n])/iy;

/** Swaps everything that must survive untouched for tokens and drops ordinary comments. */
const protect = (css: string, keepLicences: boolean): CodeResult<Protected> => {
  const pieces: string[] = [];
  const shifts: Protected["shifts"] = [{ at: 0, original: 0 }];
  let text = "";
  let i = 0;
  /** Replaces the input up to `end` with a token. */
  const swap = (kind: string, end: number) => {
    text += `\u0001${kind}${pieces.length}\u0002`;
    pieces.push(css.slice(i, end));
    i = end;
    shifts.push({ at: text.length, original: end });
  };
  while (i < css.length) {
    const char = css[i];
    if (css.startsWith("/*", i)) {
      const end = css.indexOf("*/", i + 2);
      if (end < 0) return failureAt(css, i, "This comment is never closed");
      if (keepLicences && css[i + 2] === "!") swap("c", end + 2);
      else {
        // `1px/**/2px` is two values, so something has to take the comment's place.
        if (
          WORD_END.test(text.slice(-1)) &&
          WORD_START.test(css[end + 2] ?? "")
        )
          text += JOINT;
        i = end + 2;
        shifts.push({ at: text.length, original: i });
      }
      continue;
    }
    if (char === '"' || char === "'") {
      let end = i + 1;
      while (end < css.length && css[end] !== char && css[end] !== "\n")
        end += css[end] === "\\" ? 2 : 1;
      if (css[end] !== char)
        return failureAt(css, i, "This text is missing its end quote");
      swap("s", end + 1);
      continue;
    }
    URL_START.lastIndex = i;
    if (URL_START.test(css) && !/[\w-]/.test(text.slice(-1))) {
      const end = css.indexOf(")", i);
      if (end < 0) return failureAt(css, i, "This url( is never closed");
      const address = css.slice(i, end + 1);
      swap("u", end + 1);
      pieces[pieces.length - 1] = address.replace(
        /^(url\()\s*([\s\S]*?)\s*\)$/i,
        "$1$2)",
      );
      continue;
    }
    ESCAPE.lastIndex = i;
    const escape = ESCAPE.exec(css)?.[0];
    if (escape) {
      swap("e", i + escape.length);
      continue;
    }
    text += char;
    i += 1;
  }
  return { ok: true, value: { text, pieces, shifts } };
};

/** Splits protected CSS into rules and statements, following nested blocks. */
const parse = (css: string, source: Protected): CodeResult<Item[]> => {
  const { text, shifts } = source;
  /** Reports a problem at a place in the protected text, using its position in the input. */
  const fail = (at: number, message: string) => {
    const shift = shifts.findLast((item) => item.at <= at) ?? shifts[0];
    return failureAt(css, shift.original + at - shift.at, message);
  };
  const root: Item[] = [];
  const open: { items: Item[]; at: number }[] = [];
  let items = root;
  let start = 0;
  let round = 0;
  let roundAt = 0;
  /** Curly brackets inside the value of a custom property. */
  let curly = 0;

  /** Returns the current segment, after moving any licence comments at its start into the list. */
  const takeSegment = (end: number): string => {
    let segment = text.slice(start, end);
    for (
      let found = LEADING_COMMENT.exec(segment);
      found;
      found = LEADING_COMMENT.exec(segment)
    ) {
      items.push({ type: "comment", text: found[1] });
      segment = segment.slice(found[0].length);
    }
    start = end + 1;
    return segment.trim();
  };
  /** Adds the current segment as a declaration or a rule such as @import. */
  const addStatement = (end: number) => {
    const segment = takeSegment(end);
    if (segment) items.push({ type: "statement", text: segment });
  };

  // Sass and Less allow // comments, but in CSS they swallow the rule that follows.
  const slashes = /(?:^|[;{}])\s*(\/\/)/.exec(text);
  if (slashes)
    return fail(
      slashes.index + slashes[0].length - 2,
      "CSS has no // comments. Use /* */, or compile Sass or Less to CSS first",
    );

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === "(") {
      if (!round) roundAt = i;
      round += 1;
    } else if (char === ")") {
      if (!round) return fail(i, "This ) has no matching (");
      round -= 1;
    } else if (round) {
      if (char === "{" || char === "}")
        return fail(roundAt, "This ( is never closed");
    } else if (curly) {
      if (char === "{") curly += 1;
      else if (char === "}") curly -= 1;
    } else if (char === ";") addStatement(i);
    else if (char === "{") {
      if (/^\s*--[^\s:{]+\s*:/.test(text.slice(start, i))) {
        curly = 1;
        continue;
      }
      const prelude = takeSegment(i);
      if (!prelude) return fail(i, "This { has no selector before it");
      const rule: Item = { type: "rule", prelude, items: [] };
      items.push(rule);
      open.push({ items, at: i });
      items = rule.items;
    } else if (char === "}") {
      const parent = open.pop();
      if (!parent) return fail(i, "This } has no matching {");
      addStatement(i);
      items = parent.items;
    }
  }
  if (round) return fail(roundAt, "This ( is never closed");
  const unclosed = open.at(-1);
  if (unclosed || curly)
    return fail(unclosed?.at ?? start, "This { is never closed");
  addStatement(text.length);
  return { ok: true, value: root };
};

/** Collapses spacing and removes it after ( and before ) and around commas. */
const tighten = (text: string): string =>
  text
    .replace(/[\s\u0003]+/g, " ")
    .replace(/ ?, ?/g, ",")
    .replace(/\( /g, "(")
    .replace(/ \)/g, ")")
    .trim();

/** Shortens the start of a rule: a selector, or an at-rule such as @media. */
const minifyPrelude = (prelude: string): string => {
  if (!prelude.startsWith("@"))
    return (
      // `.a/**/.b` is one element, so a space there would change what is selected.
      tighten(
        prelude.replace(/\u0003(?=[.#\\])/g, "").replaceAll(JOINT, "/**/"),
      ).replace(/ ?([>~+]) ?/g, "$1")
    );
  // In brackets that hold a selector, `a :hover` and `a:hover` differ.
  return /^@scope|selector\(/i.test(prelude)
    ? tighten(prelude)
    : tighten(prelude).replace(/\(([\w-]+) ?: ?/g, "($1:");
};

/** Shortens one declaration without changing what it means. */
const minifyStatement = (statement: string): string => {
  if (statement.startsWith("@")) return minifyPrelude(statement);
  const colon = statement.indexOf(":");
  if (colon < 0) return tighten(statement);
  const name = statement.slice(0, colon).trim();
  const value = statement.slice(colon + 1);
  if (name.startsWith("--"))
    // Scripts can read custom properties as text, so only the spacing is touched.
    return `${name}:${value.replace(/[\s\u0003]+/g, " ").trim() || " "}`;
  const short = tighten(value)
    .replace(/ ?! ?/g, "!")
    .replace(/ ?\/ ?/g, "/")
    .replace(/(?<![\w.#])0+(\.\d)/g, "$1");
  return `${name}:${
    // Old Internet Explorer filters need every digit of a colour.
    /progid/i.test(short)
      ? short
      : short.replace(
          /#([\da-f])\1([\da-f])\2([\da-f])\3(?:([\da-f])\4)?(?![\w-])/gi,
          "#$1$2$3$4",
        )
  }`;
};

/** Writes items back as compact CSS, leaving out rules that hold nothing. */
const write = (items: readonly Item[], parent = ""): string => {
  const parts = items.flatMap((item) => {
    if (item.type === "comment") return [{ text: item.text, ends: true }];
    if (item.type === "statement")
      return [{ text: minifyStatement(item.text), ends: false }];
    const prelude = minifyPrelude(item.prelude);
    const inner = write(item.items, prelude);
    // An empty @layer still sets the order of layers, so only empty selectors go.
    return inner || prelude.startsWith("@") || /keyframes/i.test(parent)
      ? [{ text: `${prelude}{${inner}}`, ends: true }]
      : [];
  });
  return parts
    .map(({ text, ends }, index) =>
      ends || (parent && index === parts.length - 1) ? text : `${text};`,
    )
    .join("");
};

/** Minifies CSS: removes comments and spacing, and shortens colours and decimals. */
export const minifyCss = (
  css: string,
  keepLicences: boolean,
): CodeResult<string> => {
  const source = protect(css.replace(/^\uFEFF/, ""), keepLicences);
  if (!source.ok) return source;
  const items = parse(css, source.value);
  if (!items.ok) return items;
  return {
    ok: true,
    value: write(items.value).replace(
      TOKEN,
      (_, index: string) => source.value.pieces[Number(index)],
    ),
  };
};
