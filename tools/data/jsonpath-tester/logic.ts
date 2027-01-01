import { JSONPath } from "jsonpath-plus";

import { ExactNumber, exactNumber } from "../_table/exact-json";
import {
  isJsonObject,
  toJsonPath,
  toJsonPointer,
  type Segment,
} from "../_table/json-path";
import { jsonEqual } from "../json-diff/logic";

export type QueryMatch = {
  /** Readable JSONPath of the match, such as $.data[0].id. */
  path: string;
  /** JSON Pointer of the match, such as /data/0/id. */
  pointer: string;
  value: unknown;
};

export type QueryResult =
  | {
      ok: true;
      matches: QueryMatch[];
      total: number;
      expression: string;
      rewritten: boolean;
    }
  | { ok: false; error: string };

const MATCH_LIMIT = 10_000;

/** Finds an unclosed bracket, parenthesis or quote, which the query engine would otherwise ignore silently. */
export const checkBalanced = (expression: string): string | null => {
  const stack: string[] = [];
  const pairs: Record<string, string> = { "]": "[", ")": "(" };
  let quote: string | null = null;
  for (let index = 0; index < expression.length; index += 1) {
    const char = expression[index];
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = null;
    } else if (char === "'" || char === '"') {
      quote = char;
    } else if (char === "[" || char === "(") {
      stack.push(char);
    } else if (char === "]" || char === ")") {
      if (stack.pop() !== pairs[char])
        return `Unexpected “${char}” at character ${index + 1}.`;
    }
  }
  if (quote)
    return `A ${quote === "'" ? "single" : "double"} quote is never closed.`;
  if (stack.length) return `A “${stack[stack.length - 1]}” is never closed.`;
  return null;
};

/** Wraps RFC 9535 style filters such as [?@.price<10] in the parentheses this engine expects: [?(@.price<10)]. */
export const normalizeFilters = (
  expression: string,
): { expression: string; rewritten: boolean } => {
  let out = "";
  let rewritten = false;
  let index = 0;
  while (index < expression.length) {
    if (expression.startsWith("[?", index) && expression[index + 2] !== "(") {
      // Find the bracket that closes this filter, skipping nested brackets and quoted text.
      let depth = 1;
      let quote: string | null = null;
      let end = index + 2;
      for (; end < expression.length && depth > 0; end += 1) {
        const char = expression[end];
        if (quote) {
          if (char === "\\") end += 1;
          else if (char === quote) quote = null;
        } else if (char === "'" || char === '"') quote = char;
        else if (char === "[") depth += 1;
        else if (char === "]") depth -= 1;
      }
      if (depth > 0) return { expression, rewritten: false };
      out += `[?(${expression.slice(index + 2, end - 1).trim()})]`;
      rewritten = true;
      index = end;
    } else {
      out += expression[index];
      index += 1;
    }
  }
  return { expression: out, rewritten };
};

/** Turns a JSON Pointer into path segments by walking the document, so list positions become numbers. */
const segmentsFor = (root: unknown, pointer: string): Segment[] | null => {
  if (pointer === "") return [];
  const segments: Segment[] = [];
  let value = root;
  for (const raw of pointer.slice(1).split("/")) {
    const token = raw.replace(/~1/g, "/").replace(/~0/g, "~");
    if (
      Array.isArray(value) &&
      /^\d+$/.test(token) &&
      Number(token) < value.length
    ) {
      segments.push(Number(token));
      value = value[Number(token)];
    } else if (isJsonObject(value) && Object.hasOwn(value, token)) {
      segments.push(token);
      value = value[token];
    } else {
      return null;
    }
  }
  return segments;
};

/** Steps of a simple path: a name, a position, or a filter that compares one field with one value. */
type PlainStep = Segment | { field: string; value: unknown };

const NAME = String.raw`\.([\p{L}_][\p{L}\p{M}\p{N}_]*)|\['((?:[^'\\]|\\.)*)'\]|\["((?:[^"\\]|\\.)*)"\]`;
const STEP = new RegExp(
  String.raw`(?:${NAME}|\[(-?\d+)\]|\[\?\(\s*@(?:${NAME})\s*==\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|-?\d[\d.eE+-]*|true|false|null)\s*\)\])`,
  "uy",
);

/** Undoes the escapes inside a quoted name or string of a path. */
const unescapePath = (text: string): string =>
  text.replace(
    /\\(?:u([\da-fA-F]{4})|([^]))/g,
    (_, code: string | undefined, char: string) =>
      code
        ? String.fromCharCode(parseInt(code, 16))
        : ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" }[char] ?? char),
  );

/** Reads a path without wildcards, which the query engine would misread for names such as @id; null for any other query. */
const readPlainPath = (expression: string): PlainStep[] | null => {
  if (!expression.startsWith("$")) return null;
  const steps: PlainStep[] = [];
  for (let at = 1; at < expression.length; at = STEP.lastIndex) {
    STEP.lastIndex = at;
    const match = STEP.exec(expression);
    if (!match) return null;
    const name = match[1] ?? match[2] ?? match[3];
    const field = match[5] ?? match[6] ?? match[7];
    const literal = match[8];
    if (match[4] !== undefined) steps.push(Number(match[4]));
    else if (literal === undefined) steps.push(unescapePath(name));
    else
      steps.push({
        field: unescapePath(field),
        value: /^['"]/.test(literal)
          ? unescapePath(literal.slice(1, -1))
          : /^[-\d]/.test(literal)
            ? exactNumber(literal)
            : JSON.parse(literal),
      });
  }
  return steps;
};

/** Follows a simple path and returns the segments of every match; null when the query engine should do it. */
const followPlainPath = (
  json: unknown,
  steps: readonly PlainStep[],
): Segment[][] | null => {
  let found: { segments: Segment[]; value: unknown }[] = [
    { segments: [], value: json },
  ];
  for (const step of steps) {
    const next: typeof found = [];
    for (const { segments, value } of found) {
      const isArray = Array.isArray(value);
      if (isArray && step === "length") return null;
      if (!isArray && !isJsonObject(value)) continue;
      if (typeof step === "object") {
        const children: [Segment, unknown][] = isArray
          ? value.map((item, index) => [index, item])
          : Object.entries(value);
        for (const [key, item] of children)
          if (
            isJsonObject(item) &&
            Object.hasOwn(item, step.field) &&
            jsonEqual(item[step.field], step.value)
          )
            next.push({ segments: [...segments, key], value: item });
      } else if (isArray && typeof step === "number") {
        const index = step < 0 ? value.length + step : step;
        if (index >= 0 && index < value.length)
          next.push({ segments: [...segments, index], value: value[index] });
      } else if (!isArray && Object.hasOwn(value, step))
        next.push({
          segments: [...segments, String(step)],
          value: value[step],
        });
    }
    found = next;
  }
  return found.map(({ segments }) => segments);
};

/** Turns exact numbers into plain ones, which the query engine can compare. */
const plainNumbers = (value: unknown): unknown => {
  if (value instanceof ExactNumber) return Number(value.text);
  if (Array.isArray(value)) return value.map(plainNumbers);
  return isJsonObject(value)
    ? Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, plainNumbers(item)]),
      )
    : value;
};

/** Reads the value at a path that is known to exist. */
const valueAt = (json: unknown, segments: readonly Segment[]): unknown =>
  segments.reduce<unknown>(
    (value, segment) => (value as Record<Segment, unknown>)[segment],
    json,
  );

const FUNCTION = /(?<![\w.$])(length|count|match|search|value)\s*\(/;

/** Runs a JSONPath query in safe mode, which never uses eval, and returns each match with its path. */
export const runQuery = (json: unknown, input: string): QueryResult => {
  const trimmed = input.trim();
  if (!trimmed)
    return {
      ok: false,
      error: "Enter a JSONPath expression, such as $.data[*].id.",
    };
  const unbalanced = checkBalanced(trimmed);
  if (unbalanced) return { ok: false, error: unbalanced };
  const { expression, rewritten } = normalizeFilters(trimmed);
  const steps = readPlainPath(expression);
  const plain = steps && followPlainPath(json, steps);
  if (plain)
    return {
      ok: true,
      matches: plain.slice(0, MATCH_LIMIT).map((segments) => ({
        path: toJsonPath(segments),
        pointer: toJsonPointer(segments),
        value: valueAt(json, segments),
      })),
      total: plain.length,
      expression,
      rewritten,
    };
  const called = FUNCTION.exec(
    expression.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, "''"),
  )?.[1];
  if (called)
    return {
      ok: false,
      error: `${called}() from the newer standard (RFC 9535) isn't supported here. Use plain comparisons, such as @.items.length > 1 or @.id.startsWith('ord_').`,
    };
  try {
    const found = JSONPath({
      path: expression,
      json: plainNumbers(json) as object,
      resultType: "all",
      eval: "safe",
      // A filter that reads a missing field skips that item instead of failing the whole query.
      ignoreEvalErrors: true,
      wrap: true,
    }) as { path: string; pointer: string; value: unknown }[];
    const matches = found.slice(0, MATCH_LIMIT).map((match) => {
      const segments = segmentsFor(json, match.pointer);
      return {
        path: segments ? toJsonPath(segments) : match.path,
        pointer: match.pointer,
        value: segments ? valueAt(json, segments) : match.value,
      };
    });
    return { ok: true, matches, total: found.length, expression, rewritten };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "The expression couldn't be read.";
    return { ok: false, error: message.replace(/^jsonPath:\s*/, "") };
  }
};
