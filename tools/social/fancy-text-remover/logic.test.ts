import { describe, expect, it } from "vitest";

import { flipText } from "../_kit/flip";
import { glitchText } from "../_kit/glitch";
import { applyLine } from "../_kit/letter-styles";
import { DEFAULT_REMOVER_OPTIONS, looksFlipped, makePlain } from "./logic";

/** Cleans with the usual options. */
const plain = (text: string): string =>
  makePlain(text, DEFAULT_REMOVER_OPTIONS).text;

describe("makePlain", () => {
  it("reads the usual styles", () => {
    expect(plain("𝓦𝓮𝓵𝓬𝓸𝓶𝓮 𝘁𝗼 ℋ𝑜𝓂ℯ")).toBe("Welcome to Home");
    expect(plain("ɪɴ ᴘᴜɴᴇ")).toBe("in pune");
    expect(plain("O̶l̶d̶ ̶p̶r̶i̶c̶e̶")).toBe("Old price");
    expect(plain("ｎｅｗ！")).toBe("new!");
    expect(plain("🅰️🅱️")).toBe("AB");
  });

  it("takes piles of marks off, but keeps accents", () => {
    expect(plain(glitchText("Glitch", 3))).toBe("Glitch");
    expect(plain("café Tiếng Việt ≠ ñ")).toBe("café Tiếng Việt ≠ ñ");
  });

  it("keeps accents under one or more lines", () => {
    for (const text of ["Tiếng Việt", "ẹ̀kọ́", "Résumé of José", "a ≠ b"]) {
      const struck = applyLine(text, "strike");
      expect(plain(struck)).toBe(text.normalize("NFC"));
      expect(plain(applyLine(struck, "underline"))).toBe(text.normalize("NFC"));
    }
  });

  it("takes a small capital q for one only among small capitals", () => {
    expect(plain("Diné bizaad: hózhǫ́ ǫ")).toBe("Diné bizaad: hózhǫ́ ǫ");
    expect(plain("ǫᴜɪᴄᴋ")).toBe("quick");
  });

  it("leaves other scripts, emoji and signs alone", () => {
    const text = "नमस्ते 👨‍👩‍👧 20 m² ① 東京！";
    expect(makePlain(text, DEFAULT_REMOVER_OPTIONS)).toEqual({
      text,
      changed: 0,
    });
    expect(makePlain("m² ①", { signs: true, invisible: true }).text).toBe(
      "m2 1",
    );
  });

  it("takes out invisible characters on request", () => {
    expect(plain("a\u200bb\u2800")).toBe("ab");
    expect(makePlain("a\u200bb", { signs: false, invisible: false }).text).toBe(
      "a\u200bb",
    );
  });
});

describe("looksFlipped", () => {
  it("tells turned text from normal text", () => {
    expect(looksFlipped(flipText("good morning everyone"))).toBe(true);
    expect(looksFlipped("good morning everyone")).toBe(false);
    expect(looksFlipped("")).toBe(false);
  });
});
