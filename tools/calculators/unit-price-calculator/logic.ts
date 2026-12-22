/** Ways a product can be sold, with units as multiples of the first one listed. */
export const MEASURES = {
  weight: {
    label: "Weight",
    units: [
      { value: "g", label: "g", size: 1 },
      { value: "kg", label: "kg", size: 1000 },
      { value: "oz", label: "oz", size: 28.349523125 },
      { value: "lb", label: "lb", size: 453.59237 },
    ],
    per: [
      { value: "100g", label: "100 g", size: 100 },
      { value: "kg", label: "kg", size: 1000 },
      { value: "oz", label: "oz", size: 28.349523125 },
      { value: "lb", label: "lb", size: 453.59237 },
    ],
  },
  volume: {
    label: "Volume",
    units: [
      { value: "ml", label: "ml", size: 1 },
      { value: "l", label: "litre", size: 1000 },
      { value: "floz", label: "US fl oz", size: 29.5735295625 },
      { value: "gal", label: "US gallon", size: 3785.411784 },
    ],
    per: [
      { value: "100ml", label: "100 ml", size: 100 },
      { value: "l", label: "litre", size: 1000 },
      { value: "floz", label: "US fl oz", size: 29.5735295625 },
      { value: "gal", label: "US gallon", size: 3785.411784 },
    ],
  },
  count: {
    label: "Pieces",
    units: [
      { value: "pc", label: "pieces", size: 1 },
      { value: "dozen", label: "dozen", size: 12 },
    ],
    per: [
      { value: "pc", label: "piece", size: 1 },
      { value: "dozen", label: "dozen", size: 12 },
      { value: "100", label: "100 pieces", size: 100 },
    ],
  },
  length: {
    label: "Length",
    units: [
      { value: "m", label: "m", size: 1 },
      { value: "cm", label: "cm", size: 0.01 },
      { value: "ft", label: "ft", size: 0.3048 },
    ],
    per: [
      { value: "m", label: "metre", size: 1 },
      { value: "ft", label: "foot", size: 0.3048 },
    ],
  },
} as const;

export type Measure = keyof typeof MEASURES;

export type Product = {
  price: number;
  /** Size of one pack, already in the measure's base unit. */
  size: number;
  packs: number;
};

export type Ranked = {
  index: number;
  /** Price for one base unit. */
  unitPrice: number;
  /** How much more than the cheapest it costs for the same amount, in percent. */
  dearerBy: number;
};

/** Ranks products from cheapest to dearest for the same amount. */
export const rankProducts = (products: readonly Product[]): Ranked[] => {
  const priced = products
    .map(({ price, size, packs }, index) => ({
      index,
      unitPrice: price / (size * packs),
    }))
    .sort((a, b) => a.unitPrice - b.unitPrice);
  const best = priced[0]?.unitPrice ?? 0;
  return priced.map((item) => ({
    ...item,
    dearerBy: best > 0 ? (item.unitPrice / best - 1) * 100 : 0,
  }));
};
