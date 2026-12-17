import { describe, expect, it } from "vitest";

import { inlineLinks, parseInline, stripInline } from "./inline-markup";

describe("parseInline", () => {
  it("splits text, code and links in order", () => {
    expect(parseInline("Use `a+b` or [GST](/tools/gst-calculator).")).toEqual([
      { type: "text", text: "Use " },
      { type: "code", text: "a+b" },
      { type: "text", text: " or " },
      { type: "link", text: "GST", href: "/tools/gst-calculator" },
      { type: "text", text: "." },
    ]);
  });

  it("leaves external and malformed links as text", () => {
    const text = "[x](https://example.com) and [y](";
    expect(parseInline(text)).toEqual([{ type: "text", text }]);
  });

  it("returns nothing for an empty string", () => {
    expect(parseInline("")).toEqual([]);
  });
});

describe("stripInline and inlineLinks", () => {
  it("keep the words and list the paths", () => {
    const text = "See `x` and [margins](/tools/margin-calculator)";
    expect(stripInline(text)).toBe("See x and margins");
    expect(inlineLinks(text)).toEqual(["/tools/margin-calculator"]);
  });
});
