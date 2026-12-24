import { describe, expect, it } from "vitest";

import { applyStyle, hasStyle, toggleStyle, toPlain } from "./letter-styles";

const ALL = "ABCXYZ abcxyz h 0189, ok?";
const STYLES = [
  "bold-sans",
  "italic-sans",
  "bold-italic-sans",
  "bold",
  "italic",
  "bold-italic",
  "mono",
  "strike",
  "underline",
] as const;

describe("letter styles", () => {
  it("lead there and back", () => {
    for (const style of STYLES) {
      const styled = applyStyle(ALL, style);
      expect(styled).not.toBe(ALL);
      expect(toPlain(styled)).toBe(ALL);
    }
  });

  it("use only letters that exist", () => {
    for (const style of STYLES)
      expect(applyStyle(ALL, style)).not.toMatch(/\p{Cn}/u);
    expect(applyStyle("Bold 1", "bold-sans")).toBe("𝗕𝗼𝗹𝗱 𝟭");
    expect(applyStyle("h", "italic")).toBe("ℎ");
  });

  it("leave other alphabets alone", () => {
    expect(applyStyle("नमस्ते é", "bold")).toBe("नमस्ते é");
    expect(hasStyle("नमस्ते")).toBe(false);
  });

  it("replace one another and switch off", () => {
    const bold = toggleStyle("Word", "bold-sans");
    expect(toggleStyle(bold, "italic-sans")).toBe(
      applyStyle("Word", "italic-sans"),
    );
    expect(toggleStyle(bold, "bold-sans")).toBe("Word");
    expect(toggleStyle(toggleStyle("a b", "strike"), "strike")).toBe("a b");
  });
});
