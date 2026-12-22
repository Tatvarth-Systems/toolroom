import { describe, expect, it } from "vitest";

import { countSms, plainStandIn, smsParts, toGsm } from "./logic";

describe("countSms", () => {
  it("returns zero segments for empty text", () => {
    expect(countSms("")).toMatchObject({
      encoding: "gsm",
      units: 0,
      segments: 0,
      remaining: 160,
    });
  });

  it("fits 160 plain characters in one message", () => {
    expect(countSms("a".repeat(160))).toMatchObject({
      segments: 1,
      remaining: 0,
    });
  });

  it("splits longer GSM text into parts of 153", () => {
    expect(countSms("a".repeat(161))).toMatchObject({
      segments: 2,
      perSegment: 153,
      remaining: 153 * 2 - 161,
    });
    expect(countSms("a".repeat(306)).segments).toBe(2);
    expect(countSms("a".repeat(307)).segments).toBe(3);
  });

  it("counts extension characters as two places", () => {
    const count = countSms("Price €10 {approx}");
    expect(count.encoding).toBe("gsm");
    expect(count.units).toBe(18 + 3);
    expect(count.extended).toBe(3);
  });

  it("never splits an extension character across two parts", () => {
    // 152 plain characters then €: € needs 2 places but only 1 is left in part one.
    const count = countSms(`${"a".repeat(152)}€${"b".repeat(10)}`);
    expect(count.units).toBe(164);
    expect(count.segments).toBe(2);
    expect(count.remaining).toBe(153 - 12);
  });

  it("switches to Unicode for one curly quote, with smaller parts", () => {
    const count = countSms(`It’s ${"a".repeat(70)}`);
    expect(count.encoding).toBe("unicode");
    expect(count.nonGsm).toEqual([
      { character: "’", count: 1, replacement: "'" },
    ]);
    expect(count.units).toBe(75);
    expect(count.segments).toBe(2);
    expect(count.perSegment).toBe(67);
  });

  it("counts emoji as two Unicode places", () => {
    expect(countSms("Hi 😀")).toMatchObject({
      encoding: "unicode",
      units: 5,
      segments: 1,
      remaining: 65,
    });
  });

  it("sends Hindi as Unicode", () => {
    expect(countSms("नमस्ते").encoding).toBe("unicode");
  });
});

describe("plainStandIn", () => {
  it("offers replacements for typographic characters and accents", () => {
    expect(plainStandIn("“")).toBe('"');
    expect(plainStandIn("₹")).toBe("Rs.");
    expect(plainStandIn("á")).toBe("a");
    expect(plainStandIn("😀")).toBeUndefined();
  });
});

describe("toGsm", () => {
  it("replaces what it can and keeps everything else", () => {
    expect(toGsm("“Café” costs ₹50 – ok 😀")).toBe(
      '"Café" costs Rs.50 - ok 😀',
    );
  });
});

describe("smsParts", () => {
  it("marks characters that force Unicode or take two places", () => {
    expect(smsParts("a’b€c", "unicode")).toEqual([
      { text: "a" },
      { text: "’", tone: "danger", title: "Switches the message to Unicode" },
      { text: "b€c" },
    ]);
    expect(smsParts("a€c", "gsm")).toEqual([
      { text: "a" },
      { text: "€", tone: "warning", title: "Takes two places" },
      { text: "c" },
    ]);
  });
});
