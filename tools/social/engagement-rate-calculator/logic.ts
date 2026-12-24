import { roundTo } from "@/lib/money";

/** What the interactions are divided by. */
export type Basis = "views" | "reach" | "followers";

/** Returns the share of an audience that did something, in percent; undefined without an audience. */
export const engagementRate = (
  interactions: number,
  audience: number | undefined,
): number | undefined =>
  audience ? (interactions / audience) * 100 : undefined;

/** Returns how many interactions a target rate needs, rounded up to a whole one. */
export const interactionsFor = (rate: number, audience: number): number =>
  // Rounding first keeps 3% of 100 at 3, although the computer gets 3.0000000000000004.
  Math.ceil(roundTo((rate / 100) * audience, 6));

export type PostFigures = {
  name: string;
  interactions: number;
  audience: number;
};

export type Comparison = {
  /** The posts with their rates, best first. */
  ranked: (PostFigures & { rate: number })[];
  /** All interactions against the whole audience, so large posts weigh more. */
  overall: number;
  /** The post in the middle, which one viral post can't move much. */
  median: number;
};

/** Ranks posts by their rate and sums them up in two ways; undefined without posts. */
export const comparePosts = (
  posts: readonly PostFigures[],
): Comparison | undefined => {
  const ranked = posts
    .filter((post) => post.audience > 0)
    .map((post) => ({
      ...post,
      rate: (post.interactions / post.audience) * 100,
    }))
    .sort((a, b) => b.rate - a.rate);
  if (!ranked.length) return undefined;
  const sum = (key: "interactions" | "audience") =>
    ranked.reduce((total, post) => total + post[key], 0);
  const middle = Math.floor(ranked.length / 2);
  return {
    ranked,
    overall: (sum("interactions") / sum("audience")) * 100,
    median:
      ranked.length % 2
        ? ranked[middle].rate
        : (ranked[middle - 1].rate + ranked[middle].rate) / 2,
  };
};
