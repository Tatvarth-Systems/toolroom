/** Bar for each metre of fluid with a density of 1 g/cc. */
export const BAR_PER_METRE = 0.0980665;

/** Density of barite in g/cc, as in the usual field formula. */
const BARITE = 4.2;

/** Returns the pressure in bar of a column of mud. Density is in g/cc and true vertical depth in m. */
export const columnPressure = (mud: number, depth: number): number =>
  mud * BAR_PER_METRE * depth;

/** Returns the mud weight in g/cc whose column gives a pressure in bar. */
export const mudFor = (bar: number, depth: number): number =>
  bar / (BAR_PER_METRE * depth);

/** Returns the density in g/cc that the bottom feels while pumping, with the pressure lost in the annulus in bar. */
export const circulatingDensity = (
  mud: number,
  loss: number,
  depth: number,
): number => mud + mudFor(loss, depth);

/** Finds the barite in tonnes that raises a volume of mud in m³ to a new weight, and the volume it adds. */
export const bariteFor = (
  volume: number,
  from: number,
  to: number,
): { tonnes: number; added: number } | undefined => {
  if (to <= from || to >= BARITE) return undefined;
  const tonnes = (volume * BARITE * (to - from)) / (BARITE - to);
  return { tonnes, added: tonnes / BARITE };
};
