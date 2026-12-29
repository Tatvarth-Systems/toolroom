import { roundTo } from "@/lib/money";

/** One state's sales tax, in percent: the statewide rate and the average that cities and counties add. */
export type StateRate = {
  code: string;
  name: string;
  state: number;
  local: number;
};

/**
 * Statewide rates on July 1, 2026 and average local rates weighted by population, from the Tax
 * Foundation's midyear 2026 report, checked December 29, 2026. State rates it rounds to two decimals
 * (Minnesota, Missouri, New Jersey, New Mexico) are written in full. The state rates of California,
 * Utah and Virginia include the local tax charged everywhere there. New Jersey's average is a hair
 * below zero because of one county and some zones with a lower rate, so it is 0 here.
 */
export const STATES: readonly StateRate[] = [
  { code: "AL", name: "Alabama", state: 4, local: 5.46 },
  { code: "AK", name: "Alaska", state: 0, local: 1.82 },
  { code: "AZ", name: "Arizona", state: 5.6, local: 2.94 },
  { code: "AR", name: "Arkansas", state: 6.5, local: 2.98 },
  { code: "CA", name: "California", state: 7.25, local: 1.78 },
  { code: "CO", name: "Colorado", state: 2.9, local: 4.99 },
  { code: "CT", name: "Connecticut", state: 6.35, local: 0 },
  { code: "DE", name: "Delaware", state: 0, local: 0 },
  { code: "DC", name: "District of Columbia", state: 6, local: 0 },
  { code: "FL", name: "Florida", state: 6, local: 0.98 },
  { code: "GA", name: "Georgia", state: 4, local: 3.56 },
  { code: "HI", name: "Hawaii", state: 4, local: 0.5 },
  { code: "ID", name: "Idaho", state: 6, local: 0.03 },
  { code: "IL", name: "Illinois", state: 6.25, local: 2.73 },
  { code: "IN", name: "Indiana", state: 7, local: 0 },
  { code: "IA", name: "Iowa", state: 6, local: 0.94 },
  { code: "KS", name: "Kansas", state: 6.5, local: 2.21 },
  { code: "KY", name: "Kentucky", state: 6, local: 0 },
  { code: "LA", name: "Louisiana", state: 5, local: 5.13 },
  { code: "ME", name: "Maine", state: 5.5, local: 0 },
  { code: "MD", name: "Maryland", state: 6, local: 0 },
  { code: "MA", name: "Massachusetts", state: 6.25, local: 0 },
  { code: "MI", name: "Michigan", state: 6, local: 0 },
  { code: "MN", name: "Minnesota", state: 6.875, local: 1.26 },
  { code: "MS", name: "Mississippi", state: 7, local: 0.06 },
  { code: "MO", name: "Missouri", state: 4.225, local: 4.22 },
  { code: "MT", name: "Montana", state: 0, local: 0 },
  { code: "NE", name: "Nebraska", state: 5.5, local: 1.48 },
  { code: "NV", name: "Nevada", state: 6.85, local: 1.39 },
  { code: "NH", name: "New Hampshire", state: 0, local: 0 },
  { code: "NJ", name: "New Jersey", state: 6.625, local: 0 },
  { code: "NM", name: "New Mexico", state: 4.875, local: 2.8 },
  { code: "NY", name: "New York", state: 4, local: 4.54 },
  { code: "NC", name: "North Carolina", state: 4.75, local: 2.35 },
  { code: "ND", name: "North Dakota", state: 5, local: 2.09 },
  { code: "OH", name: "Ohio", state: 5.75, local: 1.54 },
  { code: "OK", name: "Oklahoma", state: 4.5, local: 4.56 },
  { code: "OR", name: "Oregon", state: 0, local: 0 },
  { code: "PA", name: "Pennsylvania", state: 6, local: 0.34 },
  { code: "RI", name: "Rhode Island", state: 7, local: 0 },
  { code: "SC", name: "South Carolina", state: 6, local: 1.49 },
  { code: "SD", name: "South Dakota", state: 4.2, local: 1.91 },
  { code: "TN", name: "Tennessee", state: 7, local: 2.61 },
  { code: "TX", name: "Texas", state: 6.25, local: 1.95 },
  { code: "UT", name: "Utah", state: 6.1, local: 1.32 },
  { code: "VT", name: "Vermont", state: 6, local: 0.43 },
  { code: "VA", name: "Virginia", state: 5.3, local: 0.47 },
  { code: "WA", name: "Washington", state: 6.5, local: 3.07 },
  { code: "WV", name: "West Virginia", state: 6, local: 0.6 },
  { code: "WI", name: "Wisconsin", state: 5, local: 0.72 },
  { code: "WY", name: "Wyoming", state: 4, local: 1.39 },
];

/** Adds the state and local rate without rounding dust. */
export const totalRate = (state: number, local: number): number =>
  roundTo(state + local, 4);

/** Finds a state by its two-letter code. */
export const stateByCode = (code: string): StateRate =>
  STATES.find((entry) => entry.code === code) ?? STATES[0];
