import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/files/_kit/xml";

import { roughMeasure } from "../_kit/draw";
import {
  certificateNames,
  DESIGNS,
  drawCertificate,
  exampleCertificate,
  fillCertificate,
  KINDS,
  MOST_PEOPLE,
  numberOf,
  peopleOf,
  restoreCertificate,
  type Certificate,
} from "./logic";

const example = exampleCertificate(20_815);
/** Draws the first certificate of the example with some changes. */
const draw = (patch: Partial<Certificate>) => {
  const certificate = { ...example, ...patch };
  return drawCertificate(
    certificate,
    fillCertificate(certificate, peopleOf(certificate), 0),
    roughMeasure,
  );
};

describe("fillCertificate", () => {
  it("fills every wording from the example list", () => {
    const people = peopleOf(example);
    expect(people.rows).toHaveLength(3);
    for (const { title, lead, body } of KINDS) {
      const filled = fillCertificate(
        { ...example, title, lead, body },
        people,
        2,
      );
      expect(filled.name).toBe("Esha Patil");
      expect(filled.body).toContain("Store Management");
      expect(filled.body).not.toContain("{{");
    }
  });
  it("numbers with the digits the last one needs", () => {
    expect(numberOf(example, 0, 3)).toBe("ETI-2027-001");
    expect(numberOf({ ...example, first: 999 }, 0, 3)).toBe("ETI-2027-0999");
    expect(numberOf({ ...example, isNumbered: false }, 0, 3)).toBe("");
  });
  it("stops at the limit", () => {
    const people = Array.from({ length: 600 }, (_, one) => `Person ${one}`);
    expect(
      peopleOf({ ...example, people: people.join("\n") }).rows,
    ).toHaveLength(MOST_PEOPLE);
  });
});

describe("certificateNames", () => {
  it("tells people with the same name apart", () => {
    const one = { title: "", lead: "", body: "", name: "A/B", number: "" };
    const names = certificateNames([one, one], "pdf");
    expect(new Set(names).size).toBe(2);
    expect(names.join()).not.toContain("/");
  });
});

describe("drawCertificate", () => {
  it("draws every design in both directions as proper XML", () => {
    for (const { value } of DESIGNS)
      for (const isUpright of [false, true]) {
        const { svg, width, height } = draw({ design: value, isUpright });
        expect(() => parseXml(svg)).not.toThrow();
        expect(width > height).toBe(!isUpright);
        expect(svg).toContain("Bilal Khan");
        expect(svg).not.toMatch(/NaN|undefined|false/);
      }
  });
  it("keeps long texts above the signatures", () => {
    const { svg, height } = draw({
      body: "A long sentence about the course and everything in it. ".repeat(
        12,
      ),
      title: "Certificate of the Very Successful Completion of a Long Course",
      name: "A Person with a Really Long Name that Goes On and On Forever and Ever",
    });
    const start = Number(/<g transform="translate\(0 ([\d.]+)/.exec(svg)?.[1]);
    const group = svg.slice(svg.indexOf("<g "), svg.indexOf("</g>"));
    const lowest = Math.max(
      ...[...group.matchAll(/ y="([\d.]+)"/g)].map(([, y]) => Number(y)),
    );
    expect(start + lowest).toBeLessThan(height - 190);
  });
  it("leaves no single word on the last line", () => {
    const { svg } = draw({
      body: "has successfully completed the course Food Safety Basics and Hygiene in 2027",
    });
    const lines = [...svg.matchAll(/>([^<>]+)<\/text>/g)].map(([, one]) => one);
    const last = lines.find((line) => line.endsWith("2027")) ?? "";
    expect(last.split(" ").length).toBeGreaterThan(2);
  });
  it("escapes names", () => {
    expect(draw({ name: "A <b> & C" }).svg).toContain("A &lt;b&gt; &amp; C");
  });
});

describe("restoreCertificate", () => {
  it("reads its own work and drops odd pictures", () => {
    expect(restoreCertificate(JSON.parse(JSON.stringify(example)))).toEqual(
      example,
    );
    expect(
      restoreCertificate({ ...example, logo: 'x"/><script/>' })?.logo,
    ).toBe("");
    expect(restoreCertificate("x")).toBeUndefined();
  });
});
