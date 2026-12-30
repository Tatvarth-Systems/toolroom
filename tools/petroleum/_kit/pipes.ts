/** Outside diameters in mm by nominal size in inches, as in ASME B36.10M. */
export const PIPE_SIZES = [
  ["2", 60.3],
  ["3", 88.9],
  ["4", 114.3],
  ["6", 168.3],
  ["8", 219.1],
  ["10", 273.0],
  ["12", 323.8],
  ["14", 355.6],
  ["16", 406.4],
  ["18", 457],
  ["20", 508],
  ["22", 559],
  ["24", 610],
  ["26", 660],
  ["28", 711],
  ["30", 762],
  ["32", 813],
  ["34", 864],
  ["36", 914],
  ["38", 965],
  ["40", 1016],
  ["42", 1067],
  ["44", 1118],
  ["46", 1168],
  ["48", 1219],
] as const;

/** Usual wall thicknesses of line pipe in mm, which are steps of a sixteenth or thirty-second of an inch. */
export const WALLS = [
  3.2, 4, 4.8, 5.6, 6.4, 7.1, 7.9, 8.7, 9.5, 10.3, 11.1, 11.9, 12.7, 14.3, 15.9,
  17.5, 19.1, 20.6, 22.2, 23.8, 25.4, 28.6, 31.8,
] as const;

/** Specified minimum yield strength in MPa. The names of the grades are the same figure in ksi. */
export const GRADES = [
  { value: "B", label: "B (L245)", yield: 245 },
  { value: "X42", label: "X42 (L290)", yield: 290 },
  { value: "X46", label: "X46 (L320)", yield: 320 },
  { value: "X52", label: "X52 (L360)", yield: 360 },
  { value: "X56", label: "X56 (L390)", yield: 390 },
  { value: "X60", label: "X60 (L415)", yield: 415 },
  { value: "X65", label: "X65 (L450)", yield: 450 },
  { value: "X70", label: "X70 (L485)", yield: 485 },
  { value: "X80", label: "X80 (L555)", yield: 555 },
] as const;

/** Returns the steel weight of a pipe in kg/m, at 7,850 kg/m³. Diameters and walls are in mm. */
export const steelWeight = (diameter: number, wall: number): number =>
  Math.PI * (diameter - wall) * wall * 7850e-6;

/** Returns the volume inside 1 m of pipe in m³. */
export const boreArea = (diameter: number, wall: number): number =>
  (Math.PI / 4) * ((diameter - 2 * wall) / 1000) ** 2;

/** Returns the hoop stress in MPa for a pressure in bar (Barlow, with the outside diameter). */
export const hoopStress = (
  bar: number,
  diameter: number,
  wall: number,
): number => ((bar / 10) * diameter) / (2 * wall);

/** Returns the pressure in bar that gives a hoop stress in MPa. */
export const hoopPressure = (
  stress: number,
  diameter: number,
  wall: number,
): number => ((2 * stress * wall) / diameter) * 10;
