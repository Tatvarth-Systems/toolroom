import { describe, expect, it } from "vitest";

import { planFrame } from "../_kit/frame";
import { FRAMES, nameOf, PLAIN_FRAME } from "./logic";

describe("ready-made borders", () => {
  it("are recognised until a control moves", () => {
    for (const { name, frame } of FRAMES) expect(nameOf(frame)).toBe(name);
    expect(nameOf({ ...PLAIN_FRAME, width: 7 })).toBeUndefined();
  });

  it("make every picture larger and keep it whole", () => {
    const photo = { width: 3000, height: 2000 };
    for (const { frame } of FRAMES) {
      const { size, picture } = planFrame(photo, frame);
      expect(size.width).toBeGreaterThan(photo.width);
      expect(picture).toMatchObject(photo);
    }
  });
});
