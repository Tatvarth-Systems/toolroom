import { JSONPath } from "jsonpath-plus";

import { isJsonObject, toJsonPath, type Segment } from "../_table/json-path";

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
  try {
    const found = JSONPath({
      path: expression,
      json: json as object,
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
        value: match.value,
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
