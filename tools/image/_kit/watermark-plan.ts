import type { Size } from "./size-plan";

/** Places for a single watermark, row by row. */
export const SPOTS = [
  "top-left",
  "top",
  "top-right",
  "left",
  "middle",
  "right",
  "bottom-left",
  "bottom",
  "bottom-right",
] as const;

export type Spot = (typeof SPOTS)[number];

/** How a watermark lies on a picture. */
export type MarkLayout = {
  /** One place, or all over the picture. */
  place: Spot | "all";
  /** Width of the mark in percent of the width of the picture. */
  size: number;
  /** Degrees, clockwise when positive. */
  angle: number;
  /** Space to the edges, or between copies, in percent of the shorter side. */
  space: number;
};

/** Works out how large a mark gets and where the middle of each copy lies. `ratio` is its width divided by its height. */
export const planWatermark = (
  picture: Size,
  ratio: number,
  { place, size, angle, space }: MarkLayout,
): { mark: Size; centers: { x: number; y: number }[] } => {
  const { width, height } = picture;
  const turn = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
  const gap = (Math.min(width, height) * space) / 100;
  const wide = (width * size) / 100;
  /** Gives the room that a turned mark takes up. */
  const roomOf = (across: number): Size => ({
    width: across * cos + (across / ratio) * sin,
    height: across * sin + (across / ratio) * cos,
  });
  if (place !== "all") {
    const full = roomOf(wide);
    // A tall mark may not fit into a wide picture at the size asked for.
    const scale = Math.min(
      1,
      Math.max(0.05, (width - 2 * gap) / full.width),
      Math.max(0.05, (height - 2 * gap) / full.height),
    );
    const mark = { width: wide * scale, height: (wide * scale) / ratio };
    const room = roomOf(mark.width);
    /** Finds the middle along one side. */
    const along = (whole: number, own: number, first: string, last: string) =>
      place.includes(first)
        ? gap + own / 2
        : place.includes(last)
          ? whole - gap - own / 2
          : whole / 2;
    return {
      mark,
      centers: [
        {
          x: along(width, room.width, "left", "right"),
          y: along(height, room.height, "top", "bottom"),
        },
      ],
    };
  }
  const mark = { width: wide, height: wide / ratio };
  const across = mark.width + Math.max(gap, wide * 0.08) * 1.5;
  const down = mark.height + Math.max(gap, wide * 0.05) * 1.5;
  // Rows follow the angle, so they have to reach the corners from the middle.
  const reach = Math.hypot(width, height) / 2 + Math.hypot(across, down);
  const [rows, columns] = [Math.ceil(reach / down), Math.ceil(reach / across)];
  const centers: { x: number; y: number }[] = [];
  const room = roomOf(mark.width);
  for (let row = -rows; row <= rows; row += 1)
    for (let column = -columns; column <= columns; column += 1) {
      // Every other row is moved by half, so that gaps don't line up.
      const [u, v] = [(column + (row % 2 ? 0.5 : 0)) * across, row * down];
      const x = width / 2 + u * Math.cos(turn) - v * Math.sin(turn);
      const y = height / 2 + u * Math.sin(turn) + v * Math.cos(turn);
      if (
        x > -room.width / 2 &&
        x < width + room.width / 2 &&
        y > -room.height / 2 &&
        y < height + room.height / 2
      )
        centers.push({ x, y });
    }
  return { mark, centers };
};
