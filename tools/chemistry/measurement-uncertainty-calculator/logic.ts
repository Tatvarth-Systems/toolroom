import { roundTo } from "@/lib/money";

/**
 * How a stated uncertainty becomes a standard uncertainty. Divisors from the Eurachem/CITAC guide
 * QUAM:2012, section 8.1 and Appendix E, read on 2026-12-30.
 */
export const KINDS = [
  { value: "deviation", label: "Standard deviation", divisor: 1 },
  {
    value: "rectangular",
    label: "± limits, rectangular",
    divisor: Math.sqrt(3),
  },
  { value: "triangular", label: "± limits, triangular", divisor: Math.sqrt(6) },
  { value: "expanded", label: "Certificate, k = 2", divisor: 2 },
] as const;
export type Kind = (typeof KINDS)[number]["value"];

/** Products and quotients add relative uncertainties; sums and differences add absolute ones. */
export type Model = "product" | "sum";

export type Source = {
  name: string;
  value?: number;
  uncertainty: number;
  kind: Kind;
  isPercent: boolean;
  /** Number of readings behind a mean; only for a standard deviation. */
  repeats?: number;
};

export type Budget = {
  parts: {
    name: string;
    standard: number;
    /** Standard uncertainty that this source brings into the result, in the result's unit. */
    contribution: number;
    /** Share of the combined variance in percent. */
    share: number;
  }[];
  combined: number;
  expanded: number;
};

/** Turns a stated uncertainty into a standard uncertainty in the same unit. */
export const standardOf = ({
  uncertainty,
  kind,
  repeats = 1,
}: Pick<Source, "uncertainty" | "kind" | "repeats">): number => {
  const { divisor } = KINDS.find(({ value }) => value === kind) ?? KINDS[0];
  return (
    uncertainty / divisor / (kind === "deviation" ? Math.sqrt(repeats) : 1)
  );
};

/** Tells whether a source can't be used without the value it belongs to. */
export const needsValue = (model: Model, isPercent: boolean): boolean =>
  model === "product" ? !isPercent : isPercent;

/** Combines the sources by the root of the sum of squares and multiplies by the coverage factor. */
export const combine = (
  result: number,
  sources: readonly Source[],
  model: Model,
  coverage: number,
): Budget | undefined => {
  if (
    !sources.length ||
    sources.some(
      ({ isPercent, value }) => needsValue(model, isPercent) && !value,
    )
  )
    return undefined;
  const raw = sources.map((source) => {
    const standard = standardOf(source);
    const size = Math.abs(source.value ?? 1);
    if (model === "sum")
      return {
        name: source.name,
        standard,
        contribution: source.isPercent ? (standard / 100) * size : standard,
      };
    const relative = source.isPercent ? standard / 100 : standard / size;
    return {
      name: source.name,
      standard,
      contribution: relative * Math.abs(result),
    };
  });
  const variance = raw.reduce(
    (sum, { contribution }) => sum + contribution ** 2,
    0,
  );
  const combined = Math.sqrt(variance);
  return {
    parts: raw.map((part) => ({
      ...part,
      share: variance ? (part.contribution ** 2 / variance) * 100 : 0,
    })),
    combined,
    expanded: combined * coverage,
  };
};

/** Rounds the expanded uncertainty to two figures and gives the decimals to use for both. */
export const reportOf = (
  result: number,
  expanded: number,
): { result: number; expanded: number; decimals: number } => {
  if (!(expanded > 0)) return { result, expanded, decimals: 4 };
  const rounded = Number(expanded.toPrecision(2));
  const decimals = Math.max(0, 1 - Math.floor(Math.log10(rounded)));
  return { result: roundTo(result, decimals), expanded: rounded, decimals };
};
