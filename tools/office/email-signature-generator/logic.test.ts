import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/files/_kit/xml";

import {
  checkSignature,
  exampleSignature,
  LAYOUTS,
  restoreSignature,
  signatureHtml,
  signatureText,
  webAddress,
} from "./logic";

const example = exampleSignature();

describe("webAddress", () => {
  it("completes addresses and refuses anything that could run", () => {
    expect(webAddress("www.example.com")).toBe("https://www.example.com/");
    expect(webAddress("http://example.com/a")).toBe("http://example.com/a");
    expect(webAddress("javascript:alert(1)")).toBeUndefined();
    expect(webAddress("data:text/html,x")).toBeUndefined();
    expect(webAddress("hello")).toBeUndefined();
    expect(webAddress(" ")).toBeUndefined();
  });
});

describe("signatureHtml", () => {
  it("closes every element in all layouts", () => {
    for (const { value } of LAYOUTS) {
      const html = signatureHtml({ ...example, layout: value, note: "a\nb" });
      expect(() =>
        parseXml(html.replace(/<(img|br)([^>]*)>/g, "<$1$2/>")),
      ).not.toThrow();
      expect(html).not.toMatch(/undefined|false|padding:6px 0 0 0;padding/);
    }
  });
  it("makes safe what was typed", () => {
    const html = signatureHtml({
      ...example,
      name: '<script>"x"</script>',
      links: [{ label: "Bad", address: "javascript:alert(1)" }],
      logo: 'https://example.com/a.png"onerror="x',
    });
    expect(html).not.toContain("<script");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain('"onerror');
  });
  it("makes numbers and addresses clickable", () => {
    const html = signatureHtml(example);
    expect(html).toContain('href="tel:+919876543210"');
    expect(html).toContain('href="mailto:asha@example.com"');
    expect(html).toContain('width="96"');
  });
  it("leaves out what is blank", () => {
    const blank = {
      ...example,
      phone: "",
      mobile: "",
      email: "",
      website: "",
      address: "",
      logo: "",
      links: [],
    };
    expect(signatureHtml(blank).match(/<tr>/g)).toHaveLength(3);
    expect(signatureText(blank)).toBe(
      "Asha Rao\nHead of Operations, Example Foods Pvt Ltd",
    );
  });
});

describe("checkSignature", () => {
  it("is content with the example and warns about bad logos", () => {
    expect(checkSignature(example).map(({ level }) => level)).toEqual(["good"]);
    /** Joins the checks for a logo. */
    const check = (logo: string) =>
      checkSignature({ ...example, logo })
        .map(({ text }) => text)
        .join(" ");
    expect(check("http://example.com/a.svg")).toMatch(/https.*SVG/);
    expect(check("https://drive.google.com/file/d/1/view")).toContain("page");
    expect(check("logo")).toContain("needs a web address");
  });
  it("counts the characters for Gmail", () => {
    expect(
      checkSignature({ ...example, note: "x".repeat(9000) }).at(-1)?.level,
    ).toBe("missing");
  });
});

describe("restoreSignature", () => {
  it("reads its own work", () => {
    expect(restoreSignature(JSON.parse(JSON.stringify(example)))).toEqual(
      example,
    );
    expect(restoreSignature([])).toBeUndefined();
  });
});
