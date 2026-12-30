/** Works out the grams to weigh for a solution; `purity` is in percent. */
export const massToWeigh = (
  molar: number,
  litres: number,
  mass: number,
  purity = 100,
): number => (molar * litres * mass * 100) / purity;

/** Works out the strength in mol/L of a weighed amount in a volume. */
export const strengthOf = (
  grams: number,
  litres: number,
  mass: number,
  purity = 100,
): number => (grams * purity) / 100 / mass / litres;

/** Works out how many litres an amount makes at a strength. */
export const volumeFor = (
  grams: number,
  molar: number,
  mass: number,
  purity = 100,
): number => (grams * purity) / 100 / mass / molar;
