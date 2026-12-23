import { describe, expect, it } from "vitest";

import { sameFormat, stemOf, storedAs } from "./formats";

describe("formats", () => {
  it("tells a file's own format apart from its substitute", () => {
    // An AVIF is saved as JPG unless asked otherwise, but it isn't one already.
    expect(sameFormat("AVIF", false)).toBe("jpg");
    expect(storedAs("AVIF")).toBe("avif");
    expect(storedAs("JPEG")).toBe("jpg");
  });

  it("never calls a format stored that can only be read", () => {
    for (const source of ["HEIC", "TIFF", "GIF", "BMP", "Other"] as const)
      expect(storedAs(source)).toBeUndefined();
  });

  it("keeps see-through parts when it has to pick another format", () => {
    expect(sameFormat("HEIC", true)).toBe("png");
    expect(sameFormat("TIFF", false)).toBe("jpg");
  });

  it("takes off only the ending of a name", () => {
    expect(stemOf("a.b.heic")).toBe("a.b");
    expect(stemOf(".png")).toBe("picture");
  });
});
