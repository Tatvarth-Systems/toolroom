import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import fontkit from "@cantoo/fontkit";
import { expect, it } from "vitest";

import { faceUrl } from "./fonts";
import { isWritable, tidyLine } from "./letters";

it.each(
  ["sans", "serif"].flatMap((font) =>
    ["regular", "bold", "italic", "bold-italic"].map(
      (style) => `${font}-${style}`,
    ),
  ),
)("lists exactly the letters in %s", async (key) => {
  const font = fontkit.create(await readFile(fileURLToPath(faceUrl(key))));
  const held = new Set(
    (font as unknown as { characterSet: number[] }).characterSet,
  );
  for (let code = 32; code < 0xd800; code += 1) {
    const letter = String.fromCodePoint(code);
    // Letters that are swapped or taken out first don't need a glyph of their own.
    if (tidyLine(letter) !== letter) continue;
    expect([code.toString(16), isWritable(letter)]).toEqual([
      code.toString(16),
      held.has(code),
    ]);
  }
});

it("knows text that has to be drawn", () => {
  expect(isWritable("Résumé, ₹1,250 – Łódź")).toBe(true);
  expect(isWritable("नमस्ते")).toBe(false);
  expect(isWritable("Done ✅")).toBe(false);
});

it("swaps odd spaces for plain ones", () => {
  expect(tidyLine("a\u00a0b\u2009c\u200bd")).toBe("a\u00a0b cd");
});
