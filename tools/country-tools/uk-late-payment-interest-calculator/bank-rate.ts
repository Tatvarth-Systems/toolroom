/**
 * Bank of England Bank Rate, with the day each rate began.
 * Source: the Bank's own Bank Rate history (bankofengland.co.uk/boeapps/database/Bank-Rate.asp).
 * When adding a change, move BANK_RATE_CHECKED_ON as well. Only the rates on 30 June and 31 December
 * matter, so this needs a look just after each of those days.
 */
export const BANK_RATE_CHANGES = [
  { from: "2009-03-05", rate: 0.5 },
  { from: "2016-08-04", rate: 0.25 },
  { from: "2017-11-02", rate: 0.5 },
  { from: "2018-08-02", rate: 0.75 },
  { from: "2020-03-11", rate: 0.25 },
  { from: "2020-03-19", rate: 0.1 },
  { from: "2021-12-16", rate: 0.25 },
  { from: "2022-02-03", rate: 0.5 },
  { from: "2022-03-17", rate: 0.75 },
  { from: "2022-05-05", rate: 1 },
  { from: "2022-06-16", rate: 1.25 },
  { from: "2022-08-04", rate: 1.75 },
  { from: "2022-09-22", rate: 2.25 },
  { from: "2022-11-03", rate: 3 },
  { from: "2022-12-15", rate: 3.5 },
  { from: "2023-02-02", rate: 4 },
  { from: "2023-03-23", rate: 4.25 },
  { from: "2023-05-11", rate: 4.5 },
  { from: "2023-06-22", rate: 5 },
  { from: "2023-08-03", rate: 5.25 },
  { from: "2024-08-01", rate: 5 },
  { from: "2024-11-07", rate: 4.75 },
  { from: "2025-02-06", rate: 4.5 },
  { from: "2025-05-08", rate: 4.25 },
  { from: "2025-08-07", rate: 4 },
  { from: "2025-12-18", rate: 3.75 },
  { from: "2026-11-05", rate: 4 },
] as const;

/** Last day the list above is known to be complete for. On 17 December 2026 the rate was held at 4%, and the next decision is on 4 February 2027. */
export const BANK_RATE_CHECKED_ON = "2026-12-31";
