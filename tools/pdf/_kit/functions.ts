import {
  PDFArray,
  PDFDict,
  PDFNumber,
  PDFRawStream,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { readNumber, readStream } from "./stream-data";
import { readArray } from "./structure";

/** A function of a PDF, which turns some numbers into others. */
export type PdfFunction = (input: readonly number[]) => number[];

/** Reads an array of numbers. */
export const readNumbers = (array: PDFArray | undefined): number[] =>
  Array.from({ length: array?.size() ?? 0 }, (_, index) => {
    const value = array!.lookup(index);
    return value instanceof PDFNumber ? value.asNumber() : 0;
  });

/** Keeps a number between two others. */
const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/** Moves a number from one range to another. */
const project = (
  value: number,
  [from, to]: readonly number[],
  [low, high]: readonly number[],
): number =>
  from === to ? low : low + ((value - from) * (high - low)) / (to - from);

/** Reads a table of values, between which the function is a straight line. */
const readSampled = (
  stream: PDFRawStream,
  domain: readonly number[],
  range: readonly number[],
): PdfFunction => {
  const { dict } = stream;
  const { bytes } = readStream(stream);
  const sizes = readNumbers(readArray(dict, "Size"));
  const bits = readNumber(dict, "BitsPerSample", 8);
  const outputs = range.length / 2;
  const encode = readNumbers(readArray(dict, "Encode"));
  const decode = readNumbers(readArray(dict, "Decode"));
  const most = 2 ** bits - 1;
  /** Reads one number of the table. */
  const sample = (index: number): number => {
    let value = 0;
    for (let bit = index * bits; bit < (index + 1) * bits; bit += 1)
      value = value * 2 + (((bytes[bit >> 3] ?? 0) >> (7 - (bit & 7))) & 1);
    return value;
  };
  return (input) => {
    const places = sizes.map((size, axis) => {
      const span = [domain[axis * 2], domain[axis * 2 + 1]];
      const target = encode.length
        ? [encode[axis * 2], encode[axis * 2 + 1]]
        : [0, size - 1];
      return clamp(
        project(clamp(input[axis] ?? 0, span[0], span[1]), span, target),
        0,
        size - 1,
      );
    });
    const result = new Array<number>(outputs).fill(0);
    // Every corner of the cell around the point counts by how near it is.
    for (let corner = 0; corner < 1 << sizes.length; corner += 1) {
      let weight = 1;
      let index = 0;
      let stride = 1;
      sizes.forEach((size, axis) => {
        const low = Math.min(Math.floor(places[axis]), Math.max(0, size - 2));
        const part = places[axis] - low;
        const upper = (corner >> axis) & 1;
        weight *= upper ? part : 1 - part;
        index += Math.min(size - 1, low + upper) * stride;
        stride *= size;
      });
      if (weight)
        for (let output = 0; output < outputs; output += 1)
          result[output] += weight * sample(index * outputs + output);
    }
    return result.map((value, output) =>
      project(
        value,
        [0, most],
        decode.length
          ? [decode[output * 2], decode[output * 2 + 1]]
          : [range[output * 2], range[output * 2 + 1]],
      ),
    );
  };
};

type Step = number | string | Step[];

/** Reads a small PostScript program as nested lists of steps. */
const parseProgram = (code: string): Step[] => {
  const words = code.replace(/%[^\r\n]*/g, " ").match(/[{}]|[^\s{}]+/g) ?? [];
  let at = 0;
  /** Reads steps up to the closing bracket. */
  const readBlock = (): Step[] => {
    const steps: Step[] = [];
    while (at < words.length) {
      const word = words[at++];
      if (word === "}") return steps;
      if (word === "{") steps.push(readBlock());
      else steps.push(Number.isNaN(Number(word)) ? word : Number(word));
    }
    return steps;
  };
  const [program] = readBlock();
  return Array.isArray(program) ? program : [];
};

const DEGREES = Math.PI / 180;

/** Operators that take one number. */
const UNARY: Record<string, (a: number) => number> = {
  abs: Math.abs,
  neg: (a) => -a,
  ceiling: Math.ceil,
  floor: Math.floor,
  round: Math.round,
  truncate: Math.trunc,
  cvi: Math.trunc,
  cvr: (a) => a,
  sqrt: Math.sqrt,
  sin: (a) => Math.sin(a * DEGREES),
  cos: (a) => Math.cos(a * DEGREES),
  ln: Math.log,
  log: Math.log10,
  not: (a) => (a === 0 ? 1 : a === 1 ? 0 : ~a),
};

/** Operators that take two numbers. True and false are 1 and 0. */
const BINARY: Record<string, (a: number, b: number) => number> = {
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => a / b,
  idiv: (a, b) => Math.trunc(a / b),
  mod: (a, b) => a % b,
  exp: (a, b) => a ** b,
  atan: (a, b) => (Math.atan2(a, b) / DEGREES + 360) % 360,
  eq: (a, b) => Number(a === b),
  ne: (a, b) => Number(a !== b),
  gt: (a, b) => Number(a > b),
  ge: (a, b) => Number(a >= b),
  lt: (a, b) => Number(a < b),
  le: (a, b) => Number(a <= b),
  and: (a, b) => a & b,
  or: (a, b) => a | b,
  xor: (a, b) => a ^ b,
  bitshift: (a, b) => (b > 0 ? a << b : a >> -b),
};

/** Runs a PostScript program on a stack of numbers. */
const runProgram = (steps: readonly Step[], stack: number[]): void => {
  /** Takes the topmost number. */
  const pop = () => stack.pop() ?? 0;
  steps.forEach((step, index) => {
    if (typeof step === "number") stack.push(step);
    if (typeof step !== "string") return;
    if (UNARY[step]) stack.push(UNARY[step](pop()));
    else if (BINARY[step]) {
      const second = pop();
      stack.push(BINARY[step](pop(), second));
    } else if (step === "true" || step === "false")
      stack.push(Number(step === "true"));
    else if (step === "pop") pop();
    else if (step === "dup") stack.push(stack[stack.length - 1] ?? 0);
    else if (step === "exch") stack.push(pop(), pop());
    else if (step === "copy") {
      const count = pop();
      if (count > 0) stack.push(...stack.slice(-count));
    } else if (step === "index") {
      const place = pop();
      stack.push(stack[stack.length - 1 - place] ?? 0);
    } else if (step === "roll") {
      const turns = pop();
      const count = pop();
      if (count < 1) return;
      const part = stack.splice(-count);
      const shift = ((turns % count) + count) % count;
      stack.push(...part.slice(count - shift), ...part.slice(0, count - shift));
    } else if (step === "if" || step === "ifelse") {
      const met = pop() !== 0;
      const block = steps[step === "if" || !met ? index - 1 : index - 2];
      if (Array.isArray(block) && (met || step === "ifelse"))
        runProgram(block, stack);
    } else throw new Error("Unknown step in a function");
  });
};

/** Reads one function of a PDF. */
const readSingle = (
  context: PDFContext,
  object: PDFObject | undefined,
): PdfFunction => {
  const value = object && context.lookup(object);
  const dict = value instanceof PDFRawStream ? value.dict : value;
  if (!(dict instanceof PDFDict)) throw new Error("Unknown function");
  const domain = readNumbers(readArray(dict, "Domain"));
  const range = readNumbers(readArray(dict, "Range"));
  /** Keeps the results inside the range the file gives. */
  const limit = (result: number[]) =>
    range.length
      ? result.map((item, index) =>
          clamp(item, range[index * 2], range[index * 2 + 1]),
        )
      : result;
  const kind = readNumber(dict, "FunctionType", -1);

  if (kind === 0 && value instanceof PDFRawStream) {
    const run = readSampled(value, domain, range);
    return (input) => limit(run(input));
  }
  if (kind === 2) {
    const c0 = readNumbers(readArray(dict, "C0"));
    const c1 = readNumbers(readArray(dict, "C1"));
    const power = readNumber(dict, "N", 1);
    const from = c0.length ? c0 : [0];
    const to = c1.length ? c1 : [1];
    return ([input]) => {
      const share = clamp(input, domain[0], domain[1]) ** power;
      return limit(from.map((low, index) => low + share * (to[index] - low)));
    };
  }
  if (kind === 3) {
    const parts = (readArray(dict, "Functions")?.asArray() ?? []).map((part) =>
      readSingle(context, part),
    );
    const bounds = readNumbers(readArray(dict, "Bounds"));
    const encode = readNumbers(readArray(dict, "Encode"));
    const edges = [domain[0], ...bounds, domain[1]];
    return ([input]) => {
      const place = clamp(input, domain[0], domain[1]);
      const found = bounds.findIndex((bound) => place < bound);
      const index = found < 0 ? parts.length - 1 : found;
      return limit(
        parts[index]([
          project(
            place,
            [edges[index], edges[index + 1]],
            [encode[index * 2], encode[index * 2 + 1]],
          ),
        ]),
      );
    };
  }
  if (kind === 4 && value instanceof PDFRawStream) {
    const program = parseProgram(
      new TextDecoder("latin1").decode(readStream(value).bytes),
    );
    return (input) => {
      const stack = input.map((item, index) =>
        clamp(item, domain[index * 2], domain[index * 2 + 1]),
      );
      runProgram(program, stack);
      return limit(stack.slice(-range.length / 2));
    };
  }
  throw new Error("Unknown function");
};

/** Reads a function, or a list of functions that each give one number. Throws when it can't be read. */
export const readFunction = (
  context: PDFContext,
  object: PDFObject | undefined,
): PdfFunction => {
  const value = object && context.lookup(object);
  if (!(value instanceof PDFArray)) return readSingle(context, value);
  const parts = value.asArray().map((part) => readSingle(context, part));
  return (input) => parts.map((part) => part(input)[0]);
};
