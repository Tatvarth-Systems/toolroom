import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import type { Supplies } from "./draw-marks";
import { faceUrl } from "./fonts";

/** Fonts from the disk and a plain block instead of drawn letters, for tests, which have no canvas. */
export const testSupplies: Supplies = {
  loadFont: (key) => readFile(fileURLToPath(faceUrl(key))),
  drawText: async (text, { size }) => ({
    ink: new Uint8Array(text.length * 2).fill(255),
    columns: text.length,
    rows: 2,
    left: 0,
    top: size,
    width: text.length * size,
    height: size,
    advance: text.length * size,
  }),
};
