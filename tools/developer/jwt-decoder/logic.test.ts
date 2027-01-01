import { describe, expect, it } from "vitest";

import {
  describeClaims,
  findWarnings,
  formatDuration,
  tokenStatus,
} from "./logic";

describe("tokenStatus", () => {
  it("covers each state, including the exact expiry second", () => {
    expect(tokenStatus({ exp: 1000 }, 999)).toEqual({
      state: "valid",
      message: "Not expired, 1 second left",
    });
    // RFC 7519: "on or after" the expiry time the token must be rejected.
    expect(tokenStatus({ exp: 1000 }, 1000).state).toBe("expired");
    expect(tokenStatus({ exp: 1000 }, 1000 + 7500).message).toBe(
      "Expired 2 hours 5 minutes ago",
    );
    expect(tokenStatus({ nbf: 1000, exp: 2000 }, 940)).toEqual({
      state: "early",
      message: "Not valid yet, starts in 1 minute",
    });
    expect(tokenStatus({}, 5).state).toBe("no-expiry");
  });
});

it("formats durations with two units at most", () => {
  expect(formatDuration(0)).toBe("0 seconds");
  expect(formatDuration(90_061)).toBe("1 day 1 hour");
});

it("describes claims without tripping on built-in names", () => {
  expect(
    describeClaims({ sub: "42", exp: 10, roles: ["a"], constructor: 1 }),
  ).toEqual([
    {
      name: "sub",
      value: "42",
      meaning: "Subject: the user or account it is about",
      time: undefined,
    },
    {
      name: "exp",
      value: "10",
      meaning: "Expires: it must be rejected after this",
      time: 10,
    },
    {
      name: "roles",
      value: '["a"]',
      meaning: "Roles given to the user",
      time: undefined,
    },
    { name: "constructor", value: "1", meaning: "", time: undefined },
  ]);
});

it("keeps every digit of long numbers", () => {
  const text = '{"id":12345678901234567890}';
  expect(describeClaims(JSON.parse(text), text)[0].value).toBe(
    "12345678901234567890",
  );
});

it("warns about unsigned tokens, missing expiry and wrong time units", () => {
  expect(findWarnings({ alg: "HS256" }, { exp: 1_800_000_000 })).toEqual([]);
  expect(findWarnings({ alg: "None" }, {})).toHaveLength(2);
  expect(
    findWarnings({ alg: "HS256" }, { exp: 1_800_000_000_000, iat: "5" }).join(),
  ).toMatch(/exp looks like milliseconds.*iat is text/);
});
