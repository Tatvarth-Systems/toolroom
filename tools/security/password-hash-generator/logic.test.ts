import { expect, it } from "vitest";

import { CHOICES, DEFAULT_CHOICE, describeTime, settingsFor } from "./logic";

it("has a default that exists for every method", () => {
  for (const method of ["bcrypt", "argon2id", "scrypt"] as const) {
    expect(CHOICES[method].map(({ value }) => value)).toContain(
      DEFAULT_CHOICE[method],
    );
    expect(settingsFor(method, "nonsense")).toEqual(
      settingsFor(method, DEFAULT_CHOICE[method]),
    );
  }
  expect(settingsFor("bcrypt", "10")).toEqual({ method: "bcrypt", cost: 10 });
});

it("words the time taken", () => {
  expect(describeTime(0.2)).toBe("1 milliseconds");
  expect(describeTime(414.4)).toBe("414 milliseconds");
  expect(describeTime(1440)).toBe("1.4 seconds");
});
