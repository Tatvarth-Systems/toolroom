/** RBI Bank Rate changes, oldest first, each taken from RBI's own "Change in Bank Rate" circular. */
export const BANK_RATES: readonly { from: string; rate: number }[] = [
  { from: "2020-05-22", rate: 4.25 },
  { from: "2022-05-04", rate: 4.65 },
  { from: "2022-06-08", rate: 5.15 },
  { from: "2022-08-05", rate: 5.65 },
  { from: "2022-09-30", rate: 6.15 },
  { from: "2022-12-07", rate: 6.5 },
  { from: "2023-02-08", rate: 6.75 },
  { from: "2025-02-07", rate: 6.5 },
  { from: "2025-04-09", rate: 6.25 },
  { from: "2025-06-06", rate: 5.75 },
  { from: "2025-12-05", rate: 5.5 },
  { from: "2026-10-07", rate: 5.75 },
  { from: "2026-12-04", rate: 6.25 },
];

/** The day the list above was last compared with RBI's site. */
export const BANK_RATES_CHECKED_ON = "2026-12-17";

/** The Bank Rate at the last check. */
export const CURRENT_BANK_RATE = BANK_RATES[BANK_RATES.length - 1].rate;
