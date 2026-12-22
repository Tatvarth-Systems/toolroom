/** Splits an amount by weight into whole steps, such as paise, so the shares always add up to the amount. */
export const shareOut = (
  total: number,
  weights: readonly number[],
  step = 0.01,
): number[] => {
  const all = weights.reduce((sum, weight) => sum + weight, 0);
  if (all <= 0) return weights.map(() => 0);
  const steps = Math.round(total / step);
  const exact = weights.map((weight) => (steps * weight) / all);
  // The nudge stops a share such as 2.9999999999 from losing a whole step.
  const shares = exact.map((share) => Math.floor(share + 1e-9));
  const left = steps - shares.reduce((sum, share) => sum + share, 0);
  // Steps left over go to the shares that lost most when rounded down.
  exact
    .map((share, index) => ({ index, lost: share - shares[index] }))
    .sort((a, b) => b.lost - a.lost)
    .slice(0, left)
    .forEach(({ index }) => (shares[index] += 1));
  // Dividing by a whole number keeps 0.1 + 0.2 style dust out of the result.
  return shares.map((share) => Math.round(share * step * 100) / 100);
};
