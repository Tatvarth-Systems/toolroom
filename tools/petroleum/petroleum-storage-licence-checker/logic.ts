/**
 * Limits of the Petroleum Act, 1934 (sections 7 to 9 and 11) and the Petroleum Rules, 2002 (rules 137
 * to 140 and the First Schedule), as repeated in PESO's guide to licences of January 2025. Read on
 * 2026-12-30. A draft of 3 September 2026 changes the no-objection certificate, not these limits.
 */
export const FREE = { A: 30, B: 2500, C: 45_000 } as const;
/** Class A that the owner of an engine or vehicle may keep to run it. */
export const FREE_ENGINE = 100;
/** Containers above this many litres count as bulk. */
export const BULK = 1000;
/** Largest amounts that the district authority licenses, otherwise than in bulk. */
export const DISTRICT = { A: 300, B: 25_000 } as const;
/** Class C: amounts from which a report, an enclosure or a shed is asked for. */
export const REPORT = 5000;
export const SHED = 2500;

export type PetroleumClass = "A" | "B" | "C" | "none";

export const PRODUCTS = [
  { value: "diesel", label: "Diesel (HSD)", kind: "B" },
  { value: "petrol", label: "Petrol (MS)", kind: "A" },
  { value: "kerosene", label: "Kerosene or jet fuel", kind: "B" },
  { value: "fo", label: "Furnace oil", kind: "C" },
  { value: "ldo", label: "Light diesel oil (LDO)", kind: "C" },
  { value: "ethanol", label: "Ethanol, methanol or acetone", kind: "A" },
  { value: "lube", label: "Lubricating oil", kind: "none" },
  { value: "a", label: "Other, flash point below 23°C", kind: "A" },
  { value: "b", label: "Other, 23 to below 65°C", kind: "B" },
  { value: "c", label: "Other, 65 to below 93°C", kind: "C" },
  { value: "heavy", label: "Other, 93°C or more", kind: "none" },
] as const satisfies readonly {
  value: string;
  label: string;
  kind: PetroleumClass;
}[];

export type Stock = {
  kind: PetroleumClass;
  litres: number;
  /** Size of the largest tank or drum in litres. */
  container: number;
};

export type Form = "XII" | "XIII" | "XIV" | "XV" | "XVI";

export type Answer = {
  /** The licence that fits, or none. */
  form?: Form;
  reasons: string[];
  duties: string[];
};

/** Writes litres. */
const litres = (value: number): string =>
  `${value.toLocaleString("en-IN")} litres`;

/** Tells whether storage at one place needs a licence, which one, and why. */
export const checkStorage = (
  stocks: readonly Stock[],
  {
    isSold,
    isForEngine,
    hasPump,
  }: { isSold: boolean; isForEngine: boolean; hasPump: boolean },
): Answer => {
  /** Adds up a class. */
  const sum = (kind: PetroleumClass): number =>
    stocks.reduce(
      (total, stock) => total + (stock.kind === kind ? stock.litres : 0),
      0,
    );
  const total = { A: sum("A"), B: sum("B"), C: sum("C") };
  /** Tells whether a class lies in a container above 1,000 litres. */
  const isBulk = (kind: PetroleumClass): boolean =>
    stocks.some(
      (stock) =>
        stock.kind === kind && stock.litres > 0 && stock.container > BULK,
    );
  const reasons: string[] = [];
  const duties: string[] = [];
  const classes = (["A", "B", "C"] as const).filter((kind) => total[kind] > 0);

  if (total.A) {
    const free = isForEngine ? FREE_ENGINE : FREE.A;
    if (isSold)
      reasons.push(
        "Class A is for sale, so the free limit doesn't apply to it.",
      );
    else if (total.A > free)
      reasons.push(
        `Class A: ${litres(total.A)} are more than the ${litres(free)} that are free.`,
      );
    else {
      duties.push(
        "Class A: keep it in closed metal cans of up to 25 litres, or in glass of up to 1 litre.",
      );
      if (total.A > FREE.A)
        duties.push(
          "Class A above 30 litres: keep it in an isolated place, away from rooms where people live, work or meet.",
        );
    }
  }
  if (total.B > FREE.B)
    reasons.push(
      `Class B: ${litres(total.B)} are more than the ${litres(FREE.B)} that are free.`,
    );
  if (isBulk("B"))
    reasons.push(
      `Class B: a tank or drum holds more than ${litres(BULK)}. The free limit covers only smaller ones.`,
    );
  if (total.C > FREE.C)
    reasons.push(
      `Class C: ${litres(total.C)} are more than the ${litres(FREE.C)} that are free.`,
    );
  if (total.C && classes.length > 1)
    reasons.push(
      "Class C may be stored together with another class only under a licence (rule 137).",
    );

  if (reasons.length) {
    const anyBulk = classes.some(isBulk);
    const single = classes.length === 1 ? classes[0] : undefined;
    const form: Form = anyBulk
      ? hasPump
        ? "XIV"
        : "XV"
      : single === "A" && total.A <= DISTRICT.A
        ? "XII"
        : single === "B" && total.B <= DISTRICT.B
          ? "XIII"
          : "XVI";
    return { form, reasons, duties: [] };
  }

  if (total.C) {
    if (isBulk("C")) {
      duties.push(
        "Class C tanks: iron or steel, well built and free of leaks.",
      );
      if (
        stocks.some(({ kind, container }) => kind === "C" && container > REPORT)
      )
        duties.push(
          "Class C tank above 5,000 litres: put it in a walled enclosure or pit that can hold the largest tank, 1.5 m clear of protected works.",
        );
    } else if (total.C > SHED)
      duties.push(
        "Class C drums above 2,500 litres: keep them in a shed with a sill or a sunken floor of 30 cm.",
      );
    if (total.C > REPORT)
      duties.push(
        "Class C above 5,000 litres: send the plans to PESO and get its approval before storage begins (rule 140).",
      );
  }
  return { reasons, duties };
};
