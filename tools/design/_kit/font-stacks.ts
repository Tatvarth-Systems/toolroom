/** Fonts that come with devices, so previews and copied code need no download. */
export const FONT_STACKS = [
  { value: "system", label: "System sans", stack: "system-ui, sans-serif" },
  {
    value: "arial",
    label: "Arial, Helvetica",
    stack: "Arial, Helvetica, sans-serif",
  },
  {
    value: "verdana",
    label: "Verdana",
    stack: "Verdana, Geneva, sans-serif",
  },
  {
    value: "trebuchet",
    label: "Trebuchet",
    stack: '"Trebuchet MS", Helvetica, sans-serif',
  },
  {
    value: "georgia",
    label: "Georgia",
    stack: 'Georgia, "Times New Roman", serif',
  },
  {
    value: "palatino",
    label: "Palatino",
    stack: '"Palatino Linotype", Palatino, "Book Antiqua", serif',
  },
  {
    value: "times",
    label: "Times",
    stack: '"Times New Roman", Times, serif',
  },
  {
    value: "slab",
    label: "Slab serif",
    stack: 'Rockwell, "Roboto Slab", "Courier New", serif',
  },
  {
    value: "mono",
    label: "Monospace",
    stack: "ui-monospace, Menlo, Consolas, monospace",
  },
] as const;

export type FontStack = (typeof FONT_STACKS)[number]["value"];

/** Returns the CSS font list behind a choice. */
export const stackOf = (value: string): string =>
  (FONT_STACKS.find((font) => font.value === value) ?? FONT_STACKS[0]).stack;
