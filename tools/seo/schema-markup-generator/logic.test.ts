import { describe, expect, it } from "vitest";

import { KINDS } from "./kinds";
import {
  asDuration,
  buildSchema,
  checkSchema,
  fieldProblem,
  prune,
  readHours,
  readPrice,
  withZone,
  writeScript,
} from "./logic";

/** Finds a kind by its value. */
const kind = (value: string) => KINDS.find((entry) => entry.value === value)!;

describe("every kind", () => {
  it.each(KINDS.map((entry) => [entry.label, entry] as const))(
    "%s has an example without problems",
    (_, entry) => {
      const problems = checkSchema(entry, entry.example).filter(
        ({ level }) => level === "missing",
      );
      expect(problems).toEqual([]);
      const schema = buildSchema(entry, entry.example);
      expect(schema?.["@context"]).toBe("https://schema.org");
      expect(JSON.stringify(schema)).not.toMatch(/""|null|undefined/);
      const keys = entry.fields.map(({ key }) => key);
      expect(new Set(keys).size).toBe(keys.length);
      expect(
        Object.keys(entry.example).filter((k) => !keys.includes(k)),
      ).toEqual([]);
    },
  );

  it("gives nothing for an empty form of names alone", () => {
    expect(buildSchema(kind("organization"), {})).toBeUndefined();
    expect(buildSchema(kind("breadcrumb"), {})).toBeUndefined();
  });
});

describe("readHours", () => {
  it("reads single days, lists, ranges and ranges over the weekend", () => {
    expect(readHours("Mon-Fri 9:30-18:00")).toEqual({
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:30",
      closes: "18:00",
    });
    expect(readHours("Sat, Sun 10:00 to 14:00")?.dayOfWeek).toEqual([
      "Saturday",
      "Sunday",
    ]);
    expect(readHours("Saturday – Monday: 10:00–14:00")?.dayOfWeek).toEqual([
      "Saturday",
      "Sunday",
      "Monday",
    ]);
    expect(readHours("Daily 00:00-23:59")?.dayOfWeek).toHaveLength(7);
  });

  it("refuses what it can't read", () => {
    for (const line of [
      "Mon",
      "Mon 9-5",
      "Xyz 09:00-17:00",
      "Mon 25:00-26:00",
      "Sunday closed",
    ])
      expect(readHours(line)).toBeUndefined();
  });
});

describe("small readers", () => {
  it("reads prices, durations and zones", () => {
    expect(readPrice("₹1,250.50")).toBe(1250.5);
    for (const [text, price] of [
      ["249,50", 249.5],
      ["49,90 €", 49.9],
      ["1.250,50", 1250.5],
      ["1,250", 1250],
      ["₹1,25,000.50", 125000.5],
      ["1.250.000", 1250000],
    ] as const)
      expect(readPrice(text), text).toBe(price);
    expect(readPrice("free")).toBeUndefined();
    expect(asDuration("90")).toBe("PT1H30M");
    expect(asDuration("60")).toBe("PT1H");
    expect(asDuration("0")).toBe("");
    expect(withZone("2027-01-05T09:00", "+01:00")).toBe(
      "2027-01-05T09:00:00+01:00",
    );
    expect(withZone("2027-01-05")).toBe("2027-01-05");
  });

  it("prunes blanks and empty objects but keeps zero", () => {
    expect(
      prune({
        a: "",
        b: 0,
        c: { "@type": "X", d: "" },
        e: [""],
        f: { "@type": "Y", g: "h" },
      }),
    ).toEqual({ b: 0, f: { "@type": "Y", g: "h" } });
  });
});

describe("output", () => {
  it("can't be closed early by a text", () => {
    const script = writeScript({ name: "</script><script>alert(1)</script>" });
    expect(script.match(/<\/script>/g)).toHaveLength(1);
    expect(
      JSON.parse(script.replace(/^<script[^>]*>|<\/script>$/g, "")).name,
    ).toBe("</script><script>alert(1)</script>");
  });

  it("keeps a free event at 0", () => {
    const event = kind("event");
    expect(
      buildSchema(event, { ...event.example, price: "0" })?.offers,
    ).toMatchObject({ price: 0, priceCurrency: "INR" });
  });

  it("writes a remote job without a workplace, and its text as paragraphs", () => {
    const job = kind("job");
    const schema = buildSchema(job, {
      ...job.example,
      place: "remote",
      about: "A & B\n\nC",
    });
    expect(schema).toMatchObject({
      jobLocationType: "TELECOMMUTE",
      applicantLocationRequirements: { "@type": "Country", name: "IN" },
      description: "<p>A &amp; B</p><p>C</p>",
    });
    expect(schema).not.toHaveProperty("jobLocation");
  });
});

describe("checkSchema", () => {
  it("lets the last breadcrumb stand without its address", () => {
    const kind = KINDS.find(({ value }) => value === "breadcrumb")!;
    /** Tells whether Google's demands are met. */
    const isFine = (steps: string) =>
      checkSchema(kind, { steps }).every(({ level }) => level !== "missing");
    expect(isFine("Tea | https://a.example/tea\nChai")).toBe(true);
    expect(isFine("Tea\nChai | https://a.example/chai")).toBe(false);
  });

  /** Changes some values of an example and lists the problems. */
  const problems = (value: string, change: Record<string, string>) =>
    checkSchema(kind(value), { ...kind(value).example, ...change })
      .filter(({ level }) => level === "missing")
      .map(({ text }) => text);

  it("names what Google requires", () => {
    expect(problems("local-business", { name: "", street: " " })).toEqual([
      "Google requires: business name, street address.",
    ]);
  });

  it("finds wrong values and dates in the wrong order", () => {
    expect(problems("product", { price: "cheap" })[0]).toMatch(
      /correct: price/,
    );
    expect(problems("event", { end: "2027-07-09T10:00" })).toHaveLength(1);
    expect(problems("product", { rating: "4.5" })).toHaveLength(1);
    expect(problems("local-business", { latitude: "118.5" })).toHaveLength(1);
    expect(
      problems("breadcrumb", { steps: "A | https://example.com" }),
    ).toHaveLength(1);
  });

  it("explains a wrong field", () => {
    const field = { key: "u", label: "U", input: "url" } as const;
    expect(fieldProblem(field, "example.com")).toMatch(/https/);
    expect(fieldProblem(field, "")).toBe("");
  });
});
