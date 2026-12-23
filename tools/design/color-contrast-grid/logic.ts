import { contrastRatio, parseColor, toHex } from "@/lib/color";

export type GridColor = { name: string; hex: string };
export type Level = "AAA" | "AA" | "Large" | "Fail";

/** More colors than this give a table nobody can read. */
export const MAX_COLORS = 16;

/** Reads one color per line, each with an optional name such as "Sky: #38bdf8" or "--sky: #38bdf8;". */
export const readColors = (
  text: string,
): { colors: GridColor[]; unread: string[] } => {
  const colors: GridColor[] = [];
  const unread: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const entry = line.trim().replace(/[;,]$/, "");
    if (!entry) continue;
    const [, name, value] = /^([^:=]+?)\s*[:=]\s*(.+)$/.exec(entry) ?? [
      "",
      "",
      entry,
    ];
    const color = parseColor(value.replace(/^["']|["']$/g, ""));
    if (!color) {
      unread.push(entry);
      continue;
    }
    const hex = toHex({ ...color, alpha: 1 });
    colors.push({ name: name.replace(/^--|^\$|["']/g, "") || hex, hex });
  }
  return { colors, unread };
};

/** Names the strictest WCAG 2 text level that a ratio reaches. */
export const levelOf = (ratio: number): Level => {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  return ratio >= 3 ? "Large" : "Fail";
};

export type Cell = { ratio: number; level: Level };

/** Compares every text color, in rows, with every background, in columns. */
export const buildGrid = (colors: readonly GridColor[]): Cell[][] => {
  const parsed = colors.map(({ hex }) => parseColor(hex)!);
  return parsed.map((text) =>
    parsed.map((background) => {
      const ratio = contrastRatio(text, background);
      return { ratio, level: levelOf(ratio) };
    }),
  );
};

/** Counts pairs that work for body text; each pair counts once, whichever color is the text. */
export const countPairs = (
  grid: readonly (readonly Cell[])[],
): { passing: number; total: number } => {
  const pairs = grid.flatMap((row, index) => row.slice(index + 1));
  return {
    passing: pairs.filter(({ ratio }) => ratio >= 4.5).length,
    total: pairs.length,
  };
};
