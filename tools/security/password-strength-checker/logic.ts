import type { Strength } from "../_kit/strength";

/** Splits the visitor's own words, such as names and dates, at spaces and commas. */
export const readOwnWords = (text: string): string[] => [
  ...new Set(
    text
      .toLowerCase()
      .split(/[\s,;]+/)
      .filter((word) => word.length > 2),
  ),
];

/** Lists what to change, most useful first. */
export const adviceFor = (
  password: string,
  { level, weaknesses }: Pick<Strength, "level" | "weaknesses">,
): string[] => {
  const advice: string[] = [];
  const length = [...password].length;
  if (level < 3)
    advice.push(
      "Replace it with a random password or a passphrase. Adding a digit or a symbol to this one won't be enough.",
    );
  if (length < 15)
    advice.push(
      `Make it longer. It has ${length} character${length === 1 ? "" : "s"}; aim for 15 or more when it is the only thing protecting an account.`,
    );
  if (level >= 3 && weaknesses.length)
    advice.push(
      "It is long enough to make up for the parts listed here, as long as you chose them at random.",
    );
  advice.push(
    "Use it for one account only. A leaked password is tried on other websites, however strong it is.",
  );
  return advice;
};
