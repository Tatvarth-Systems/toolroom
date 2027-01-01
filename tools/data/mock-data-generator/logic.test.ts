import { describe, expect, it } from "vitest";

import { checkGstin } from "@/lib/gstin";
import { isPan } from "@/lib/pan";
import { isUpiId } from "@/lib/upi";

import { PLACES } from "./data";
import {
  generateRows,
  presetFields,
  seededRandom,
  toJsonRecords,
  toTextRows,
  type Field,
  type FieldType,
  type Locale,
} from "./logic";

/** Builds fields from a list of types, named after them. */
const fields = (types: FieldType[], extra: Partial<Field> = {}): Field[] =>
  types.map((type, id) => ({ id, name: type, type, blank: 0, ...extra }));

describe("seededRandom", () => {
  it("repeats for a seed and differs between seeds", () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    const c = seededRandom(43);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    expect(c()).not.toBe(first[0]);
    expect(first.every((value) => value >= 0 && value < 1)).toBe(true);
  });
});

describe("generateRows", () => {
  it("gives the same rows for the same seed, with a header row", () => {
    const options = { rows: 5, locale: "in" as Locale, seed: 7 };
    const one = generateRows(
      fields(["full-name", "email", "integer"]),
      options,
    );
    expect(one).toEqual(
      generateRows(fields(["full-name", "email", "integer"]), options),
    );
    expect(one[0]).toEqual(["full-name", "email", "integer"]);
    expect(one).toHaveLength(6);
  });

  it("keeps a row's name, email, city, region and postcode consistent", () => {
    for (const locale of ["in", "us", "uk"] as Locale[]) {
      const rows = generateRows(
        fields([
          "first-name",
          "last-name",
          "email",
          "city",
          "region",
          "postcode",
        ]),
        { rows: 50, locale, seed: 1 },
      );
      for (const [first, last, email, city, region, postcode] of rows.slice(
        1,
      ) as string[][]) {
        expect(
          email.startsWith(
            `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, "")}`,
          ),
        ).toBe(true);
        expect(email).toMatch(/@example\.(com|org|net)$/);
        const places = PLACES[locale].filter(
          (place) => place.city === city && place.region === region,
        );
        expect(places.length).toBeGreaterThan(0);
        expect(
          places.some((place) => postcode.startsWith(place.postcode)),
        ).toBe(true);
      }
    }
  });

  it("uses fictional phone ranges outside India", () => {
    const us = generateRows(fields(["phone"]), {
      rows: 20,
      locale: "us",
      seed: 3,
    }).slice(1);
    const uk = generateRows(fields(["phone"]), {
      rows: 20,
      locale: "uk",
      seed: 3,
    }).slice(1);
    const india = generateRows(fields(["phone"]), {
      rows: 20,
      locale: "in",
      seed: 3,
    }).slice(1);
    expect(
      us.every(([phone]) => /^\(\d{3}\) 555-01\d{2}$/.test(String(phone))),
    ).toBe(true);
    expect(uk.every(([phone]) => /^07700 900\d{3}$/.test(String(phone)))).toBe(
      true,
    );
    expect(
      india.every(([phone]) => /^\+91 [6-9]\d{4} \d{5}$/.test(String(phone))),
    ).toBe(true);
  });

  it("makes PANs, valid GSTINs from the row's state and UPI IDs", () => {
    const rows = generateRows(
      fields(["company", "city", "pan", "gstin", "upi"]),
      { rows: 100, locale: "in", seed: 9 },
    ).slice(1);
    for (const [company, city, pan, gstin, upi] of rows as string[][]) {
      expect(isPan(pan)).toBe(true);
      expect(pan[3]).toBe(
        company.endsWith("Pvt Ltd") ? "C" : company.endsWith("LLP") ? "F" : "P",
      );
      expect(checkGstin(gstin).valid).toBe(true);
      expect(gstin.slice(2, 12)).toBe(pan);
      expect(gstin.slice(0, 2)).toBe(
        PLACES.in.find((place) => place.city === city)?.gst,
      );
      expect(isUpiId(upi)).toBe(true);
      expect(upi.endsWith("@testbank")).toBe(true);
    }
    const people = generateRows(fields(["full-name", "pan"]), {
      rows: 20,
      locale: "in",
      seed: 9,
    }).slice(1);
    expect(
      people.every(
        ([name, pan]) =>
          String(pan)[3] === "P" &&
          String(pan)[4] === String(name).split(" ")[1][0],
      ),
    ).toBe(true);
  });

  it("respects ranges, sequences, patterns, lists and blanks", () => {
    const rows = generateRows(
      [
        { id: 1, name: "n", type: "integer", blank: 0, min: 5, max: 7 },
        {
          id: 2,
          name: "d",
          type: "decimal",
          blank: 0,
          min: 1,
          max: 2,
          decimals: 1,
        },
        {
          id: 3,
          name: "on",
          type: "date",
          blank: 0,
          from: "2026-03-01",
          to: "2026-03-03",
        },
        {
          id: 4,
          name: "seq",
          type: "sequence",
          blank: 0,
          text: "ORD-",
          min: 1001,
        },
        { id: 5, name: "sku", type: "pattern", blank: 0, text: "A\\#-###-??" },
        { id: 6, name: "status", type: "pick", blank: 0, values: "Paid, Due" },
        { id: 7, name: "maybe", type: "words", blank: 100 },
        { id: 8, name: "id", type: "uuid", blank: 0 },
        { id: 9, name: "ip", type: "ipv4", blank: 0 },
      ],
      { rows: 30, locale: "us", seed: 5 },
    ).slice(1);
    rows.forEach(([n, d, on, seq, sku, status, maybe, id, ip], index) => {
      expect([5, 6, 7]).toContain(n);
      expect(Number(d)).toBeGreaterThanOrEqual(1);
      expect(Number(d)).toBeLessThanOrEqual(2);
      expect(["2026-03-01", "2026-03-02", "2026-03-03"]).toContain(on);
      expect(seq).toBe(`ORD-${1001 + index}`);
      expect(sku).toMatch(/^A#-\d{3}-[A-Z]{2}$/);
      expect(["Paid", "Due"]).toContain(status);
      expect(maybe).toBeNull();
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
      expect(ip).toMatch(/^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d+$/);
    });
  });

  it("caps the row count", () => {
    expect(
      generateRows(fields(["integer"]), {
        rows: 10_000_000,
        locale: "in",
        seed: 1,
      }),
    ).toHaveLength(50_001);
  });
});

describe("output helpers and presets", () => {
  it("writes text rows and typed JSON records", () => {
    const rows = [
      ["name", "qty", "ok", "__proto__"],
      ["Asha", 2, true, null],
    ];
    expect(toTextRows(rows)).toEqual([
      ["name", "qty", "ok", "__proto__"],
      ["Asha", "2", "true", ""],
    ]);
    const [record] = toJsonRecords(rows);
    expect(JSON.stringify(record)).toBe(
      '{"name":"Asha","qty":2,"ok":true,"__proto__":null}',
    );
  });

  it("has presets that generate for every locale", () => {
    for (const preset of [
      "customers",
      "orders",
      "employees",
      "gst-invoices",
    ] as const) {
      for (const locale of ["in", "us", "uk"] as Locale[]) {
        const list = presetFields(preset, locale).map((field, id) => ({
          ...field,
          id,
        }));
        const rows = generateRows(list, { rows: 3, locale, seed: 2 });
        expect(rows[1].every((cell) => cell !== null && cell !== "")).toBe(
          true,
        );
      }
    }
  });
});
