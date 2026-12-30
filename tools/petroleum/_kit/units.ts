export const SYSTEMS = [
  { value: "bar", label: "Metric, bar" },
  { value: "kgf", label: "Metric, kg/cm²" },
  { value: "us", label: "US units" },
] as const;

export type System = (typeof SYSTEMS)[number]["value"];

type Unit = {
  symbol: string;
  /** Size of 1 in the metric unit. */ factor: number;
  shift?: number;
};

/** Builds a dimension that is the same in both metric systems. */
const both = (metric: string, us: string, factor: number, shift?: number) => {
  const unit: Unit = { symbol: metric, factor: 1 };
  return { bar: unit, kgf: unit, us: { symbol: us, factor, shift } as Unit };
};

/** What the tools count in. Sums are done in the metric unit of each line. */
export const DIMENSIONS = {
  pressure: {
    bar: { symbol: "bar", factor: 1 },
    kgf: { symbol: "kg/cm²", factor: 0.980665 },
    us: { symbol: "psi", factor: 0.0689475729 },
  },
  size: both("mm", "in", 25.4),
  distance: both("km", "mi", 1.609344),
  height: both("m", "ft", 0.3048),
  temperature: both("°C", "°F", 1 / 1.8, -32),
  difference: both("°C", "°F", 1 / 1.8),
  volume: both("m³", "bbl", 0.158987294928),
  flow: both("m³/h", "bbl/h", 0.158987294928),
  gasFlow: both("MMSCMD", "MMSCFD", 0.028316846592),
  gasVolume: both("SCM", "SCF", 0.028316846592),
  speed: both("m/s", "mph", 0.44704),
  density: both("kg/m³", "lb/ft³", 16.01846337),
  weight: both("kg/m", "lb/ft", 1.48816394),
  mass: both("t", "short ton", 0.90718474),
  mud: both("g/cc", "ppg", 0.1198264273),
  gradient: {
    bar: { symbol: "bar/m", factor: 1 },
    kgf: { symbol: "kg/cm² per m", factor: 0.980665 },
    us: { symbol: "psi/ft", factor: 0.0689475729 / 0.3048 },
  },
  climb: both("m/min", "ft/min", 0.3048),
  pump: both("l/min", "gpm", 3.785411784),
  small: both("litres", "gal", 3.785411784),
} as const satisfies Record<string, Record<System, Unit>>;

export type Dimension = keyof typeof DIMENSIONS;

/** Turns a figure in the visitor's unit into the metric one. */
export const toBase = (
  value: number,
  dimension: Dimension,
  system: System,
): number => {
  const { factor, shift = 0 }: Unit = DIMENSIONS[dimension][system];
  return (value + shift) * factor;
};

/** Turns a metric figure into the visitor's unit. */
export const fromBase = (
  value: number,
  dimension: Dimension,
  system: System,
): number => {
  const { factor, shift = 0 }: Unit = DIMENSIONS[dimension][system];
  return value / factor - shift;
};
