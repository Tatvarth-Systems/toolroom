import { readJsonText, sortJsonText, writeJsonText } from "../_kit/json-text";

export type Indent = "2" | "4" | "tab";

export type JsonError = {
  message: string;
  /** 1-based line of the error, when the browser reports a position. */
  line?: number;
  /** 1-based column of the error, when the browser reports a position. */
  column?: number;
};

export type JsonResult =
  | { ok: true; value: unknown; output: string }
  | { ok: false; error: JsonError };

export type FormatOptions = { indent: Indent; sortKeys: boolean };

/** Converts an indent option into the `space` argument for JSON.stringify. */
const indentValue = (indent: Indent): string | number =>
  indent === "tab" ? "\t" : Number(indent);

/** Converts a 0-based character offset into a 1-based line and column. */
export const positionToLineColumn = (
  text: string,
  position: number,
): { line: number; column: number } => {
  const before = text.slice(0, position).split("\n");
  return { line: before.length, column: before[before.length - 1].length + 1 };
};

/** Converts a 1-based line and column back into a 0-based character offset. */
export const lineColumnToOffset = (
  text: string,
  line: number,
  column: number,
): number => {
  const lines = text.split("\n").slice(0, line - 1);
  return Math.min(
    lines.reduce((sum, current) => sum + current.length + 1, 0) + column - 1,
    text.length,
  );
};

/** Pulls a line and column out of a JSON.parse error, whichever browser produced it. */
export const locateParseError = (
  text: string,
  message: string,
): Pick<JsonError, "line" | "column"> => {
  // Firefox: "... at line 2 column 5 of the JSON data"
  const lineColumn = /line (\d+) column (\d+)/i.exec(message);
  if (lineColumn) {
    return { line: Number(lineColumn[1]), column: Number(lineColumn[2]) };
  }
  // Chrome, Edge, Node: "... in JSON at position 17"
  const position = /position (\d+)/i.exec(message);
  if (position) return positionToLineColumn(text, Number(position[1]));
  // Safari reports no position.
  return {};
};

class JsonSyntaxError extends Error {
  constructor(
    message: string,
    readonly offset: number,
  ) {
    super(message);
  }
}

const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;

/**
 * Finds the first syntax error in a JSON string with a plain-English message.
 * Browsers word JSON.parse errors differently and some omit the position, so
 * this gives every visitor the same, precise feedback. Returns undefined for valid JSON.
 */
export const findJsonError = (
  text: string,
): { offset: number; message: string } | undefined => {
  let i = 0;

  /** Throws a syntax error at the current offset. */
  const fail = (message: string): never => {
    throw new JsonSyntaxError(message, i);
  };
  /** Describes the character at the current offset for error messages. */
  const found = (): string =>
    i >= text.length ? "the end of the input" : `"${text[i]}"`;
  /** Skips whitespace, and reports comments, which JSON doesn't allow. */
  const skipWhitespace = () => {
    while (i < text.length && " \t\n\r".includes(text[i])) i++;
    if (text.startsWith("//", i) || text.startsWith("/*", i)) {
      fail("Comments aren't allowed in JSON");
    }
  };
  /** Consumes a double-quoted string, checking escapes and control characters. */
  const readString = () => {
    i++;
    while (i < text.length) {
      const char = text[i];
      if (char === '"') {
        i++;
        return;
      }
      if (char === "\\") {
        const next = text[i + 1];
        if (next !== undefined && '"\\/bfnrt'.includes(next)) i += 2;
        else if (
          next === "u" &&
          /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))
        )
          i += 6;
        else fail("Invalid escape sequence in string");
        continue;
      }
      if (char.charCodeAt(0) < 0x20) {
        fail(
          "Line breaks and tabs inside strings must be escaped (use \\n or \\t)",
        );
      }
      i++;
    }
    fail("Unterminated string: missing closing double quote");
  };
  /** Consumes a number in JSON's strict format. */
  const readNumber = () => {
    NUMBER.lastIndex = i;
    const match = NUMBER.exec(text);
    if (!match) fail(`Invalid number starting at ${found()}`);
    i += match![0].length;
  };
  /** Consumes the items of an array, rejecting trailing commas. */
  const readArray = () => {
    i++;
    skipWhitespace();
    if (text[i] === "]") {
      i++;
      return;
    }
    for (;;) {
      readValue();
      skipWhitespace();
      if (text[i] === "]") {
        i++;
        return;
      }
      if (text[i] !== ",")
        fail(`Expected "," or "]" after array item, found ${found()}`);
      i++;
      skipWhitespace();
      if (text[i] === "]") fail("Trailing commas aren't allowed in JSON");
    }
  };
  /** Consumes the members of an object, checking quoted keys, colons and commas. */
  const readObject = () => {
    i++;
    skipWhitespace();
    if (text[i] === "}") {
      i++;
      return;
    }
    for (;;) {
      skipWhitespace();
      if (text[i] === "'")
        fail("Property names must use double quotes, not single quotes");
      if (text[i] !== '"')
        fail(`Expected a property name in double quotes, found ${found()}`);
      readString();
      skipWhitespace();
      if (text[i] !== ":")
        fail(`Expected ":" after property name, found ${found()}`);
      i++;
      readValue();
      skipWhitespace();
      if (text[i] === "}") {
        i++;
        return;
      }
      if (text[i] !== ",")
        fail(`Expected "," or "}" after property value, found ${found()}`);
      i++;
      skipWhitespace();
      if (text[i] === "}") fail("Trailing commas aren't allowed in JSON");
    }
  };
  /** Consumes any JSON value. */
  const readValue = () => {
    skipWhitespace();
    const char = text[i];
    if (char === "{") return readObject();
    if (char === "[") return readArray();
    if (char === '"') return readString();
    if (char === "'") fail("Strings must use double quotes, not single quotes");
    if (char === "-" || (char >= "0" && char <= "9")) return readNumber();
    const literal = ["true", "false", "null"].find((word) =>
      text.startsWith(word, i),
    );
    if (literal) {
      i += literal.length;
      return;
    }
    fail(`Expected a value, found ${found()}`);
  };

  try {
    readValue();
    skipWhitespace();
    if (i < text.length)
      fail(`Unexpected ${found()} after the end of the JSON value`);
    return undefined;
  } catch (error) {
    if (error instanceof JsonSyntaxError) {
      return { offset: error.offset, message: error.message };
    }
    // Absurdly deep nesting can overflow the stack; fall back to the browser's message.
    return undefined;
  }
};

/** Returns a copy of the value with object keys sorted alphabetically at every depth. */
export const sortKeysDeep = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [
          key,
          sortKeysDeep((value as Record<string, unknown>)[key]),
        ]),
    );
  }
  return value;
};

/** Parses JSON, returning the value or a readable error with its location. */
export const parseJson = (
  text: string,
): { ok: true; value: unknown } | { ok: false; error: JsonError } => {
  if (!text.trim()) {
    return { ok: false, error: { message: "Enter some JSON to get started." } };
  }
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    const found = findJsonError(text);
    if (found) {
      return {
        ok: false,
        error: {
          message: found.message,
          ...positionToLineColumn(text, found.offset),
        },
      };
    }
    const message = error instanceof Error ? error.message : "Invalid JSON.";
    return {
      ok: false,
      error: { message, ...locateParseError(text, message) },
    };
  }
};

/** Writes checked JSON again from its text, so that long numbers aren't rounded and repeated keys stay. */
const rewrite = (
  text: string,
  value: unknown,
  indent: string | number,
  sortKeys: boolean,
): string => {
  try {
    const node = readJsonText(text);
    return writeJsonText(
      sortKeys ? sortJsonText(node) : node,
      typeof indent === "number" ? " ".repeat(indent) : indent,
    );
  } catch {
    // Absurdly deep nesting can overflow the stack here.
    return JSON.stringify(value, null, indent);
  }
};

/** Pretty-prints JSON with the chosen indentation, optionally sorting keys. */
export const formatJson = (
  text: string,
  options: FormatOptions,
): JsonResult => {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  const value = options.sortKeys ? sortKeysDeep(parsed.value) : parsed.value;
  return {
    ok: true,
    value,
    output: rewrite(text, value, indentValue(options.indent), options.sortKeys),
  };
};

/** Removes all insignificant whitespace from JSON, optionally sorting keys. */
export const minifyJson = (
  text: string,
  options: Pick<FormatOptions, "sortKeys">,
): JsonResult => {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  const value = options.sortKeys ? sortKeysDeep(parsed.value) : parsed.value;
  return {
    ok: true,
    value,
    output: rewrite(text, value, "", options.sortKeys),
  };
};

/** Returns the UTF-8 size of a string in bytes. */
export const byteSize = (text: string): number =>
  new TextEncoder().encode(text).length;

/** Formats a byte count as B, KB or MB. */
export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
};
