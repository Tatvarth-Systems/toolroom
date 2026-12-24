import { describe, expect, it } from "vitest";

import { findHashtags, findMentions } from "./tags";

/** Lists only the names. */
const names = (found: { tag: string }[]): string[] =>
  found.map(({ tag }) => tag);

describe("findHashtags", () => {
  it("finds tags in any script", () => {
    expect(
      names(findHashtags("#Diwali2026 #दिवाली, #one#two (#three)")),
    ).toEqual(["Diwali2026", "दिवाली", "one", "three"]);
  });
  it("skips links and signs alone", () => {
    expect(names(findHashtags("https://a.example/#top # C#5 &#39;"))).toEqual(
      [],
    );
  });
});

describe("findMentions", () => {
  it("finds mentions but no email addresses", () => {
    expect(
      names(findMentions("Hi @ana.b, mail me@shop.example or @_x_.")),
    ).toEqual(["ana.b", "_x_"]);
  });
});
