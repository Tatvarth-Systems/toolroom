export type Settings = {
  /** Digits kept after the decimal point. */
  precision: number;
  keepTitle: boolean;
  keepIds: boolean;
  removeScripts: boolean;
  /** Leaves only the viewBox, so that the picture takes the size of its place. */
  dropSize: boolean;
  pretty: boolean;
};

export const DEFAULTS: Settings = {
  precision: 3,
  keepTitle: true,
  keepIds: false,
  removeScripts: true,
  dropSize: false,
  pretty: false,
};

/** Counts matches in a text. */
const count = (text: string, pattern: RegExp): number =>
  text.match(pattern)?.length ?? 0;

/** Lists what an SVG contains that its owner may want to know. */
export const inspectSvg = (svg: string) => {
  const code = svg.replace(/<!--[\s\S]*?-->/g, "");
  return {
    elements: count(code, /<[a-z][^\s/>]*/gi),
    pictures: count(code, /<image[\s>]/gi),
    scripts:
      count(code, /<script[\s>]/gi) +
      count(code, /\son[a-z]+\s*=\s*["']/gi) +
      count(code, /href\s*=\s*["']\s*javascript:/gi),
    symbols: count(code, /<symbol[\s>]/gi),
    texts: count(code, /<text[\s>]/gi),
    links: count(
      code,
      /(?:<(?:image|use|feImage)\s[^>]*?href\s*=\s*["']|url\(\s*["']?|@import\s+["'])\s*(?:https?:)?\/\//gi,
    ),
  };
};

/** Returns the share of pixels, from 0 to 1, that differ clearly between two pictures of one size. */
export const changedShare = (
  a: ArrayLike<number>,
  b: ArrayLike<number>,
): number => {
  let changed = 0;
  for (let i = 0; i < a.length; i += 4) {
    const [alphaA, alphaB] = [a[i + 3] / 255, b[i + 3] / 255];
    if (
      Math.abs(a[i + 3] - b[i + 3]) > 24 ||
      // Colors count only as far as they can be seen.
      [0, 1, 2].some(
        (c) => Math.abs(a[i + c] * alphaA - b[i + c] * alphaB) > 24,
      )
    )
      changed += 1;
  }
  return changed / (a.length / 4);
};
