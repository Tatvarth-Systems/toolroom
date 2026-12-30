import { HOUSE_RENT, type City } from "./rates";

/** House rent allowance in percent of basic pay. */
export const rentPercent = (city: City, ida: number): number =>
  city === "none" ? 0 : HOUSE_RENT.find(({ above }) => ida > above)![city];

export type Pay = {
  basic: number;
  ida: number;
  city: City;
  perks: number;
  fund: number;
  other: number;
};

/** Works out one month's pay before income tax, each part to the rupee. */
export const monthOf = ({ basic, ida, city, perks, fund, other }: Pay) => {
  const allowance = Math.round((basic * ida) / 100);
  const rentRate = rentPercent(city, ida);
  const rent = Math.round((basic * rentRate) / 100);
  const extras = Math.round((basic * perks) / 100);
  const gross = basic + allowance + rent + extras;
  const provident = Math.round(((basic + allowance) * fund) / 100);
  return {
    allowance,
    rentRate,
    rent,
    extras,
    gross,
    provident,
    net: gross - provident - other,
  };
};

/** Works out what is owed when a new rate of IDA is paid late. */
export const arrearsOf = ({
  basic,
  before,
  after,
  months,
  fund,
  rent = 0,
}: {
  basic: number;
  before: number;
  after: number;
  months: number;
  fund: number;
  /** Rise in house rent, in points of basic pay. */
  rent?: number;
}) => {
  const monthly =
    Math.round((basic * after) / 100) - Math.round((basic * before) / 100);
  const house = Math.round((basic * rent) / 100);
  const provident = Math.round((monthly * months * fund) / 100);
  const gross = (monthly + house) * months;
  return { monthly, house, gross, provident, net: gross - provident };
};
