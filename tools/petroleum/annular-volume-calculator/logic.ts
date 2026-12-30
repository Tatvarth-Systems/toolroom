/** Volume in m³ of 1 m of a round space, for each square inch of its diameter squared. */
const PER_METRE = (Math.PI / 4) * 0.0254 ** 2;

/** Returns the volume in m³ between two diameters in inches over a length in m. */
export const ringVolume = (
  outside: number,
  inside: number,
  length: number,
): number => (outside ** 2 - inside ** 2) * PER_METRE * length;

export type Well = {
  /** Depths along the hole in m, diameters in inches. */
  depth: number;
  hole: number;
  /** Extra volume of the open hole by wash-out, in percent. */
  washout: number;
  shoe: number;
  casing: number;
  pipeOutside: number;
  pipeInside: number;
  collarLength: number;
  collarOutside: number;
  collarInside: number;
};

export type Section = {
  name: string;
  from: number;
  to: number;
  /** m³ in the section and for each metre. */
  volume: number;
  perMetre: number;
};

/** Splits the annulus where the hole or the string changes, and adds up the volumes in m³. */
export const wellVolumes = (well: Well) => {
  const { depth, shoe, collarLength } = well;
  const top = depth - collarLength;
  const edges = [...new Set([0, Math.min(shoe, depth), top, depth])].sort(
    (a, b) => a - b,
  );
  const sections: Section[] = edges.slice(1).map((to, index) => {
    const from = edges[index];
    const isCased = to <= shoe;
    const isCollar = from >= top;
    const perMetre =
      ringVolume(
        isCased ? well.casing : well.hole,
        isCollar ? well.collarOutside : well.pipeOutside,
        1,
      ) * (isCased ? 1 : 1 + well.washout / 100);
    return {
      name: `${isCollar ? "Collars" : "Drill pipe"} in ${isCased ? "casing" : "open hole"}`,
      from,
      to,
      perMetre,
      volume: perMetre * (to - from),
    };
  });
  const annulus = sections.reduce((sum, { volume }) => sum + volume, 0);
  const string =
    ringVolume(well.pipeInside, 0, top) +
    ringVolume(well.collarInside, 0, collarLength);
  return {
    sections,
    annulus,
    string,
    steel:
      ringVolume(well.pipeOutside, well.pipeInside, top) +
      ringVolume(well.collarOutside, well.collarInside, collarLength),
  };
};

/** Finds what does not fit, in words, or nothing when the string goes into the hole. */
export const wellProblem = (well: Well): string | undefined => {
  if (well.collarLength > well.depth)
    return "The collars are longer than the hole";
  if (well.pipeInside >= well.pipeOutside)
    return "The bore of the drill pipe must be smaller than its outside";
  if (well.collarLength > 0 && well.collarInside >= well.collarOutside)
    return "The bore of the collars must be smaller than their outside";
  const isOpen = well.depth > well.shoe;
  const hasCasing = well.shoe > 0;
  const top = well.depth - well.collarLength;
  if (hasCasing && well.pipeOutside >= well.casing)
    return "The drill pipe doesn't fit into the casing";
  if (isOpen && well.pipeOutside >= well.hole)
    return "The drill pipe doesn't fit into the hole";
  if (well.collarLength > 0 && isOpen && well.collarOutside >= well.hole)
    return "The collars don't fit into the hole";
  if (
    well.collarLength > 0 &&
    top < well.shoe &&
    well.collarOutside >= well.casing
  )
    return "The collars don't fit into the casing";
  return undefined;
};

/** Returns what a triplex pump moves with one stroke, in m³. Liner and stroke are in inches. */
export const triplexOutput = (
  liner: number,
  stroke: number,
  percent: number,
): number => (3 * ringVolume(liner, 0, 0.0254 * stroke) * percent) / 100;
