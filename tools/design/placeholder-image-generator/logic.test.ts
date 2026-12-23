import { describe, expect, it } from "vitest";

import {
  placeholderHtml,
  placeholderSvg,
  placeholderUrl,
  STYLES,
  textSize,
  type Settings,
} from "./logic";

const settings: Settings = {
  width: 800,
  height: 400,
  text: "",
  background: "#e2e8f0",
  style: "plain",
};

describe("placeholderSvg", () => {
  it("shows its size unless there is a text", () => {
    expect(placeholderSvg(settings)).toContain(">800 × 400</text>");
    expect(placeholderSvg({ ...settings, text: 'A & "B" <c>' })).toContain(
      ">A &amp; &quot;B&quot; &lt;c&gt;</text>",
    );
  });

  it("picks a text color that can be read", () => {
    expect(placeholderSvg(settings)).toContain('fill="#000000">');
    expect(placeholderSvg({ ...settings, background: "#111827" })).toContain(
      'fill="#ffffff">',
    );
  });

  it("keeps text inside narrow pictures", () => {
    expect(textSize("300 × 60", 300, 60)).toBe(24);
    expect(textSize("120 × 600", 120, 600)).toBeLessThan(20);
    expect(textSize("8 × 8", 8, 8)).toBeGreaterThan(0);
  });
});

describe("placeholderHtml", () => {
  it("survives being an attribute, in every style", () => {
    for (const { value } of STYLES) {
      const html = placeholderHtml({
        ...settings,
        style: value,
        text: 'Tom & "Jo"',
      });
      expect(html.match(/"/g)).toHaveLength(8);
      const source = /src="([^"]*)"/.exec(html)![1];
      expect(source).not.toMatch(/[&<>#]/);
      expect(decodeURIComponent(source)).toContain("Tom &amp; &quot;Jo&quot;");
    }
    expect(placeholderUrl(settings)).toMatch(/^data:image\/svg\+xml,/);
  });
});
