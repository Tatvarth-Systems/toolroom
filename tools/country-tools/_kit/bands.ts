/** One step of a tax: the rate, in percent, up to an amount. */
export type Band = { name: string; upTo: number; rate: number };

/** The part of an amount in one band, and the tax on it. */
export type BandTax = Band & { from: number; amount: number; tax: number };

/** Splits an amount over bands and works out the tax in each; bands that aren't reached are left out. */
export const taxByBand = (
  amount: number,
  bands: readonly Band[],
): BandTax[] => {
  let from = 0;
  const parts: BandTax[] = [];
  for (const band of bands) {
    const part = Math.min(amount, band.upTo) - from;
    if (part <= 0) break;
    parts.push({ ...band, from, amount: part, tax: (part * band.rate) / 100 });
    from = band.upTo;
  }
  return parts;
};

/** Adds up the tax in every band. */
export const sumTax = (parts: readonly BandTax[]): number =>
  parts.reduce((sum, { tax }) => sum + tax, 0);
