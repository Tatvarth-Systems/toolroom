import { readNumber } from "@/lib/money";

import {
  convertLength,
  metresIn,
  readLength,
  type LengthUnit,
} from "./lengths";

/** Shapes a surface can have, with the names of the sides each one needs. */
export const AREA_SHAPES = [
  {
    value: "rectangle",
    label: "Rectangle or square",
    sides: ["Length", "Width"],
  },
  { value: "circle", label: "Circle", sides: ["Diameter"] },
  { value: "triangle", label: "Triangle", sides: ["Base", "Height"] },
  {
    value: "trapezoid",
    label: "Four sides, two parallel",
    sides: ["Parallel side 1", "Parallel side 2", "Distance between them"],
  },
] as const;

export type AreaShape = (typeof AREA_SHAPES)[number]["value"];

/** One typed surface. A surface to take away, such as a pond in a lawn, has `minus` set. */
export type Surface = {
  shape: AreaShape;
  a: string;
  b: string;
  c: string;
  count: string;
  minus: boolean;
};

export const SIDE_KEYS = ["a", "b", "c"] as const;

export const BLANK_SURFACE: Surface = {
  shape: "rectangle",
  a: "",
  b: "",
  c: "",
  count: "1",
  minus: false,
};

/** Returns the area of a shape from its sides, in the square of their unit. */
export const areaOf = (shape: AreaShape, a: number, b = 0, c = 0): number =>
  ({
    rectangle: a * b,
    circle: Math.PI * (a / 2) ** 2,
    triangle: (a * b) / 2,
    trapezoid: ((a + b) / 2) * c,
  })[shape];

/** Returns the names of the sides a shape needs. */
export const sidesOf = (shape: AreaShape): readonly string[] =>
  AREA_SHAPES.find(({ value }) => value === shape)?.sides ?? [];

export type ReadSurface = {
  /** Sides in metres, in the order of their names; undefined where nothing usable is typed. */
  sides: { value?: number; error?: string }[];
  count: { value?: number; error?: string };
  /** Square metres for all copies, below zero when taken away; undefined while incomplete. */
  area?: number;
};

/** Reads one typed surface. */
export const readSurface = (
  surface: Surface,
  unit: LengthUnit,
): ReadSurface => {
  const sides = sidesOf(surface.shape).map((_, index) =>
    readLength(surface[SIDE_KEYS[index]], unit),
  );
  const count = readNumber(surface.count, { min: 1, max: 1000, integer: true });
  const [a, b, c] = sides.map(({ value }) => value);
  const ready =
    sides.every(({ value }) => value !== undefined) &&
    count.value !== undefined;
  return {
    sides,
    count,
    area:
      ready && a !== undefined
        ? areaOf(surface.shape, a, b, c) *
          (count.value ?? 1) *
          (surface.minus ? -1 : 1)
        : undefined,
  };
};

/** Adds up surfaces in square metres; undefined until one is complete, or while anything typed is wrong. */
export const totalArea = (read: readonly ReadSurface[]): number | undefined => {
  const wrong = read.some(
    ({ sides, count }) => count.error || sides.some(({ error }) => error),
  );
  const areas = read.flatMap(({ area }) => area ?? []);
  return wrong || !areas.length
    ? undefined
    : areas.reduce((sum, area) => sum + area, 0);
};

/** Rewrites the sides of a surface in another unit. */
export const convertSurface = (
  { a, b, c }: Surface,
  from: LengthUnit,
  to: LengthUnit,
): Pick<Surface, "a" | "b" | "c"> => ({
  a: convertLength(a, from, to),
  b: convertLength(b, from, to),
  c: convertLength(c, from, to),
});

/** Turns square metres into the square of a unit. */
export const inSquare = (squareMetres: number, unit: LengthUnit): number =>
  squareMetres / metresIn(unit) ** 2;
