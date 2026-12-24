const ABOVE = Array.from(
  "\u030d\u030e\u0304\u0305\u033f\u0311\u0306\u0310\u0352\u0357\u0351\u0307\u0308\u030a\u0342\u0343\u0344\u034a",
);
const BELOW = Array.from(
  "\u0316\u0317\u0318\u0319\u031c\u031d\u031e\u031f\u0320\u0324\u0325\u0326\u0329\u032a\u032b\u032c\u032d\u032e",
);

/** Piles marks above and below each letter. The same text always gives the same result, so it doesn't flicker while typing. */
export const glitchText = (text: string, marks: number): string => {
  let step = 7;
  /** Picks the next mark from a list. */
  const next = (list: readonly string[]): string => {
    step = (step * 31 + 17) % 9973;
    return list[step % list.length];
  };
  return text.replace(/[^\s\p{M}]\p{M}*/gu, (letter) => {
    let result = letter;
    for (let i = 0; i < marks; i += 1) result += next(ABOVE) + next(BELOW);
    return result;
  });
};
