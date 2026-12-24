import { flipText, mirrorText } from "./flip";
import { glitchText } from "./glitch";
import {
  applyStyle,
  missingLetters,
  toPlain,
  type LetterStyle,
} from "./letter-styles";

/** One way to write a text, as a row on a page. */
export type FancyStyle = {
  id: string;
  name: string;
  apply: (text: string) => string;
  /** Letters of a text that have no form in this style. */
  missing?: (text: string) => string[];
};

/** Makes a row from a style of letters. */
export const letters = (style: LetterStyle, name: string): FancyStyle => ({
  id: style,
  name,
  apply: (text) => applyStyle(text, style),
  missing: (text) => missingLetters(text, style),
});

/** Makes a row that puts a line on top of a style of letters. */
export const lined = (
  style: LetterStyle,
  line: LetterStyle,
  name: string,
): FancyStyle => ({
  id: `${style}-${line}`,
  name,
  apply: (text) => applyStyle(applyStyle(text, style), line),
});

export type FancyGroup = "letters" | "boxes" | "lines" | "playful";

/** Everything that the page with all styles shows, by group. */
export const ALL_STYLES: Record<FancyGroup, readonly FancyStyle[]> = {
  letters: [
    letters("bold-sans", "Bold"),
    letters("bold", "Bold with serifs"),
    letters("italic-sans", "Italic"),
    letters("italic", "Italic with serifs"),
    letters("bold-italic-sans", "Bold italic"),
    letters("bold-italic", "Bold italic with serifs"),
    letters("script", "Cursive"),
    letters("bold-script", "Bold cursive"),
    letters("fraktur", "Gothic"),
    letters("bold-fraktur", "Bold gothic"),
    letters("double", "Double struck"),
    letters("mono", "Typewriter"),
    letters("sans", "Clean sans"),
    letters("wide", "Wide"),
    letters("small-caps", "Small caps"),
    letters("raised", "Tiny, raised"),
    letters("lowered", "Tiny, lowered"),
  ],
  boxes: [
    letters("circled", "Bubbles"),
    letters("circled-dark", "Dark bubbles"),
    letters("squared", "Boxes"),
    letters("squared-dark", "Dark boxes"),
  ],
  lines: [
    letters("strike", "Strikethrough"),
    letters("slash", "Slashed"),
    letters("wave", "Wavy line through"),
    letters("underline", "Underlined"),
    letters("underline-double", "Double underlined"),
    letters("overline", "Line above"),
  ],
  playful: [
    { id: "upside-down", name: "Upside down", apply: flipText },
    { id: "mirror", name: "Mirrored", apply: mirrorText },
    {
      id: "spaced",
      name: "Spaced out",
      apply: (text) =>
        text
          .split("\n")
          .map((line) => Array.from(line).join(" "))
          .join("\n"),
    },
    {
      id: "alternating",
      name: "aLtErNaTiNg",
      apply: (text) => {
        let index = 0;
        return toPlain(text).replace(/\p{L}/gu, (letter) =>
          index++ % 2 ? letter.toUpperCase() : letter.toLowerCase(),
        );
      },
    },
    {
      id: "glitch",
      name: "Glitch",
      apply: (text) => glitchText(toPlain(text), 2),
    },
    {
      id: "glitch-strong",
      name: "Heavy glitch",
      apply: (text) => glitchText(toPlain(text), 6),
    },
  ],
};
