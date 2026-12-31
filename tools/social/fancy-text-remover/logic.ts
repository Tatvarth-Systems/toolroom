import {
  cleanText,
  inspectText,
} from "@/tools/developer/unicode-inspector/logic";
import { graphemes } from "@/tools/text/_kit/segment";

import { flipText } from "../_kit/flip";
import { countAccents, toPlain } from "../_kit/letter-styles";

export type RemoverOptions = {
  /** Also turn ², ₂ and ① into digits. */
  signs: boolean;
  /** Take out invisible characters and unusual spaces. */
  invisible: boolean;
};

export const DEFAULT_REMOVER_OPTIONS: RemoverOptions = {
  signs: false,
  invisible: true,
};

export type Plain = {
  text: string;
  /** Characters that were changed or taken out. */
  changed: number;
};

/** Marks above or below one letter from which on it is decoration in any language. */
const PILE = 3;
const PILED = new RegExp(`(\\P{M})([\\u0300-\\u036f\\u0489]{${PILE},})`, "gu");
const EAST_ASIAN =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/** Turns decorated text back into plain text that can be searched and read aloud. */
export const makePlain = (
  text: string,
  { signs, invisible }: RemoverOptions,
): Plain => {
  let plain = toPlain(
    // Marks piled up come first, or composing would join one of them with its letter.
    // Lines come off later and don't count, so that struck-out Vietnamese keeps its accents.
    text
      .normalize("NFD")
      .replace(PILED, (whole, letter: string, marks: string) =>
        countAccents(marks) < PILE ? whole : letter,
      ),
    signs,
  )
    // Letters in dark boxes may carry the sign that shows them as emoji.
    .replace(/([a-z])\ufe0f/gi, "$1");
  // Wide signs are normal in Chinese, Japanese and Korean, and decoration elsewhere.
  if (!EAST_ASIAN.test(plain))
    plain = plain.replace(/[\uff01-\uff5e]/g, (sign) =>
      String.fromCharCode(sign.charCodeAt(0) - 0xfee0),
    );
  if (invisible)
    plain = cleanText(inspectText(plain.replace(/\u2800/g, "")).segments, {
      invisible: true,
      spaces: true,
      punctuation: false,
      lookalikes: false,
      compose: true,
    });
  const [before, after] = [graphemes(text.normalize("NFC")), graphemes(plain)];
  const changed =
    before.length === after.length
      ? before.filter((letter, index) => letter !== after[index]).length
      : Math.max(1, Math.abs(before.length - after.length));
  return {
    text: plain,
    changed: plain === text.normalize("NFC") ? 0 : changed,
  };
};

/** Tells whether a text was probably turned upside down. */
export const looksFlipped = (text: string): boolean => {
  const turned = text.match(/[ɐɔǝɟƃɥᴉɾʞɯɹʇʌʍʎ]/gu)?.length ?? 0;
  const all = text.match(/\p{L}/gu)?.length ?? 0;
  return turned >= 3 && turned > all / 4;
};

/** Turns upside-down text back. */
export const turnBack = flipText;
