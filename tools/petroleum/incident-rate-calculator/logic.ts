/** Days charged for a death or a total disablement by IS 3786:1983, appendix A. The 2022 edition is only sold by BIS. Read on 2026-12-30. */
export const DEATH_DAYS = 6000;

export const BASES = [
  { value: "1000000", label: "1,000,000 hours (India, IOGP)" },
  { value: "200000", label: "200,000 hours (US OSHA)" },
] as const;

export type Period = {
  hours: number;
  deaths: number;
  /** Injuries with at least one day away from work, without deaths. */
  lost: number;
  restricted: number;
  medical: number;
  /** Days away from work in the period. */
  days: number;
  /** Days charged for permanent disabilities. */
  charged: number;
};

/** Works out the usual rates of a period for a number of hours. */
export const ratesOf = (
  { hours, deaths, lost, restricted, medical, days, charged }: Period,
  base: number,
) => {
  /** Scales a count to the base. */
  const rate = (count: number): number => (count * base) / hours;
  const lostTime = deaths + lost;
  const recordable = lostTime + restricted + medical;
  const lostDays = days + charged + deaths * DEATH_DAYS;
  return {
    lostTime,
    recordable,
    lostDays,
    lostRate: rate(lostTime),
    recordableRate: rate(recordable),
    severity: rate(lostDays),
    /** Days away, restricted or transferred: OSHA leaves deaths out. */
    dart: rate(lost + restricted),
    fatal: (deaths * 1e8) / hours,
  };
};

/** Returns the chance of seeing at most a count when so many are expected. */
const atMost = (count: number, expected: number): number => {
  let term = Math.exp(-expected);
  let sum = term;
  for (let index = 1; index <= count; index += 1) {
    term *= expected / index;
    sum += term;
  }
  return sum;
};

/** Finds the expected count at which a chance is reached, by halving. */
const solve = (count: number, chance: number): number => {
  let [low, high] = [0, count + 10 * Math.sqrt(count + 1) + 10];
  for (let step = 0; step < 80; step += 1) {
    const middle = (low + high) / 2;
    if (atMost(count, middle) > chance) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
};

/** Gives the range in which the long-run count lies with 95% certainty (exact Poisson limits). */
export const likelyRange = (count: number): [number, number] => [
  count === 0 ? 0 : solve(count - 1, 0.975),
  solve(count, 0.025),
];
