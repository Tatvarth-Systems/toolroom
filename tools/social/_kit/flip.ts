import { graphemes } from "@/tools/text/_kit/segment";

const PLAIN =
  "abcdefghijklmnopqrstuvwxyzABCDEFGJKLMPQRTUVWY1234579.,'\"?!()[]{}<>&_";
const TURNED =
  "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ꓭƆꓷƎℲ⅁ſꓘ⅂WԀꝹꓤꓕ∩ΛM⅄ƖᄅƐㄣϛㄥ6˙',„¿¡)(][}{><⅋‾";

/** Leads from each letter to its turned form. */
const TURN = new Map<string, string>();
const turned = Array.from(TURNED);
Array.from(PLAIN).forEach((letter, index) => {
  TURN.set(letter, turned[index]);
});
TURN.set("6", "9");
// Back again, for letters that aren't plain ones themselves.
for (const [letter, other] of [...TURN])
  if (!TURN.has(other)) TURN.set(other, letter);

/** Turns text by 180 degrees, so that it can be read upside down. */
export const flipText = (text: string): string =>
  text
    .split("\n")
    .map((line) =>
      graphemes(line)
        .reverse()
        .map((letter) => TURN.get(letter) ?? letter)
        .join(""),
    )
    .reverse()
    .join("\n");

/** Turns each letter in its place, without changing the order. */
export const flipLetters = (text: string): string =>
  graphemes(text)
    .map((letter) => TURN.get(letter) ?? letter)
    .join("");

const MIRRORED = new Map(
  Array.from(
    "abcdefghjklmnopqrstuyzBCDEFGJKLNPRS123()[]{}<>?",
    (letter, index) => [
      letter,
      Array.from("ɒdɔbɘʇǫʜꞁʞlmnoqpɿƨƚυγzᙠƆᗡƎꟻӘႱꓘ⅃ИꟼЯƧƖςƐ)(][}{><⸮")[index],
    ],
  ),
);

/** Writes text as a mirror shows it. */
export const mirrorText = (text: string): string =>
  text
    .split("\n")
    .map((line) =>
      graphemes(line)
        .reverse()
        .map((letter) => MIRRORED.get(letter) ?? letter)
        .join(""),
    )
    .join("\n");
