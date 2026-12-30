export type AngleMode = "deg" | "rad";

export type Evaluation =
  | { ok: true; value: number }
  | { ok: false; error: string; incomplete?: boolean };

/** Builds an error the visitor should see; `incomplete` means the sum just isn't finished yet. */
const sumError = (message: string, incomplete = false): Error =>
  new Error(message, { cause: incomplete ? "incomplete" : "sum" });

type Token = { type: "number" | "name" | "symbol"; text: string };

const FUNCTIONS = new Set([
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sinh",
  "cosh",
  "tanh",
  "ln",
  "log",
  "sqrt",
  "cbrt",
  "abs",
  "exp",
  "ncr",
  "npr",
  "mod",
]);
const CONSTANTS: Readonly<Record<string, number>> = { pi: Math.PI, e: Math.E };
/** Names from longest to shortest, so asin isn't read as a × sin. */
const NAMES = [...FUNCTIONS, ...Object.keys(CONSTANTS), "ans"].sort(
  (a, b) => b.length - a.length,
);

/** Splits a typed sum into numbers, names and symbols. */
const tokenise = (text: string): Token[] => {
  const source = text
    .toLowerCase()
    .replace(/×|·/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/\*\*/g, "^");
  const tokens: Token[] = [];
  let at = 0;
  while (at < source.length) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    // An e is a power of ten only when digits follow it: 2e3 is 2000, 2e is 2 × 2.718.
    const number = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/.exec(rest);
    const name = NAMES.find((candidate) => rest.startsWith(candidate));
    if (space) {
      at += space[0].length;
      if (tokens.at(-1)?.type === "number" && /^[\d.]/.test(source.slice(at)))
        throw sumError("There is a space inside a number, or a missing sign");
    } else if (number) {
      tokens.push({ type: "number", text: number[0] });
      at += number[0].length;
    } else if (name) {
      tokens.push({ type: "name", text: name });
      at += name.length;
    } else if ("+-*/^!%(),".includes(rest[0])) {
      tokens.push({ type: "symbol", text: rest[0] });
      at += 1;
    } else throw sumError(`"${rest[0]}" isn't something I can work out`);
  }
  return tokens;
};

/** Multiplies out n!, for whole numbers up to 170, the largest that fits. */
const factorial = (value: number): number => {
  if (!Number.isInteger(value) || value < 0)
    throw sumError("Factorials need a whole number, 0 or more");
  if (value > 170) throw sumError("Factorials above 170! are too large");
  let product = 1;
  for (let factor = 2; factor <= value; factor += 1) product *= factor;
  return product;
};

/** Counts choices of r from n; with `ordered`, different orders count separately. */
const choose = (n: number, r: number, ordered: boolean): number => {
  if (![n, r].every((value) => Number.isInteger(value) && value >= 0))
    throw sumError("nCr and nPr need whole numbers, 0 or more");
  if (r > n) return 0;
  const steps = ordered ? r : Math.min(r, n - r);
  if (steps > 10000) throw sumError("Those numbers are too large");
  let result = 1;
  for (let step = 1; step <= steps; step += 1)
    result = ordered
      ? result * (n - step + 1)
      : Math.round((result * (n - steps + step)) / step);
  return result;
};

/** Drops the speck a sine or cosine leaves where the true answer is 0. */
const settle = (value: number): number => (Math.abs(value) < 1e-15 ? 0 : value);

/** Works out one named function. */
const apply = (
  name: string,
  args: readonly number[],
  angle: AngleMode,
): number => {
  const pair = name === "ncr" || name === "npr" || name === "mod";
  const wanted = pair ? 2 : name === "log" && args.length === 2 ? 2 : 1;
  if (args.length !== wanted)
    throw sumError(
      pair
        ? `${name} needs two numbers, such as ${name}(5, 2)`
        : `${name} needs one number`,
    );
  const [x, y] = args;
  const turn = angle === "deg" ? Math.PI / 180 : 1;
  // Whole turns are removed first, so sin(360000°) is as exact as sin(0°).
  const radians = (angle === "deg" ? x % 360 : x) * turn;
  switch (name) {
    case "sin":
      return settle(Math.sin(radians));
    case "cos":
      return settle(Math.cos(radians));
    case "tan":
      if (!settle(Math.cos(radians)))
        throw sumError("tan has no value at this angle");
      return settle(Math.tan(radians));
    case "asin":
    case "acos":
      if (Math.abs(x) > 1)
        throw sumError(`${name} needs a number from −1 to 1`);
      return (name === "asin" ? Math.asin(x) : Math.acos(x)) / turn;
    case "atan":
      return Math.atan(x) / turn;
    case "sinh":
      return Math.sinh(x);
    case "cosh":
      return Math.cosh(x);
    case "tanh":
      return Math.tanh(x);
    case "ln":
    case "log":
      if (x <= 0 || (y !== undefined && (y <= 0 || y === 1)))
        throw sumError("Logs need a number above 0");
      if (name === "ln") return Math.log(x);
      return y === undefined ? Math.log10(x) : Math.log(x) / Math.log(y);
    case "sqrt":
      if (x < 0) throw sumError("A negative number has no real square root");
      return Math.sqrt(x);
    case "cbrt":
      return Math.cbrt(x);
    case "abs":
      return Math.abs(x);
    case "exp":
      return Math.exp(x);
    case "ncr":
      return choose(x, y, false);
    case "npr":
      return choose(x, y, true);
    default:
      if (y === 0) throw sumError("You can't divide by 0");
      return x - y * Math.floor(x / y);
  }
};

/** Raises to a power, refusing results that aren't real numbers. */
const power = (base: number, exponent: number): number => {
  if (base === 0 && exponent < 0) throw sumError("You can't divide by 0");
  const result = base ** exponent;
  if (Number.isNaN(result))
    throw sumError(
      "A negative number can't take a fractional power. For an odd root, put the minus outside, as in -(8^(1/3))",
    );
  return result;
};

/** Reads and works out a sum in the usual order: brackets, powers, × and ÷, then + and −. */
const parse = (
  tokens: readonly Token[],
  angle: AngleMode,
  ans: number,
): number => {
  let at = 0;
  /** Steps past a symbol if it is next. */
  const take = (text: string): boolean => {
    if (tokens[at]?.type !== "symbol" || tokens[at].text !== text) return false;
    at += 1;
    return true;
  };

  /** Reads the arguments of a function up to its closing bracket, which may be missing at the end. */
  const readArguments = (): number[] => {
    const args = [sum().value];
    while (take(",")) args.push(sum().value);
    if (!take(")") && at < tokens.length)
      throw sumError("A bracket isn't closed");
    return args;
  };

  /** Reads a number, constant, function or bracket. */
  const atom = (): number => {
    const token = tokens[at];
    if (!token) throw sumError("The sum isn't finished", true);
    if (token.type === "number") {
      at += 1;
      return Number(token.text);
    }
    if (token.type === "name") {
      at += 1;
      if (token.text === "ans") return ans;
      if (token.text in CONSTANTS) return CONSTANTS[token.text];
      if (take("(")) return apply(token.text, readArguments(), angle);
      if (at >= tokens.length) throw sumError("The sum isn't finished", true);
      return apply(token.text, [signed()], angle);
    }
    if (take("(")) {
      const { value } = sum();
      if (!take(")") && at < tokens.length)
        throw sumError("A bracket isn't closed");
      return value;
    }
    throw sumError(`"${token.text}" is in an unexpected place`);
  };

  /** Reads factorials, percent signs and powers after a value; powers group from the right. */
  const powers = (): number => {
    let value = atom();
    while (tokens[at]?.text === "!" || tokens[at]?.text === "%")
      value = tokens[at++].text === "!" ? factorial(value) : value / 100;
    return take("^") ? power(value, signed()) : value;
  };

  /** Reads leading plus and minus signs, which come after powers: −2² is −4. */
  const signed = (): number => {
    if (take("-")) return -signed();
    if (take("+")) return signed();
    return powers();
  };

  /** Reads × and ÷, including the × left out in 2π or 3(4 + 1). */
  const product = (): { value: number; percent: boolean } => {
    const start = at;
    let value = signed();
    // "10%" alone after a plus means 10% of what came before.
    const percent = at - start === 2 && tokens[at - 1].text === "%";
    let combined = false;
    for (;;) {
      const next = tokens[at];
      if (take("*")) value *= signed();
      else if (take("/")) {
        const divisor = signed();
        if (divisor === 0) throw sumError("You can't divide by 0");
        value /= divisor;
      } else if (next?.text === "mod") {
        at += 1;
        value = apply("mod", [value, signed()], angle);
      } else if (next && (next.type !== "symbol" || next.text === "("))
        value *= powers();
      else break;
      combined = true;
    }
    return { value, percent: percent && !combined };
  };

  /** Reads + and −. */
  const sum = (): { value: number } => {
    let { value } = product();
    for (;;) {
      const sign = take("+") ? 1 : take("-") ? -1 : 0;
      if (!sign) return { value };
      const next = product();
      const amount = sign * (next.percent ? value * next.value : next.value);
      const total = value + amount;
      // Clears the speck left by sums such as 0.1 + 0.2 − 0.3.
      value =
        Math.abs(total) < 1e-15 * Math.max(Math.abs(value), Math.abs(amount))
          ? 0
          : total;
    }
  };

  const { value } = sum();
  if (at < tokens.length)
    throw sumError(
      tokens[at].text === ")"
        ? "There is a closing bracket too many"
        : `"${tokens[at].text}" is in an unexpected place`,
    );
  return value;
};

/** Works out a typed sum. Nothing is run as code: only numbers, the listed functions and + − × ÷ ^ ! % are read. */
export const evaluate = (
  text: string,
  angle: AngleMode = "deg",
  ans = 0,
): Evaluation => {
  if (!text.trim()) return { ok: false, error: "Type a sum", incomplete: true };
  if (text.length > 500) return { ok: false, error: "That sum is too long" };
  try {
    const value = parse(tokenise(text), angle, ans);
    return Number.isFinite(value)
      ? { ok: true, value: value === 0 ? 0 : value }
      : { ok: false, error: "The answer is too large to show" };
  } catch (error) {
    if (
      error instanceof Error &&
      (error.cause === "sum" || error.cause === "incomplete")
    )
      return {
        ok: false,
        error: error.message,
        incomplete: error.cause === "incomplete",
      };
    throw error;
  }
};

/** Writes an answer to 12 significant digits, or a whole number below 10¹⁵ in full, in a form that can be typed back in. */
export const formatAnswer = (value: number): string => {
  const size = Math.abs(value);
  if (Number.isInteger(value) && size < 1e15) return String(value);
  const rounded = Number(value.toPrecision(12));
  if (size !== 0 && (size >= 1e15 || size < 1e-6)) {
    const [mantissa, exponent] = rounded.toExponential().split("e");
    return `${mantissa}e${exponent.replace("+", "")}`;
  }
  return String(rounded);
};
