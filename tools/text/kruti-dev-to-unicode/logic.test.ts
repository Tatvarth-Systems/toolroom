import { describe, expect, it } from "vitest";

import {
  countUnshown,
  hasDevanagari,
  krutiToUnicode,
  unicodeToKruti,
} from "./logic";

/** Everyday words as typed in Kruti Dev 010, with their Unicode. */
const WORDS: readonly (readonly [string, string])[] = [
  ["Hkkjr", "भारत"],
  ["fgUnh", "हिन्दी"],
  ["ueLrs", "नमस्ते"],
  ['jk"Vª', "राष्ट्र"],
  ["dk;Z", "कार्य"],
  ["/keZ", "धर्म"],
  ["fo|ky;", "विद्यालय"],
  ["iz/kkuea=h", "प्रधानमंत्री"],
  ["lkoZtfud", "सार्वजनिक"],
  ["fnYyh", "दिल्ली"],
  ["eqacbZ", "मुंबई"],
  ["{ks=", "क्षेत्र"],
  ["vkSj", "और"],
  ["esa", "में"],
  ["gS", "है"],
  ["f'k{kk", "शिक्षा"],
  ["ljdkj", "सरकार"],
  ['Hkk"kk', "भाषा"],
  ["dEI;wVj", "कम्प्यूटर"],
  ["jkT;", "राज्य"],
  ["mÙkj", "उत्तर"],
  ["izns'k", "प्रदेश"],
  ['egkjk"Vª', "महाराष्ट्र"],
  ["xk¡o", "गाँव"],
  ["fdlku", "किसान"],
  ["iqfyl", "पुलिस"],
  ["D;k", "क्या"],
  ["Lo;a", "स्वयं"],
  ["fo'o", "विश्व"],
  ["drZO;", "कर्तव्य"],
  ["vk'khokZn", "आशीर्वाद"],
  ["Jh", "श्री"],
  ["Kku", "ज्ञान"],
  ["dk;ZØe", "कार्यक्रम"],
  ["izse", "प्रेम"],
  ["x`g", "गृह"],
  ['—"kd', "कृषक"],
  ['–f"V', "दृष्टि"],
  ["fu.kZ;", "निर्णय"],
  ["cPps", "बच्चे"],
  ["ijh{kk", "परीक्षा"],
  ['fo"k;', "विषय"],
  ["Nk=", "छात्र"],
  ["ihNs", "पीछे"],
  ["foKku", "विज्ञान"],
  ["iqLrd", "पुस्तक"],
  ["jktLFkku", "राजस्थान"],
  ["gfj;k.kk", "हरियाणा"],
  ["va'k", "अंश"],
  ["dhfrZ", "कीर्ति"],
  ["LoxZ", "स्वर्ग"],
  ["fuekZ.k", "निर्माण"],
  ["fiz;", "प्रिय"],
  ["fLFkfr", "स्थिति"],
  ["lw;Z", "सूर्य"],
  ["mPp", "उच्च"],
  ["lzksr", "स्रोत"],
  ["xzke", "ग्राम"],
  ["ckr", "बात"],
];

describe("krutiToUnicode", () => {
  it.each([
    ["laLÑfr", "संस्कृति"],
    ["'kfä", "शक्ति"],
    ["mÌs';", "उद्देश्य"],
    ["fpÍh", "चिट्टी"],
    ["[+kku", "ख़ान"],
    ["Dke", "कम"],
    ["ek=kk", "मात्रा"],
    ["Nk=k", "छात्रा"],
    ["esaa", "में"],
  ])("reads the other code in %s", (kruti, hindi) =>
    expect(krutiToUnicode(kruti)).toBe(hindi.normalize("NFC")),
  );

  it("writes signs so that they read back, and counts the ones it can't", () => {
    for (const text of ["सही; हाँ", "ह्रास"])
      expect(krutiToUnicode(unicodeToKruti(text))).toBe(text);
    expect(countUnshown("100% सही; [हाँ]")).toBe(3);
  });

  it.each(WORDS)("reads %s as %s", (kruti, unicode) => {
    expect(krutiToUnicode(kruti)).toBe(unicode);
  });

  it("converts a sentence with punctuation and Devanagari digits", () => {
    expect(krutiToUnicode("eSa ‡ cts vkÅ¡xkA D;k vki vk,¡xs\\")).toBe(
      "मैं ५ बजे आऊँगा। क्या आप आएँगे?",
    );
  });

  it("reads other codes for the same letters", () => {
    expect(krutiToUnicode("ç/kku")).toBe("प्रधान");
    expect(krutiToUnicode("ÁFke")).toBe("प्रथम");
    expect(krutiToUnicode("M+ dk<+h")).toBe("ड़ काढ़ी");
    expect(krutiToUnicode("iV~Vh")).toBe("पट्टी");
    expect(krutiToUnicode("iêh")).toBe("पट्टी");
  });
});

describe("unicodeToKruti", () => {
  it.each(WORDS)("writes %s for %s", (kruti, unicode) => {
    expect(unicodeToKruti(unicode)).toBe(kruti);
  });

  it("writes letters joined with ्र and letters without a half shape", () => {
    expect(unicodeToKruti("ध्रुव")).toBe("/kzqo");
    expect(unicodeToKruti("श्री")).toBe("Jh");
    expect(unicodeToKruti("ट्रेन")).toBe("Vªsu");
    expect(unicodeToKruti("छद्म")).toBe("Nn~e");
    expect(unicodeToKruti("पट्टी")).toBe("iêh");
  });

  it("writes dashes as hyphens, since Kruti Dev uses the dash codes for letters", () => {
    expect(unicodeToKruti("क — ख")).toBe("d & [k");
  });

  it("reads precomposed nukta letters", () => {
    expect(unicodeToKruti("\u095c")).toBe("M+");
  });

  it("round-trips a paragraph", () => {
    const text = "भारत एक विशाल देश है। यहाँ की संस्कृति, भाषाएँ और परम्पराएँ विविध हैं।";
    expect(krutiToUnicode(unicodeToKruti(text))).toBe(text);
  });
});

describe("detection", () => {
  it("finds Devanagari and English letters", () => {
    expect(hasDevanagari("Hkkjr")).toBe(false);
    expect(hasDevanagari("भारत")).toBe(true);
    expect(countUnshown("भारत India 2")).toBe(5);
  });
});
