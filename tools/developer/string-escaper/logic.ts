import { failure, success, type Result } from "../_kit/result";

export type EscapeFormat =
  | "json"
  | "javascript"
  | "python"
  | "sql"
  | "mysql"
  | "regex"
  | "bash"
  | "powershell"
  | "csv";

/** PowerShell ends a text in single quotes at any of these: straight and curly ones. */
const POWERSHELL_QUOTES = "'\u2018\u2019\u201a\u201b";

/** Characters each language writes as a backslash and a letter. */
const JSON_LETTERS: Record<string, string> = {
  "\b": "b",
  "\f": "f",
  "\n": "n",
  "\r": "r",
  "\t": "t",
};
const SCRIPT_LETTERS: Record<string, string> = { ...JSON_LETTERS, "\v": "v" };
const MYSQL_LETTERS: Record<string, string> = {
  "\0": "0",
  "\b": "b",
  "\n": "n",
  "\r": "r",
  "\t": "t",
  "\x1a": "Z",
};

/** Writes a character as \xHH or \uHHHH. */
const hexEscape = (char: string, short: boolean): string => {
  const hex = char.charCodeAt(0).toString(16);
  return short && hex.length <= 2
    ? `\\x${hex.padStart(2, "0")}`
    : `\\u${hex.padStart(4, "0")}`;
};

/** Escapes backslashes, one kind of quote and control characters for a quoted string. */
const backslashEscape = (
  text: string,
  quote: string,
  letters: Record<string, string>,
  short: boolean,
): string =>
  text.replace(/[\\"'\u0000-\u001f\u007f\u2028\u2029]/g, (char) => {
    if (char === "\\" || char === quote) return `\\${char}`;
    if (char === '"' || char === "'") return char;
    return letters[char] ? `\\${letters[char]}` : hexEscape(char, short);
  });

/** Escapes text for a format; `quoted` adds the surrounding quotes the format uses. */
export const escapeString = (
  text: string,
  format: EscapeFormat,
  quoted: boolean,
): string => {
  /** Adds the quotes when they are wanted. */
  const wrap = (body: string, quote: string) =>
    quoted ? `${quote}${body}${quote}` : body;
  switch (format) {
    case "json":
      return wrap(backslashEscape(text, '"', JSON_LETTERS, false), '"');
    case "javascript":
      return wrap(backslashEscape(text, '"', SCRIPT_LETTERS, true), '"');
    case "python":
      return wrap(backslashEscape(text, '"', SCRIPT_LETTERS, true), '"');
    case "sql":
      return wrap(text.replaceAll("'", "''"), "'");
    case "powershell":
      return wrap(
        text.replace(new RegExp(`[${POWERSHELL_QUOTES}]`, "g"), "$&$&"),
        "'",
      );
    case "mysql":
      return wrap(
        text.replace(
          /[\\'\0\b\n\r\t\x1a]/g,
          (char) => `\\${MYSQL_LETTERS[char] ?? char}`,
        ),
        "'",
      );
    case "regex":
      return text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
    case "bash":
      return wrap(text.replaceAll("'", "'\\''"), "'");
    case "csv":
      return quoted || /[",\r\n]/.test(text)
        ? `"${text.replaceAll('"', '""')}"`
        : text;
  }
};

/** What each format's backslash codes mean when reading them back. */
const READ_LETTERS: Record<string, string> = {
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
};

/** Decodes backslash escapes; strict JSON rejects codes it doesn't define, others follow their language. */
const readBackslashes = (
  text: string,
  format: "json" | "javascript" | "python" | "mysql",
): Result<string> => {
  let output = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== "\\") {
      output += text[i];
      continue;
    }
    const rest = text.slice(i + 1, i + 12);
    const next = rest[0];
    if (next === undefined)
      return failure("The text ends with a lone backslash.");
    const code =
      format !== "mysql" &&
      (/^u([0-9a-fA-F]{4})/.exec(rest) ??
        (format === "javascript" && /^u\{([0-9a-fA-F]{1,6})\}/.exec(rest)) ??
        null);
    const long = format === "python" && /^U([0-9a-fA-F]{8})/.exec(rest);
    const short =
      (format === "javascript" || format === "python") &&
      /^x([0-9a-fA-F]{2})/.exec(rest);
    const octal = format === "python" && /^[0-7]{1,3}/.exec(rest)?.[0];
    if (octal) {
      output += String.fromCharCode(Number.parseInt(octal, 8));
      i += octal.length;
      continue;
    }
    const found = code || long || short;
    if (found) {
      const point = Number.parseInt(found[1], 16);
      if (point > 0x10ffff)
        return failure(`\\${found[0]} is beyond the last Unicode character.`);
      output += String.fromCodePoint(point);
      i += found[0].length;
      continue;
    }
    i++;
    if ("\\\"'/".includes(next) && !(format === "json" && next === "'")) {
      // Python keeps the backslash of codes it doesn't know, such as \/.
      output += format === "python" && next === "/" ? "\\/" : next;
    } else if (next in READ_LETTERS && !(format === "mysql" && next === "f")) {
      output += READ_LETTERS[next];
    } else if (format === "json") {
      return failure(
        `\\${next} isn't allowed in JSON (character ${i}). JSON only has \\" \\\\ \\/ \\b \\f \\n \\r \\t and \\u with four hex digits.`,
      );
    } else if ("xu".includes(next) && format !== "mysql") {
      return failure(`\\${next} needs hex digits after it (character ${i}).`);
    } else if (next === "0" && !/\d/.test(rest[1] ?? "")) output += "\0";
    else if (next === "v" && format !== "mysql") output += "\v";
    else if (next === "a" && format === "python") output += "\x07";
    else if (next === "Z" && format === "mysql") output += "\x1a";
    else if (next === "\n" && format !== "mysql") continue;
    // Outside of LIKE, MySQL keeps the backslash of \% and \_ too.
    else
      output +=
        format === "python" || (format === "mysql" && "%_".includes(next))
          ? `\\${next}`
          : next;
  }
  return success(output);
};

/** Reads a shell word: single quotes, double quotes and backslashes. */
const readBash = (text: string): Result<string> => {
  let output = "";
  let quote = "";
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quote === "'") {
      if (char === "'") quote = "";
      else output += char;
    } else if (char === "\\") {
      const next = text[++i];
      if (next === undefined)
        return failure("The text ends with a lone backslash.");
      if (quote && !'$`"\\\n'.includes(next)) output += "\\";
      if (next !== "\n") output += next;
    } else if (char === quote) quote = "";
    else if (!quote && (char === "'" || char === '"')) quote = char;
    else output += char;
  }
  return quote
    ? failure(`A ${quote} quote is opened but never closed.`)
    : success(output);
};

/** Removes one pair of matching quotes around the text, when there is one. */
const stripQuotes = (text: string, quotes: string): string =>
  text.length > 1 && quotes.includes(text[0]) && text.at(-1) === text[0]
    ? text.slice(1, -1)
    : text;

/** Turns an escaped string, with or without its quotes, back into plain text. */
export const unescapeString = (
  text: string,
  format: EscapeFormat,
): Result<string> => {
  const trimmed = text.trim();
  // Spaces around quotes don't belong to the text, but those of a text without quotes do.
  const body = /^(["'`])[\s\S]*\1$/.test(trimmed) ? trimmed : text;
  switch (format) {
    case "json":
      return readBackslashes(stripQuotes(body, '"'), format);
    case "javascript":
      return readBackslashes(stripQuotes(body, "\"'`"), format);
    case "python":
      return readBackslashes(stripQuotes(body, "\"'"), format);
    case "mysql":
      return readBackslashes(
        stripQuotes(body, "\"'").replaceAll("''", "'"),
        format,
      );
    case "sql":
      return success(stripQuotes(body, "'").replaceAll("''", "'"));
    case "powershell":
      return success(
        stripQuotes(body, "'").replace(
          new RegExp(`([${POWERSHELL_QUOTES}])[${POWERSHELL_QUOTES}]`, "g"),
          "$1",
        ),
      );
    case "regex":
      return success(text.replace(/\\([^A-Za-z0-9\s])/g, "$1"));
    case "bash":
      return readBash(trimmed);
    case "csv":
      return success(stripQuotes(body, '"').replaceAll('""', '"'));
  }
};
