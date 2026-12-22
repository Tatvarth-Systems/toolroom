import { describe, expect, it } from "vitest";

import { qrGrid } from "@/lib/qr";

import {
  collectShares,
  combineShares,
  MOST_BYTES,
  MOST_SHARES,
  splitSecret,
} from "./logic";

/** Splits a secret that must be valid. */
const split = (secret: string, count: number, needed: number): string[] => {
  const result = splitSecret(secret, count, needed);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

/** Combines the shares found in a text. */
const combine = (text: string) => combineShares(collectShares(text));

/** Lists every choice of a number of items. */
const choices = <T>(items: readonly T[], size: number): T[][] =>
  size === 0
    ? [[]]
    : items.flatMap((item, index) =>
        choices(items.slice(index + 1), size - 1).map((rest) => [
          item,
          ...rest,
        ]),
      );

describe("splitSecret and combineShares", () => {
  it("brings the secret back from every large enough choice of shares", () => {
    const secret = "कुंजी: correct horse 🔑";
    for (let count = 2; count <= 6; count++)
      for (let needed = 2; needed <= count; needed++) {
        const shares = split(secret, count, needed);
        for (const chosen of choices(shares, needed))
          expect(combine(chosen.reverse().join("\n"))).toEqual({
            ok: true,
            value: secret,
          });
        expect(combine(shares.slice(1, needed).join("\n")).ok).toBe(false);
      }
  });

  it("works at the limits", () => {
    const secret = "x".repeat(MOST_BYTES);
    const shares = split(secret, MOST_SHARES, MOST_SHARES);
    expect(combine(shares.join(" "))).toEqual({ ok: true, value: secret });
    expect(() => qrGrid(shares[0])).not.toThrow();
    expect(splitSecret(`${secret}x`, 3, 2).ok).toBe(false);
    expect(splitSecret("", 3, 2).ok).toBe(false);
    expect(splitSecret("x", 2, 3).ok).toBe(false);
  });

  it("makes shares whose bytes look random when one is missing", () => {
    // With 2 of 2, share 1 alone must not favour any value, whatever the secret is.
    const counts = new Array<number>(256).fill(0);
    for (let i = 0; i < 3000; i++)
      for (const byte of collectShares(split("aaaaaaaaaaaaaa", 2, 2)[0])
        .shares[0].data)
        counts[byte]++;
    const expected = (3000 * 20) / 256;
    const chi = counts.reduce(
      (sum, n) => sum + (n - expected) ** 2 / expected,
      0,
    );
    // 255 degrees of freedom: the value stays below 400 unless something is badly wrong.
    expect(chi).toBeLessThan(400);
  });
});

describe("collectShares", () => {
  const shares = split("gate 4417", 3, 2);

  it("forgives layout, small letters and digits typed for letters", () => {
    const typed = shares[0]
      .toLowerCase()
      .replaceAll("-", " ")
      .replace(/(?<=trs1.*)o/g, "0");
    expect(combine(`Share one: ${typed}\n\n${shares[1]}.`)).toEqual({
      ok: true,
      value: "gate 4417",
    });
  });

  it("counts a repeated share once", () => {
    const found = collectShares(`${shares[0]}\n${shares[0]}`);
    expect(found.shares).toHaveLength(1);
    expect(found.needed).toBe(2);
  });

  it("points at a share with a typing mistake", () => {
    const broken = shares[1].slice(0, 12) + shares[1].slice(13);
    expect(collectShares(`${shares[0]}\n${broken}`).damaged).toEqual([2]);
  });

  it("refuses shares of different secrets and text without shares", () => {
    // The set number is random, so in rare cases two secrets share it.
    let other = split("another", 3, 2);
    while (other[0].slice(0, 9) === shares[0].slice(0, 9))
      other = split("another", 3, 2);
    expect(collectShares(`${shares[0]}\n${other[1]}`).problem).toContain(
      "different secrets",
    );
    expect(collectShares("hello").problem).toContain("No share");
    expect(collectShares("").problem).toBeUndefined();
  });
});
