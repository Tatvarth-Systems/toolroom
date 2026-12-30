export type Water = {
  ph: number;
  /** In °C. */
  temperature: number;
  /** Total dissolved solids in mg/L. */
  solids: number;
  /** Calcium hardness in mg/L as calcium carbonate. */
  calcium: number;
  /** Total alkalinity in mg/L as calcium carbonate. */
  alkalinity: number;
};

/** Works out the Langelier and Ryznar indexes with the usual shortened formula: pHs = (9.3 + A + B) − (C + D). */
export const readScaling = ({
  ph,
  temperature,
  solids,
  calcium,
  alkalinity,
}: Water) => {
  const a = (Math.log10(solids) - 1) / 10;
  const b = -13.12 * Math.log10(temperature + 273) + 34.55;
  const c = Math.log10(calcium) - 0.4;
  const d = Math.log10(alkalinity);
  const saturation = 9.3 + a + b - (c + d);
  return {
    a,
    b,
    c,
    d,
    saturation,
    langelier: ph - saturation,
    ryznar: 2 * saturation - ph,
  };
};

/** Says what a Langelier index means; −0.5 to 0.5 is the range that waterworks aim for. */
export const readLangelier = (
  index: number,
): "dissolves" | "balanced" | "scales" =>
  index < -0.5 ? "dissolves" : index > 0.5 ? "scales" : "balanced";

/** Says what a Ryznar index means. Books put the borders at slightly different places. */
export const readRyznar = (
  index: number,
): "dissolves" | "balanced" | "scales" =>
  index < 6 ? "scales" : index > 7 ? "dissolves" : "balanced";
