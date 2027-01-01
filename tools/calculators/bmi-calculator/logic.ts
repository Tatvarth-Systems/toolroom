import { roundTo } from "@/lib/money";

type Band = { name: string; from: number };
type Scale = { value: string; label: string; bands: readonly Band[] };

// South Asian cut-offs follow the 2009 Indian consensus (overweight from 23, obesity from 25); 18.5 and
// the international ones are the WHO's. The consensus itself starts the healthy range at 18.0. Misra et
// al. 2025 (PMID 39814628) propose stage 1 obesity from 23. Checked 30 December 2026.
export const SCALES = [
  {
    value: "asian",
    label: "South Asian",
    bands: [
      { name: "Underweight", from: 0 },
      { name: "Healthy weight", from: 18.5 },
      { name: "Overweight", from: 23 },
      { name: "Obesity", from: 25 },
    ],
  },
  {
    value: "who",
    label: "International (WHO)",
    bands: [
      { name: "Underweight", from: 0 },
      { name: "Healthy weight", from: 18.5 },
      { name: "Overweight", from: 25 },
      { name: "Obesity", from: 30 },
    ],
  },
] as const satisfies readonly Scale[];

export type ScaleId = (typeof SCALES)[number]["value"];

/** Finds the bands of a scale. */
export const bandsOf = (scale: ScaleId): readonly Band[] =>
  (SCALES.find(({ value }) => value === scale) ?? SCALES[0]).bands;

/** Works out body mass index to one decimal, the precision the bands are read at. */
export const bodyMassIndex = (cm: number, kg: number): number =>
  roundTo(kg / (cm / 100) ** 2, 1);

/** Names the band a body mass index falls in. */
export const bandFor = (bmi: number, scale: ScaleId): string =>
  bandsOf(scale).findLast(({ from }) => bmi >= from)?.name ?? "";

/** Writes a band's limits, e.g. "18.5 to 22.9". */
export const bandText = (scale: ScaleId, index: number): string => {
  const bands = bandsOf(scale);
  const next = bands[index + 1];
  if (!next) return `${bands[index].from} or more`;
  return index === 0
    ? `Below ${next.from}`
    : `${bands[index].from} to ${roundTo(next.from - 0.1, 1)}`;
};

/** Finds the weights in kilograms that give a healthy index at a height. */
export const healthyWeights = (
  cm: number,
  scale: ScaleId,
): { low: number; high: number } => {
  const [, healthy, over] = bandsOf(scale);
  const squared = (cm / 100) ** 2;
  return {
    low: healthy.from * squared,
    high: roundTo(over.from - 0.1, 1) * squared,
  };
};
