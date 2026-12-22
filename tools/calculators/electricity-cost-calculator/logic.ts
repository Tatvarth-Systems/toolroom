export type Appliance = {
  watts: number;
  hours: number;
  quantity: number;
};

/** Finds the units (kWh) an appliance uses over a number of days. */
export const unitsUsed = (
  { watts, hours, quantity }: Appliance,
  days: number,
): number => (watts * hours * quantity * days) / 1000;

export type Slab = {
  /** Last unit in the slab; undefined means it has no upper limit. */
  upTo?: number;
  rate: number;
};

export type SlabLine = {
  from: number;
  to: number;
  units: number;
  rate: number;
  cost: number;
};

/** "each" charges every slab at its own rate; "top" charges all units at the rate of the slab reached. */
export type SlabMethod = "each" | "top";

/** Says what is wrong with a tariff, if anything: limits must rise and only the last may be open. */
export const checkSlabs = (slabs: readonly Slab[]): string | undefined => {
  let last = 0;
  for (const [index, { upTo }] of slabs.entries()) {
    if (upTo === undefined) {
      if (index < slabs.length - 1)
        return `Slab ${index + 1} needs an upper limit`;
    } else if (upTo <= last) return `Slab ${index + 1} must end above ${last}`;
    else last = upTo;
  }
  return undefined;
};

export type BillAnswer = {
  lines: SlabLine[];
  energy: number;
  fixed: number;
  tax: number;
  total: number;
  /** Rate for one more unit. */
  nextRate: number;
};

/** Works out an electricity bill from units used; units past the last limit are charged at the last rate. */
export const slabBill = (
  units: number,
  slabs: readonly Slab[],
  method: SlabMethod,
  fixed = 0,
  taxPercent = 0,
): BillAnswer => {
  const reached = slabs.findIndex(
    ({ upTo }) => upTo === undefined || units <= upTo,
  );
  const top = reached === -1 ? slabs.length - 1 : reached;
  const lines: SlabLine[] = [];
  if (method === "top") {
    const { rate } = slabs[top];
    lines.push({ from: 0, to: units, units, rate, cost: units * rate });
  } else {
    let from = 0;
    slabs.slice(0, top + 1).forEach(({ upTo, rate }, index) => {
      const to = index === top ? units : (upTo ?? units);
      lines.push({
        from,
        to,
        units: to - from,
        rate,
        cost: (to - from) * rate,
      });
      from = to;
    });
  }
  const energy = lines.reduce((sum, line) => sum + line.cost, 0);
  const tax = ((energy + fixed) * taxPercent) / 100;
  const next = slabs.find(({ upTo }) => upTo === undefined || units < upTo);
  return {
    lines,
    energy,
    fixed,
    tax,
    total: energy + fixed + tax,
    nextRate: (next ?? slabs[slabs.length - 1]).rate,
  };
};
