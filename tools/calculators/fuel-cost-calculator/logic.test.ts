import { describe, expect, it } from "vitest";

import { fuelNeeded, tripCost, type TripInput } from "./logic";

const TRIP: TripInput = {
  distance: 150,
  economy: 18,
  kind: "km/l",
  fuelPrice: 100,
  roundTrip: true,
  trips: 1,
  extras: 300,
  people: 3,
};
const COMMUTE: TripInput = {
  ...TRIP,
  distance: 20,
  trips: 22,
  extras: 0,
  people: 1,
};

describe("tripCost", () => {
  it("matches the trip in the article", () => {
    const answer = tripCost(TRIP);
    expect(answer.distance).toBe(300);
    expect(answer.fuel).toBeCloseTo(16.67, 2);
    expect(answer.total).toBeCloseTo(1966.67, 2);
    expect(answer.perPerson).toBeCloseTo(655.56, 2);
  });

  it.each([
    [12, 7333],
    [15, 5867],
    [18, 4889],
    [22, 4000],
  ])("commutes at %d km per litre", (economy, cost) =>
    expect(Math.round(tripCost({ ...COMMUTE, economy }).total)).toBe(cost),
  );

  it("handles CNG and electric cars", () => {
    expect(
      tripCost({ ...COMMUTE, economy: 22, kind: "km/kg", fuelPrice: 80 }).total,
    ).toBeCloseTo(3200, 8);
    expect(
      Math.round(
        tripCost({ ...COMMUTE, economy: 7, kind: "km/kwh", fuelPrice: 8 })
          .total,
      ),
    ).toBe(1006);
  });

  it("charges tolls for every trip", () => {
    expect(tripCost({ ...TRIP, trips: 3 }).extras).toBe(900);
  });
});

describe("fuelNeeded", () => {
  it("understands each kind of mileage", () => {
    expect(fuelNeeded(100, 5.5, "l/100km")).toBeCloseTo(5.5, 10);
    expect(fuelNeeded(100, 30, "mpg-us")).toBeCloseTo(3.333, 3);
    expect(fuelNeeded(100, 40, "mpg-uk")).toBeCloseTo(11.365, 3);
  });
});
