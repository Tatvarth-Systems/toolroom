/** A value in front of an operator. Only numbers and names are read; anything else keeps its place. */
export type Operand = {
  start: number;
  end: number;
  number?: number;
  name?: string;
};

/** One drawing instruction of a page, with its place in the code so that it can be replaced. */
export type Operation = {
  operator: string;
  operands: Operand[];
  start: number;
  end: number;
  /** Places of the settings and the data of a picture written inside the code. */
  picture?: { settings: [number, number]; data: [number, number] };
};

const SPACE = 1;
const DELIMITER = 2;

/** Says for every byte whether it is white space, a delimiter or part of a word. */
const KINDS = new Uint8Array(256);
for (const code of [0, 9, 10, 12, 13, 32]) KINDS[code] = SPACE;
for (const mark of "()<>[]{}/%") KINDS[mark.charCodeAt(0)] = DELIMITER;

const [OPEN, CLOSE, BACKSLASH, LESS, GREATER] = [40, 41, 92, 60, 62];
const [SQUARE, UNSQUARE, SLASH, PERCENT] = [91, 93, 47, 37];

/** Reads a stretch of bytes as plain characters. */
const textOf = (bytes: Uint8Array, start: number, end: number): string =>
  String.fromCharCode(...bytes.subarray(start, end));

/** Finds the end of a text in brackets, which may hold pairs of brackets itself. */
const skipText = (bytes: Uint8Array, start: number): number => {
  let depth = 0;
  for (let at = start; at < bytes.length; at += 1) {
    if (bytes[at] === BACKSLASH) at += 1;
    else if (bytes[at] === OPEN) depth += 1;
    else if (bytes[at] === CLOSE && --depth === 0) return at + 1;
  }
  return bytes.length;
};

/** Skips white space and comments. */
const skipSpace = (bytes: Uint8Array, start: number): number => {
  let at = start;
  while (at < bytes.length) {
    if (bytes[at] === PERCENT)
      while (at < bytes.length && bytes[at] !== 10 && bytes[at] !== 13) at += 1;
    else if (KINDS[bytes[at]] === SPACE) at += 1;
    else break;
  }
  return at;
};

/** Finds the end of a word, such as a number, a name or an operator. */
const skipWord = (bytes: Uint8Array, start: number): number => {
  let at = start;
  while (at < bytes.length && !KINDS[bytes[at]]) at += 1;
  return at;
};

/** Finds the end of the value that starts here, with everything inside it. */
const skipValue = (bytes: Uint8Array, start: number): number => {
  const code = bytes[start];
  if (code === OPEN) return skipText(bytes, start);
  if (code === SLASH) return skipWord(bytes, start + 1);
  const isDict = code === LESS && bytes[start + 1] === LESS;
  if (code === LESS && !isDict) {
    const end = bytes.indexOf(GREATER, start);
    return end < 0 ? bytes.length : end + 1;
  }
  if (code !== SQUARE && !isDict)
    return Math.max(start + 1, skipWord(bytes, start));
  let at = start + (isDict ? 2 : 1);
  for (;;) {
    at = skipSpace(bytes, at);
    if (at >= bytes.length) return at;
    if (bytes[at] === (isDict ? GREATER : UNSQUARE))
      return at + (isDict ? 2 : 1);
    at = skipValue(bytes, at);
  }
};

/** Finds where the data of a picture inside the code ends, at an EI that code follows. */
const findPictureEnd = (bytes: Uint8Array, start: number): number => {
  for (let at = start; at < bytes.length - 1; at += 1) {
    if (bytes[at] !== 69 || bytes[at + 1] !== 73) continue;
    if (at > start && KINDS[bytes[at - 1]] !== SPACE) continue;
    if (at + 2 < bytes.length && KINDS[bytes[at + 2]] !== SPACE) continue;
    const next = bytes.subarray(at + 2, at + 14);
    if (
      next.every((code) => KINDS[code] === SPACE || (code > 31 && code < 127))
    )
      return at;
  }
  return bytes.length;
};

/** Reads page code and passes on each instruction in turn. */
export const readCode = (
  bytes: Uint8Array,
  visit: (operation: Operation) => void,
): void => {
  let operands: Operand[] = [];
  let at = skipSpace(bytes, 0);
  let settings: number | undefined;
  while (at < bytes.length) {
    const start = at;
    const code = bytes[at];
    at = skipValue(bytes, at);
    if (KINDS[code] === DELIMITER) {
      operands.push({
        start,
        end: at,
        name:
          code === SLASH
            ? textOf(bytes, start + 1, at).replace(
                /#([\da-f]{2})/gi,
                (_, hex) => String.fromCharCode(parseInt(hex, 16)),
              )
            : undefined,
      });
    } else if ((code >= 48 && code <= 57) || (code >= 43 && code <= 46)) {
      const value = parseFloat(textOf(bytes, start, at).replace(/^-+/, "-"));
      operands.push({ start, end: at, number: value || 0 });
    } else {
      const operator = textOf(bytes, start, Math.min(at, start + 20));
      if (operator === "BI") settings = at;
      else if (operator === "ID" && settings !== undefined) {
        const data = at + 1;
        const end = findPictureEnd(bytes, data);
        at = Math.min(bytes.length, end + 2);
        visit({
          operator: "BI",
          operands: [],
          start: settings - 2,
          end: at,
          picture: { settings: [settings, start], data: [data, end] },
        });
        settings = undefined;
      } else if (["true", "false", "null"].includes(operator)) {
        operands.push({ start, end: at });
        at = skipSpace(bytes, at);
        continue;
      } else if (settings === undefined)
        visit({
          operator,
          operands,
          start: operands[0]?.start ?? start,
          end: at,
        });
      operands = [];
    }
    at = skipSpace(bytes, at);
  }
};

/** Writes code again with some stretches replaced. The replacements must be in order. */
export const replaceCode = (
  bytes: Uint8Array,
  changes: readonly { start: number; end: number; text: string }[],
): Uint8Array => {
  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];
  let from = 0;
  for (const { start, end, text } of changes) {
    parts.push(bytes.subarray(from, start), encoder.encode(text));
    from = end;
  }
  parts.push(bytes.subarray(from));
  const result = new Uint8Array(
    parts.reduce((sum, part) => sum + part.length, 0),
  );
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    at += part.length;
  }
  return result;
};

/** A transformation as PDF writes it: six numbers. */
export type Matrix = [number, number, number, number, number, number];

/** Applies one transformation in front of another. */
export const multiply = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[1] * b[2],
  a[0] * b[1] + a[1] * b[3],
  a[2] * b[0] + a[3] * b[2],
  a[2] * b[1] + a[3] * b[3],
  a[4] * b[0] + a[5] * b[2] + b[4],
  a[4] * b[1] + a[5] * b[3] + b[5],
];
