import { KEYS, SILENT, type Layout } from "./layouts";

/** Time in milliseconds between letting go and the next press that no finger reaches: the switch bounced. */
export const BOUNCE = 50;
/** Presses kept in the list. */
const MOST_LOG = 12;

export type Press = { id: number; code: string; key: string };
export type KeyTest = {
  /** Keys that are down now, by code. */
  held: readonly string[];
  /** How often each key was pressed. */
  counts: Readonly<Record<string, number>>;
  /** Presses that came right after letting go of the same key. */
  bounces: Readonly<Record<string, number>>;
  /** Time at which each key was let go. */
  released: Readonly<Record<string, number>>;
  /** Most keys that were down at the same time. */
  most: number;
  log: readonly Press[];
};

export const EMPTY: KeyTest = {
  held: [],
  counts: {},
  bounces: {},
  released: {},
  most: 0,
  log: [],
};

/** Notes that a key went down. A key that repeats while it is held counts once. */
export const pressKey = (
  test: KeyTest,
  { code, key, time }: { code: string; key: string; time: number },
): KeyTest => {
  if (test.held.includes(code)) return test;
  const held = [...test.held, code];
  const isBounce = time - (test.released[code] ?? -Infinity) < BOUNCE;
  return {
    ...test,
    held,
    counts: { ...test.counts, [code]: (test.counts[code] ?? 0) + 1 },
    bounces: isBounce
      ? { ...test.bounces, [code]: (test.bounces[code] ?? 0) + 1 }
      : test.bounces,
    most: Math.max(test.most, held.length),
    log: [{ id: (test.log[0]?.id ?? 0) + 1, code, key }, ...test.log].slice(
      0,
      MOST_LOG,
    ),
  };
};

/** Notes that a key was let go. Some keys, such as Print Screen on Windows, only report this. */
export const releaseKey = (
  test: KeyTest,
  { code, key, time }: { code: string; key: string; time: number },
): KeyTest => {
  const known = test.held.includes(code)
    ? test
    : code === "PrintScreen"
      ? pressKey(test, { code, key, time })
      : test;
  return {
    ...known,
    // A Mac doesn't report letting go of other keys while Command is down.
    held:
      code === "MetaLeft" || code === "MetaRight"
        ? []
        : known.held.filter((one) => one !== code),
    released: { ...known.released, [code]: time },
  };
};

/** Notes a key that is pressed and let go at once, as Caps Lock on a Mac, which reports only that the lock went on or off. */
export const tapKey = (
  test: KeyTest,
  key: { code: string; key: string; time: number },
): KeyTest => releaseKey(pressKey(test, key), key);

/** Lets go of all keys, as when the visitor leaves the window. */
export const releaseAll = (test: KeyTest): KeyTest =>
  test.held.length ? { ...test, held: [] } : test;

/** Names a key the way it is printed on the keyboard. */
export const nameOf = (code: string, layout: Layout): string => {
  const label = KEYS[layout].find((key) => key.code === code)?.label;
  const side = /^(?:Shift|Control|Alt|Meta)(Left|Right)$/.exec(code)?.[1];
  if (label && side) return `${label} ${side.toLowerCase()}`;
  if (label && code.startsWith("Numpad")) return `${label} on the number pad`;
  return label ?? code.replace(/([a-z])([A-Z\d])/g, "$1 $2");
};

/** Sums up a test: how many keys of a keyboard work and which weren't pressed yet. */
export const summarize = (test: KeyTest, layout: Layout) => {
  const codes = KEYS[layout]
    .map(({ code }) => code)
    .filter((code) => !SILENT.has(code));
  return {
    total: codes.length,
    done: codes.filter((code) => test.counts[code]).length,
    left: codes.filter((code) => !test.counts[code]),
    others: Object.keys(test.counts).filter((code) => !codes.includes(code)),
    bouncing: Object.keys(test.bounces),
  };
};
