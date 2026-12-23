import { makeSign } from "../_editor/ready-marks";
import type { Size } from "../_kit/paper";
import {
  ASCENT,
  DESCENT,
  LEADING,
  type Align,
  type Look,
  type Mark,
} from "../_marks/marks";
import { wrapText, type Measure } from "../_marks/measure";

/** How a field looks, as set by the author of the form. */
export type FieldLook = Omit<Look, "size"> & {
  /** Size of the letters; 0 lets the field choose. */
  size: number;
  align: Align;
  background?: string;
  border?: string;
  thickness: number;
  /** Has a line below instead of a frame. */
  isUnderlined?: boolean;
};

/** Smallest letters that an answer is shrunk to. */
const SMALLEST = 4;

/** Step by which letters get smaller until an answer fits. */
const STEP = 0.5;

/** Letter size of long answers when the author left it open. */
const USUAL = 12;

/** Draws the background and frame of a field. */
export const drawFrame = (
  look: FieldLook,
  { width, height }: Size,
  shape: "box" | "oval" = "box",
): Mark[] => {
  const { background, border, thickness, isUnderlined } = look;
  const line = border && thickness > 0 ? thickness : 0;
  if (line && isUnderlined)
    return [
      ...(background
        ? [
            {
              kind: "shape" as const,
              shape,
              x: 0,
              y: 0,
              width,
              height,
              thickness: 0,
              fill: background,
            },
          ]
        : []),
      {
        kind: "line",
        from: [0, height - line / 2],
        to: [width, height - line / 2],
        stroke: border!,
        thickness: line,
      },
    ];
  if (!line && !background) return [];
  return [
    {
      kind: "shape",
      shape,
      x: line / 2,
      y: line / 2,
      width: Math.max(0, width - line),
      height: Math.max(0, height - line),
      thickness: line,
      ...(line && { stroke: border }),
      ...(background && { fill: background }),
    },
  ];
};

/** Sets one letter into each cell of a field that is divided into cells. */
const layOutCells = (
  value: string,
  look: FieldLook,
  { width, height }: Size,
  cells: number,
): { marks: Mark[]; size: number; fits: boolean } => {
  const cell = width / cells;
  const letters = [...value];
  const size = Math.min(look.size || height * 0.66, height * 0.85, cell * 1.3);
  const { border, thickness, font, bold, italic, color } = look;
  const first = { start: 0, middle: 0.5, end: 1 }[look.align];
  const skipped = Math.floor(Math.max(0, cells - letters.length) * first);
  return {
    size,
    fits: letters.length <= cells,
    marks: [
      ...(border && thickness
        ? Array.from({ length: cells - 1 }, (_, index): Mark => ({
            kind: "line",
            from: [cell * (index + 1), 0],
            to: [cell * (index + 1), height],
            stroke: border,
            thickness,
          }))
        : []),
      ...letters.slice(0, cells).map((letter, index): Mark => ({
        kind: "text",
        lines: [letter],
        x: cell * (index + skipped + 0.5),
        y: height / 2 + size * 0.345,
        align: "middle",
        font,
        bold,
        italic,
        color,
        size,
      })),
    ],
  };
};

/** Lays out an answer inside its field. Letters get smaller until everything fits. */
export const layOutText = (
  value: string,
  look: FieldLook,
  room: Size,
  measure: Measure,
  { multiline = false, cells = 0 } = {},
): { marks: Mark[]; size: number; fits: boolean } => {
  if (cells > 0) return layOutCells(value, look, room, cells);
  const { font, bold, italic, color, align } = look;
  const pad = Math.max(2, look.thickness * 2);
  const width = Math.max(1, room.width - pad * 2);
  const height = Math.max(1, room.height - look.thickness * 2);
  let size =
    look.size ||
    (multiline ? USUAL : Math.min(14, Math.max(SMALLEST, height * 0.66)));
  /** Breaks the answer at the current size and says whether it fits. */
  const attempt = () => {
    const face = { font, bold, italic, color, size };
    const lines = multiline
      ? wrapText(value, face, width, measure)
      : [value.replace(/\s*\n\s*/g, " ")];
    const tall = size * ((lines.length - 1) * LEADING + ASCENT + DESCENT);
    return {
      lines,
      fits: multiline ? tall <= height - pad : measure(lines[0], face) <= width,
    };
  };
  let tried = attempt();
  while (!tried.fits && size > SMALLEST) {
    size = Math.max(SMALLEST, size - STEP);
    tried = attempt();
  }
  const { lines, fits } = tried;
  if (!value) return { marks: [], size, fits: true };
  return {
    size,
    fits,
    marks: [
      {
        kind: "text",
        lines,
        x: { start: pad, middle: room.width / 2, end: room.width - pad }[align],
        y: multiline ? pad + size * ASCENT : room.height / 2 + size * 0.345,
        align,
        font,
        bold,
        italic,
        color,
        size,
      },
    ],
  };
};

/** Lays out a list whose chosen entries are marked. Lists longer than the field start at the first chosen one. */
export const layOutList = (
  options: readonly { label: string; isOn: boolean }[],
  look: FieldLook,
  room: Size,
): Mark[] => {
  const { font, bold, italic, color } = look;
  const size = look.size || USUAL;
  const row = size * LEADING;
  const pad = Math.max(2, look.thickness * 2);
  const shown = Math.max(1, Math.floor((room.height - pad * 2) / row));
  const chosen = Math.max(
    0,
    options.findIndex(({ isOn }) => isOn),
  );
  const first = chosen < shown ? 0 : Math.min(chosen, options.length - shown);
  return options
    .slice(first, first + shown)
    .flatMap(({ label, isOn }, index) => [
      ...(isOn
        ? [
            {
              kind: "shape" as const,
              shape: "box" as const,
              x: look.thickness,
              y: pad + index * row,
              width: room.width - look.thickness * 2,
              height: row,
              thickness: 0,
              fill: "#99c1da",
            },
          ]
        : []),
      {
        kind: "text" as const,
        lines: [label],
        x: pad,
        y: pad + index * row + size * ASCENT,
        font,
        bold,
        italic,
        color,
        size,
      },
    ]);
};

/** Draws a check box or a round button. */
export const drawButton = (
  isOn: boolean,
  kind: "check" | "radio",
  look: FieldLook,
  { width, height }: Size,
): Mark[] => {
  const side = Math.min(width, height);
  const frame = drawFrame(
    look,
    { width, height },
    kind === "radio" ? "oval" : "box",
  );
  if (!isOn) return frame;
  if (kind === "radio") {
    const dot = side * 0.45;
    return [
      ...frame,
      {
        kind: "shape",
        shape: "oval",
        x: (width - dot) / 2,
        y: (height - dot) / 2,
        width: dot,
        height: dot,
        thickness: 0,
        fill: look.color,
      },
    ];
  }
  const tick = side * 0.58;
  return [
    ...frame,
    {
      ...makeSign("tick", look.color),
      x: (width - tick) / 2,
      y: (height - tick * 0.8) / 2,
      width: tick,
      height: tick * 0.8,
      thickness: side * 0.11,
    },
  ];
};
