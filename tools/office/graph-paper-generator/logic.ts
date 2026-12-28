import { lineAt, textAt, type Drawing } from "../_kit/draw";
import { makeSheet, sheetSize, short, type SheetPaper } from "../_kit/sheet";

/** Kinds of paper with the usual size of a step in millimetres and the sizes that make sense. */
export const KINDS = {
  squares: { label: "Squares", size: 5, least: 2, most: 50, unit: "Square" },
  millimetre: {
    label: "Millimetre paper",
    size: 1,
    least: 1,
    most: 5,
    unit: "Smallest square",
  },
  dots: {
    label: "Dots",
    size: 5,
    least: 2,
    most: 50,
    unit: "Distance of the dots",
  },
  lines: {
    label: "Lines",
    size: 8,
    least: 4,
    most: 40,
    unit: "Distance of the lines",
  },
  isometric: {
    label: "Isometric",
    size: 5,
    least: 3,
    most: 40,
    unit: "Side of a triangle",
  },
  hexagons: {
    label: "Hexagons",
    size: 6,
    least: 3,
    most: 40,
    unit: "Side of a hexagon",
  },
  polar: {
    label: "Circles (polar)",
    size: 10,
    least: 3,
    most: 40,
    unit: "Distance of the circles",
  },
  log: {
    label: "Half logarithmic",
    size: 5,
    least: 2,
    most: 30,
    unit: "Step across",
  },
  cornell: {
    label: "Cornell notes",
    size: 8,
    least: 5,
    most: 15,
    unit: "Distance of the lines",
  },
  writing: {
    label: "Handwriting (4 lines)",
    size: 5,
    least: 3,
    most: 15,
    unit: "Distance of the lines",
  },
  music: {
    label: "Music staves",
    size: 2,
    least: 1.5,
    most: 4,
    unit: "Distance in a staff",
  },
} as const;
export type Kind = keyof typeof KINDS;

export const COLORS = [
  { value: "#60a5fa", label: "Blue" },
  { value: "#78716c", label: "Gray" },
  { value: "#4ade80", label: "Green" },
  { value: "#fb923c", label: "Orange" },
  { value: "#1c1917", label: "Black" },
] as const;
export const WEIGHTS = [
  { value: "0.7", label: "Fine" },
  { value: "1", label: "Normal" },
  { value: "1.8", label: "Strong" },
] as const;

export type GraphPaper = {
  kind: Kind;
  size: number;
  margin: number;
  paper: SheetPaper;
  isWide: boolean;
  color: string;
  weight: number;
};

export const EXAMPLE: GraphPaper = {
  kind: "squares",
  size: KINDS.squares.size,
  margin: 10,
  paper: "a4",
  isWide: false,
  color: COLORS[0].value,
  weight: 1,
};

type Box = { x: number; y: number; width: number; height: number };

/** Draws lines given as path commands. */
const path = (commands: string, color: string, width: number, extra = "") =>
  commands &&
  `<path d="${commands}" fill="none" stroke="${color}" stroke-width="${short(width)}"${extra}/>`;

/** Fits as many whole steps as possible into a length; a tiny shortfall from rounding is forgiven. */
export const stepsIn = (length: number, step: number): number =>
  Math.floor(length / step + 1e-6);

/** Places a grid of whole steps in the middle of the free area. */
export const placeGrid = (
  { size, margin }: Pick<GraphPaper, "size" | "margin">,
  [width, height]: readonly [number, number],
): Box & { columns: number; rows: number } => {
  const columns = stepsIn(width - 2 * margin, size);
  const rows = stepsIn(height - 2 * margin, size);
  return {
    columns,
    rows,
    x: (width - columns * size) / 2,
    y: (height - rows * size) / 2,
    width: columns * size,
    height: rows * size,
  };
};

/** Writes the lines of a grid whose number fits a condition. */
const gridLines = (
  { x, y, width, height, columns, rows }: ReturnType<typeof placeGrid>,
  size: number,
  fits: (index: number) => boolean,
): string => {
  let commands = "";
  for (let index = 0; index <= columns; index += 1)
    if (fits(index))
      commands += `M${short(x + index * size)} ${short(y)}v${short(height)}`;
  for (let index = 0; index <= rows; index += 1)
    if (fits(index))
      commands += `M${short(x)} ${short(y + index * size)}h${short(width)}`;
  return commands;
};

/** Draws the lines of a kind of paper in a free area. */
const drawKind = (
  graph: GraphPaper,
  page: readonly [number, number],
): string[] => {
  const { kind, size, margin, color, weight } = graph;
  const line = 0.18 * weight;
  const [width, height] = page;
  const area: Box = {
    x: margin,
    y: margin,
    width: width - 2 * margin,
    height: height - 2 * margin,
  };
  const right = area.x + area.width;
  const bottom = area.y + area.height;
  /** Draws lines across at each place. */
  const across = (places: readonly number[], from = area.x, to = right) =>
    places.map((y) => `M${short(from)} ${short(y)}H${short(to)}`).join("");

  switch (kind) {
    case "squares":
      return [
        path(
          gridLines(placeGrid(graph, page), size, () => true),
          color,
          line,
        ),
      ];
    case "millimetre": {
      // The number of small squares is cut to whole blocks of ten, so that the strong lines close.
      const block = size * 10;
      const columns = stepsIn(area.width, block) * 10;
      const rows = stepsIn(area.height, block) * 10;
      const grid = {
        columns,
        rows,
        x: (width - columns * size) / 2,
        y: (height - rows * size) / 2,
        width: columns * size,
        height: rows * size,
      };
      return [
        path(
          gridLines(grid, size, (index) => index % 5 !== 0),
          color,
          line * 0.6,
        ),
        path(
          gridLines(grid, size, (index) => index % 10 === 5),
          color,
          line * 1.2,
        ),
        path(
          gridLines(grid, size, (index) => index % 10 === 0),
          color,
          line * 2,
        ),
      ];
    }
    case "dots": {
      const grid = placeGrid(graph, page);
      let commands = "";
      for (let row = 0; row <= grid.rows; row += 1)
        for (let column = 0; column <= grid.columns; column += 1)
          commands += `M${short(grid.x + column * size)} ${short(grid.y + row * size)}h0`;
      return [
        path(
          commands,
          color,
          0.5 * Math.sqrt(weight),
          ' stroke-linecap="round"',
        ),
      ];
    }
    case "lines": {
      const count = stepsIn(area.height - size, size);
      return [
        path(
          across(
            Array.from(
              { length: count + 1 },
              (_, index) => area.y + size * (index + 1),
            ),
          ),
          color,
          line,
        ),
      ];
    }
    case "isometric": {
      // Upright lines and two sets of lines at 30 degrees, cut off at the edge of the free area.
      const step = (size * Math.sqrt(3)) / 2;
      const columns = stepsIn(area.width, step);
      const x = (width - columns * step) / 2;
      const wide = columns * step;
      const rise = wide / Math.sqrt(3);
      let commands = "";
      for (let index = 0; index <= columns; index += 1)
        commands += `M${short(x + index * step)} ${area.y}V${short(bottom)}`;
      for (
        let y = area.y - Math.ceil(rise / size) * size;
        y <= bottom + rise;
        y += size
      )
        commands += `M${short(x)} ${short(y)}l${short(wide)} ${short(rise)}M${short(x)} ${short(y)}l${short(wide)} ${short(-rise)}`;
      return [
        `<clipPath id="area"><rect x="${short(x)}" y="${area.y}" width="${short(wide)}" height="${short(area.height)}"/></clipPath>`,
        `<g clip-path="url(#area)">${path(commands, color, line)}</g>`,
      ];
    }
    case "hexagons": {
      const wide = size * Math.sqrt(3);
      const step = size * 1.5;
      const columns = stepsIn(area.width - wide / 2, wide);
      const rows = stepsIn(area.height - size / 2, step);
      const x = (width - (columns + 0.5) * wide) / 2;
      const y = (height - rows * step - size / 2) / 2;
      let commands = "";
      for (let row = 0; row < rows; row += 1)
        for (let column = 0; column < columns; column += 1) {
          const left = x + column * wide + (row % 2 ? wide / 2 : 0);
          const top = y + row * step;
          commands += `M${short(left)} ${short(top + size / 2)}l${short(wide / 2)} ${short(-size / 2)}l${short(wide / 2)} ${short(size / 2)}v${short(size)}l${short(-wide / 2)} ${short(size / 2)}l${short(-wide / 2)} ${short(-size / 2)}z`;
        }
      return [path(commands, color, line)];
    }
    case "polar": {
      const circles = stepsIn(Math.min(area.width, area.height) / 2, size);
      const [cx, cy, most] = [width / 2, height / 2, circles * size];
      let rays = "";
      for (let angle = 0; angle < 360; angle += 15) {
        const turn = (angle * Math.PI) / 180;
        // Only every second ray reaches the middle, which would turn black otherwise.
        const from = angle % 30 ? size : 0;
        rays += `M${short(cx + from * Math.cos(turn))} ${short(cy - from * Math.sin(turn))}L${short(cx + most * Math.cos(turn))} ${short(cy - most * Math.sin(turn))}`;
      }
      return [
        ...Array.from(
          { length: circles },
          (_, index) =>
            `<circle cx="${short(cx)}" cy="${short(cy)}" r="${short((index + 1) * size)}" fill="none" stroke="${color}" stroke-width="${short(line)}"/>`,
        ),
        path(rays, color, line),
        ...Array.from({ length: 12 }, (_, index) => {
          const turn = (index * 30 * Math.PI) / 180;
          return textAt(
            `${index * 30}°`,
            short(cx + (most + 4) * Math.cos(turn)),
            short(cy - (most + 4) * Math.sin(turn) + 1),
            { size: 3, color: "#57534e", anchor: "middle" },
          );
        }),
      ];
    }
    case "log": {
      const columns = stepsIn(area.width, size);
      const x = (width - columns * size) / 2;
      const decades = Math.max(1, Math.round(area.height / 85));
      const tall = area.height / decades;
      let thin = "";
      let strong = "";
      for (let index = 0; index <= columns; index += 1) {
        const command = `M${short(x + index * size)} ${area.y}V${short(bottom)}`;
        if (index % 5) thin += command;
        else strong += command;
      }
      const labels: string[] = [];
      for (let decade = 0; decade < decades; decade += 1)
        for (let value = 1; value < 10; value += 1) {
          const y = bottom - (decade + Math.log10(value)) * tall;
          const command = `M${short(x)} ${short(y)}h${short(columns * size)}`;
          if (value === 1) strong += command;
          else thin += command;
          labels.push(
            textAt(String(value), short(x - 1.5), short(y + 0.9), {
              size: 2.6,
              color: "#57534e",
              anchor: "end",
            }),
          );
        }
      strong += `M${short(x)} ${area.y}h${short(columns * size)}`;
      return [
        path(thin, color, line),
        path(strong, color, line * 2.2),
        ...labels,
      ];
    }
    case "cornell": {
      const head = area.y + 18;
      const foot = bottom - 48;
      const cue = area.x + area.width * 0.3;
      const places: number[] = [];
      for (let y = head + size; y < foot - size / 2; y += size) places.push(y);
      return [
        path(across(places, cue), color, line),
        path(
          `${across([head, foot])}M${short(cue)} ${short(head)}V${short(foot)}`,
          color,
          line * 3,
        ),
        textAt("Topic and date", area.x, area.y + 4, {
          size: 3.4,
          color: "#57534e",
        }),
        textAt("Questions", area.x, head + 5, { size: 3.4, color: "#57534e" }),
        textAt("Notes", cue + 2, head + 5, { size: 3.4, color: "#57534e" }),
        textAt("In my own words", area.x, foot + 5, {
          size: 3.4,
          color: "#57534e",
        }),
      ];
    }
    case "writing": {
      const group = size * 3;
      const step = group + size;
      const count = Math.max(1, Math.floor((area.height + size) / step + 1e-6));
      const tops = Array.from(
        { length: count },
        (_, index) => area.y + index * step,
      );
      return [
        path(across(tops.flatMap((y) => [y, y + group])), color, line),
        path(
          across(tops.map((y) => y + size)),
          color,
          line,
          ' stroke-dasharray="2 1.5"',
        ),
        // The line on which the letters stand.
        path(across(tops.map((y) => y + 2 * size)), "#dc2626", line * 1.6),
      ];
    }
    case "music": {
      const staff = size * 4;
      const step = staff + size * 5;
      const count = Math.max(
        1,
        Math.floor((area.height + size * 5) / step + 1e-6),
      );
      return [
        path(
          across(
            Array.from(
              { length: count * 5 },
              (_, index) =>
                area.y + Math.floor(index / 5) * step + (index % 5) * size,
            ),
          ),
          color,
          line,
        ),
      ];
    }
  }
};

/** Keeps a step within the sizes that make sense for a kind of paper. */
export const limitSize = (kind: Kind, size: number): number =>
  Math.min(KINDS[kind].most, Math.max(KINDS[kind].least, size));

/** Draws a sheet with a line of exactly 5 cm at the foot, if wanted, to check the print. */
export const drawPaper = (graph: GraphPaper, hasRuler: boolean): Drawing => {
  const page = sheetSize(graph.paper, graph.isWide);
  const [width, height] = page;
  const y = height - Math.max(3.5, graph.margin / 2 - 0.5);
  const from = width / 2 - 25;
  return makeSheet(
    [
      ...drawKind({ ...graph, size: limitSize(graph.kind, graph.size) }, page),
      ...(hasRuler
        ? [
            lineAt(from, y, from + 50, y, "#57534e"),
            lineAt(from, y - 1, from, y + 1, "#57534e"),
            lineAt(from + 50, y - 1, from + 50, y + 1, "#57534e"),
            textAt("5 cm", from + 52, y + 0.9, { size: 2.6, color: "#57534e" }),
          ]
        : []),
    ].filter(Boolean),
    width,
    height,
  );
};
