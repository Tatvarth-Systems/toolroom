import { describe, expect, it } from "vitest";

import {
  exportColors,
  inNotation,
  swatchSvg,
  tokenName,
} from "./export-colors";

const COLORS = [
  { name: "50", hex: "#eff6ff" },
  { name: "500", hex: "#1d4ed8" },
];

describe("exportColors", () => {
  it("writes CSS variables, Tailwind and Sass", () => {
    expect(exportColors("brand", COLORS, "css", "hex")).toBe(
      ":root {\n  --brand-50: #eff6ff;\n  --brand-500: #1d4ed8;\n}",
    );
    expect(exportColors("brand", COLORS, "tailwind4", "oklch")).toContain(
      "--color-brand-500: oklch(0.488 0.217 264.4);",
    );
    expect(exportColors("brand", COLORS, "scss", "hex")).toBe(
      "$brand-50: #eff6ff;\n$brand-500: #1d4ed8;",
    );
  });

  it("writes JSON and a config that parse, whatever the name", () => {
    expect(JSON.parse(exportColors("my-blue", COLORS, "json", "hex"))).toEqual({
      "my-blue": { "50": "#eff6ff", "500": "#1d4ed8" },
    });
    const config = { exports: {} as Record<string, unknown> };
    new Function("module", exportColors("my-blue", COLORS, "tailwind3", "hex"))(
      config,
    );
    expect(config.exports).toHaveProperty(
      ["theme", "extend", "colors", "my-blue", "500"],
      "#1d4ed8",
    );
  });
});

describe("helpers", () => {
  it("makes names safe for CSS", () => {
    expect(tokenName("Brand Blue!")).toBe("brand-blue");
    expect(tokenName("  ")).toBe("brand");
  });

  it("changes notation", () => {
    expect(inNotation("#ffffff", "hsl")).toBe("hsl(0 0% 100%)");
    expect(inNotation("#ffffff", "hex")).toBe("#ffffff");
  });

  it("draws one swatch per color", () => {
    expect(swatchSvg(COLORS).match(/<rect/g)).toHaveLength(2);
  });
});
