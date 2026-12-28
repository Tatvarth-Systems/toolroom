/** A key in units of a normal key: its place from the left and top, and its size. */
export type Key = {
  code: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export const LAYOUTS = [
  { value: "full", label: "Full size" },
  { value: "laptop", label: "Laptop" },
  { value: "mac", label: "Mac" },
] as const;
export type Layout = (typeof LAYOUTS)[number]["value"];

/** Keys that never reach a web page. */
export const SILENT: ReadonlySet<string> = new Set(["Fn", "Power"]);

/** Height of a row, with a little room below the function keys. */
const topOf = (row: number): number => (row ? row + 0.25 : 0);

type Entry = readonly [code: string, label: string, width?: number];

/** Places keys next to each other. An entry without a code leaves a gap. */
const placeRow = (row: number, left: number, entries: readonly Entry[]) => {
  let x = left;
  const keys: Key[] = [];
  for (const [code, label, width = 1] of entries) {
    if (code) keys.push({ code, label, x, y: topOf(row), width, height: 1 });
    x += width;
  }
  return keys;
};

/** Lists keys whose codes start the same, such as KeyQ to KeyP. */
const series = (start: string, labels: string): Entry[] =>
  [...labels].map((label) => [`${start}${label}`, label]);

/** Lists function keys. */
const functions = (from: number, to: number): Entry[] =>
  Array.from({ length: to - from + 1 }, (_, index) => [
    `F${from + index}`,
    `F${from + index}`,
  ]);

/** The four rows that all keyboards share. */
const letters = (isMac: boolean): Key[] => [
  ...placeRow(1, 0, [
    ["Backquote", "`"],
    ...series("Digit", "1234567890"),
    ["Minus", "-"],
    ["Equal", "="],
    ["Backspace", isMac ? "delete" : "Backspace", 2],
  ]),
  ...placeRow(2, 0, [
    ["Tab", "Tab", 1.5],
    ...series("Key", "QWERTYUIOP"),
    ["BracketLeft", "["],
    ["BracketRight", "]"],
    ["Backslash", "\\", 1.5],
  ]),
  ...placeRow(3, 0, [
    ["CapsLock", "Caps", 1.75],
    ...series("Key", "ASDFGHJKL"),
    ["Semicolon", ";"],
    ["Quote", "'"],
    ["Enter", isMac ? "return" : "Enter", 2.25],
  ]),
  ...placeRow(4, 0, [
    ["ShiftLeft", "Shift", 2.25],
    ...series("Key", "ZXCVBNM"),
    ["Comma", ","],
    ["Period", "."],
    ["Slash", "/"],
    ["ShiftRight", "Shift", 2.75],
  ]),
];

/** Arrow keys of a laptop, with small ones for up and down. */
const smallArrows = (): Key[] => {
  const y = topOf(5);
  return [
    { code: "ArrowLeft", label: "←", x: 12, y, width: 1, height: 1 },
    { code: "ArrowUp", label: "↑", x: 13, y, width: 1, height: 0.5 },
    { code: "ArrowDown", label: "↓", x: 13, y: y + 0.5, width: 1, height: 0.5 },
    { code: "ArrowRight", label: "→", x: 14, y, width: 1, height: 1 },
  ];
};

const FULL: Key[] = [
  ...placeRow(0, 0, [
    ["Escape", "Esc"],
    ["", ""],
    ...functions(1, 4),
    ["", "", 0.5],
    ...functions(5, 8),
    ["", "", 0.5],
    ...functions(9, 12),
    ["", "", 0.25],
    ["PrintScreen", "PrtSc"],
    ["ScrollLock", "ScrLk"],
    ["Pause", "Pause"],
  ]),
  ...letters(false),
  ...placeRow(5, 0, [
    ["ControlLeft", "Ctrl", 1.25],
    ["MetaLeft", "Win", 1.25],
    ["AltLeft", "Alt", 1.25],
    ["Space", "Space", 6.25],
    ["AltRight", "AltGr", 1.25],
    ["MetaRight", "Win", 1.25],
    ["ContextMenu", "Menu", 1.25],
    ["ControlRight", "Ctrl", 1.25],
  ]),
  ...placeRow(1, 15.25, [
    ["Insert", "Ins"],
    ["Home", "Home"],
    ["PageUp", "PgUp"],
  ]),
  ...placeRow(2, 15.25, [
    ["Delete", "Del"],
    ["End", "End"],
    ["PageDown", "PgDn"],
  ]),
  ...placeRow(4, 16.25, [["ArrowUp", "↑"]]),
  ...placeRow(5, 15.25, [
    ["ArrowLeft", "←"],
    ["ArrowDown", "↓"],
    ["ArrowRight", "→"],
  ]),
  ...placeRow(1, 18.5, [
    ["NumLock", "Num"],
    ["NumpadDivide", "/"],
    ["NumpadMultiply", "*"],
    ["NumpadSubtract", "-"],
  ]),
  ...placeRow(2, 18.5, series("Numpad", "789")),
  ...placeRow(3, 18.5, series("Numpad", "456")),
  ...placeRow(4, 18.5, series("Numpad", "123")),
  ...placeRow(5, 18.5, [
    ["Numpad0", "0", 2],
    ["NumpadDecimal", "."],
  ]),
  { code: "NumpadAdd", label: "+", x: 21.5, y: topOf(2), width: 1, height: 2 },
  {
    code: "NumpadEnter",
    label: "Enter",
    x: 21.5,
    y: topOf(4),
    width: 1,
    height: 2,
  },
];

const LAPTOP: Key[] = [
  ...placeRow(0, 0, [
    ["Escape", "Esc"],
    ...functions(1, 12),
    ["PrintScreen", "PrtSc"],
    ["Delete", "Del"],
  ]),
  ...letters(false),
  ...placeRow(5, 0, [
    ["ControlLeft", "Ctrl", 1.25],
    ["Fn", "Fn"],
    ["MetaLeft", "Win"],
    ["AltLeft", "Alt"],
    ["Space", "Space", 5.5],
    ["AltRight", "AltGr"],
    ["ControlRight", "Ctrl", 1.25],
  ]),
  ...smallArrows(),
];

const MAC: Key[] = [
  ...placeRow(0, 0, [
    ["Escape", "esc", 1.5],
    ...functions(1, 12),
    ["Power", "Lock", 1.5],
  ]),
  ...letters(true),
  ...placeRow(5, 0, [
    ["Fn", "fn"],
    ["ControlLeft", "ctrl"],
    ["AltLeft", "opt"],
    ["MetaLeft", "cmd", 1.25],
    ["Space", "space", 5.5],
    ["MetaRight", "cmd", 1.25],
    ["AltRight", "opt"],
  ]),
  ...smallArrows(),
];

export const KEYS: Record<Layout, readonly Key[]> = {
  full: FULL,
  laptop: LAPTOP,
  mac: MAC,
};

/** Gives the size of a layout in units of a key. */
export const sizeOf = (layout: Layout): { width: number; height: number } => ({
  width: Math.max(...KEYS[layout].map(({ x, width }) => x + width)),
  height: Math.max(...KEYS[layout].map(({ y, height }) => y + height)),
});
