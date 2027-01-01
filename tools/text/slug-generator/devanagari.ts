/** Writes Hindi and other Devanagari text in plain English letters, the way Indian URLs and names usually are. */

const CONSONANTS: Readonly<Record<string, string>> = {
  क: "k",
  ख: "kh",
  ग: "g",
  घ: "gh",
  ङ: "n",
  च: "ch",
  छ: "chh",
  ज: "j",
  झ: "jh",
  ञ: "n",
  ट: "t",
  ठ: "th",
  ड: "d",
  ढ: "dh",
  ण: "n",
  त: "t",
  थ: "th",
  द: "d",
  ध: "dh",
  न: "n",
  प: "p",
  फ: "ph",
  ब: "b",
  भ: "bh",
  म: "m",
  य: "y",
  र: "r",
  ल: "l",
  ळ: "l",
  व: "v",
  श: "sh",
  ष: "sh",
  स: "s",
  ह: "h",
};

/** Letters with a dot below (nukta), used for sounds from Persian, Arabic and English. */
const WITH_NUKTA: Readonly<Record<string, string>> = {
  क: "q",
  ख: "kh",
  ग: "g",
  ज: "z",
  ड: "r",
  ढ: "rh",
  फ: "f",
  य: "y",
};

const VOWELS: Readonly<Record<string, string>> = {
  अ: "a",
  आ: "a",
  इ: "i",
  ई: "i",
  उ: "u",
  ऊ: "u",
  ऋ: "ri",
  ए: "e",
  ऐ: "ai",
  ओ: "o",
  औ: "au",
  ऑ: "o",
  ऍ: "e",
};

/** Vowel signs written after a consonant. */
const SIGNS: Readonly<Record<string, string>> = {
  "ा": "a",
  "ि": "i",
  "ी": "i",
  "ु": "u",
  "ू": "u",
  "ृ": "ri",
  "े": "e",
  "ै": "ai",
  "ो": "o",
  "ौ": "au",
  "ॉ": "o",
  "ॅ": "e",
};

/** Consonants that end a word without an "a", even in a cluster. */
const HARD = new Set([..."कखगघचछजटठडढतथदपफबभशषस"]);

const VIRAMA = "\u094d";
const NUKTA = "\u093c";
/** Consonants before which ं sounds like m, as in मुंबई → mumbai. */
const LIPS = new Set(["प", "फ", "ब", "भ", "म"]);

/** True for characters in the Devanagari block. */
const isDevanagari = (char: string): boolean =>
  char >= "\u0900" && char <= "\u097f";

/** Converts Devanagari letters to English letters, leaving everything else as it is. */
export const romanizeDevanagari = (text: string): string => {
  const chars = [...text.normalize("NFC")];
  let out = "";
  /** Where the current word's final inherent "a" sits, if the word ends on one that can be dropped. */
  let droppable = -1;
  let syllables = 0;

  /** Drops a word-final "a" that isn't pronounced: भारत is bharat, not bharata. */
  const endWord = () => {
    if (droppable >= 0 && droppable === out.length - 1 && syllables > 1)
      out = out.slice(0, -1);
    droppable = -1;
    syllables = 0;
  };

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (!isDevanagari(char)) {
      endWord();
      out += char;
      continue;
    }
    if (char in CONSONANTS) {
      let letter = CONSONANTS[char];
      const clustered = chars[i - 1] === VIRAMA;
      if (chars[i + 1] === NUKTA) {
        letter = WITH_NUKTA[char] ?? letter;
        i++;
      }
      const next = chars[i + 1];
      if (next === VIRAMA) {
        out += letter;
        i++;
      } else if (next in SIGNS) {
        out += letter + SIGNS[next];
        i++;
        syllables++;
      } else {
        out += `${letter}a`;
        syllables++;
        // After a cluster such as ष्ट्र or त्य the final "a" is written: maharashtra, satya.
        // After one that ends in a hard sound it isn't: दोस्त is dost, शब्द is shabd.
        droppable = clustered && !HARD.has(char) ? -1 : out.length - 1;
      }
      continue;
    }
    if (char in VOWELS) {
      out += VOWELS[char];
      syllables++;
    } else if (char === "ं" || char === "ँ")
      out += LIPS.has(chars[i + 1]) ? "m" : "n";
    else if (char === "ः") out += "h";
    else if (char >= "०" && char <= "९")
      out += String(char.charCodeAt(0) - 0x0966);
    else if (char === "।" || char === "॥") {
      endWord();
      out += " ";
    }
  }
  endWord();
  return out;
};
