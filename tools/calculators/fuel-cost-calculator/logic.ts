export const KM_PER_MILE = 1.609344;
/** Litres in a UK gallon; pumps there sell by the litre while cars are rated in mpg. */
const LITRES_PER_UK_GALLON = 4.54609;

/** Ways to state how far a vehicle goes, with the distance and fuel units that go with each. */
export const ECONOMIES = [
  { value: "km/l", label: "km per litre", distance: "km", fuel: "litre" },
  {
    value: "l/100km",
    label: "litres per 100 km",
    distance: "km",
    fuel: "litre",
  },
  { value: "km/kg", label: "km per kg (CNG)", distance: "km", fuel: "kg" },
  {
    value: "km/kwh",
    label: "km per kWh (electric)",
    distance: "km",
    fuel: "kWh",
  },
  {
    value: "mpg-us",
    label: "miles per US gallon",
    distance: "miles",
    fuel: "US gallon",
  },
  {
    value: "mpg-uk",
    label: "miles per UK gallon",
    distance: "miles",
    fuel: "litre",
  },
] as const;

export type Economy = (typeof ECONOMIES)[number]["value"];

/** Finds the fuel a distance takes, in the unit the fuel is sold in. */
export const fuelNeeded = (
  distance: number,
  economy: number,
  kind: Economy,
): number => {
  if (kind === "l/100km") return (distance * economy) / 100;
  const fuel = distance / economy;
  return kind === "mpg-uk" ? fuel * LITRES_PER_UK_GALLON : fuel;
};

export type TripInput = {
  /** One way, for one trip. */
  distance: number;
  economy: number;
  kind: Economy;
  fuelPrice: number;
  roundTrip: boolean;
  trips: number;
  /** Tolls and parking for each trip. */
  extras: number;
  people: number;
};

export type TripAnswer = {
  distance: number;
  fuel: number;
  fuelCost: number;
  extras: number;
  total: number;
  perDistance: number;
  perPerson: number;
};

/** Works out the full cost of one or more trips and each person's part of it. */
export const tripCost = ({
  distance,
  economy,
  kind,
  fuelPrice,
  roundTrip,
  trips,
  extras,
  people,
}: TripInput): TripAnswer => {
  const travelled = distance * (roundTrip ? 2 : 1) * trips;
  const fuel = fuelNeeded(travelled, economy, kind);
  const fuelCost = fuel * fuelPrice;
  const total = fuelCost + extras * trips;
  return {
    distance: travelled,
    fuel,
    fuelCost,
    extras: extras * trips,
    total,
    perDistance: total / travelled,
    perPerson: total / people,
  };
};
