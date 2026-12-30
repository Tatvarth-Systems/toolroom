/** Chlorine products with a usual strength in percent of available chlorine. */
export const PRODUCTS = [
  { value: "powder", label: "Bleaching powder", percent: 30, isLiquid: false },
  {
    value: "granules",
    label: "Calcium hypochlorite granules (HTH)",
    percent: 65,
    isLiquid: false,
  },
  {
    value: "liquid",
    label: "Sodium hypochlorite solution",
    percent: 10,
    isLiquid: true,
  },
  { value: "bleach", label: "Household bleach", percent: 5, isLiquid: true },
] as const;

export type ProductId = (typeof PRODUCTS)[number]["value"];

/** Jobs with the dose in mg/L that they start from. */
export const JOBS = [
  // 5 g of bleaching powder with 30% for 1,000 L, India's Swajal guide.
  { value: "drinking", label: "Treat drinking water", dose: 1.5 },
  // WHO's technical note 3: 80 g of granules with 60 to 80% for 1,000 L, 24 hours.
  { value: "tank", label: "Disinfect a cleaned, empty tank", dose: 50 },
] as const;

export type JobId = (typeof JOBS)[number]["value"];

/** WHO's guideline value for free chlorine in drinking water, in mg/L. */
export const MOST_TO_DRINK = 5;

/** Litres in each unit of volume. */
export const TANK_UNITS = [
  { value: "L", label: "litres", size: 1 },
  { value: "m3", label: "m³ (KL)", size: 1000 },
  { value: "gal", label: "US gallons", size: 3.785411784 },
] as const;

export type TankUnit = (typeof TANK_UNITS)[number]["value"];

/** Works out grams of chlorine for litres of water at a dose in mg/L. */
export const chlorineNeeded = (litres: number, dose: number): number =>
  (litres * dose) / 1000;

/** Works out the product to add: grams of a powder, or millilitres of a liquid with percent as g in 100 mL. */
export const productNeeded = (chlorine: number, percent: number): number =>
  (chlorine * 100) / percent;

/** Works out the litres in a tank with sides in metres. */
export const boxLitres = (
  length: number,
  width: number,
  depth: number,
): number => length * width * depth * 1000;

/** Works out the litres in a round tank with sizes in metres. */
export const roundLitres = (diameter: number, depth: number): number =>
  (Math.PI / 4) * diameter ** 2 * depth * 1000;
