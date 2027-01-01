import { describe, expect, it } from "vitest";

import { convertCase, identifierWords, type CaseId } from "./logic";

const KEEP = { keepAcronyms: true };
const PLAIN = { keepAcronyms: false };

describe("writing cases", () => {
  it("keeps names with a small first letter, and i.e.", () => {
    const keep = { keepAcronyms: true };
    expect(
      convertCase("iPhone Is Great. iPad Too, i.e. Both", "sentence", keep),
    ).toBe("iPhone is great. iPad too, i.e. both");
    expect(convertCase("See e.g. This. and i", "sentence", keep)).toBe(
      "See e.g. this. And I",
    );
  });

  it("keeps vowel signs and separate accents with their letters", () => {
    const keep = { keepAcronyms: true };
    expect(convertCase("नमस्ते दुनिया", "snake", keep)).toBe("नमस्ते_दुनिया");
    expect(
      convertCase("cafe\u0301s re\u0301sume\u0301", "capitalized", keep),
    ).toBe("Cafe\u0301s Re\u0301sume\u0301");
  });

  it("puts text into sentence case, capitalising I and each sentence", () => {
    expect(
      convertCase(
        "HELLO there. i think i'm late! is it OK?",
        "sentence",
        PLAIN,
      ),
    ).toBe("Hello there. I think I'm late! Is it ok?");
  });

  it("keeps acronyms in sentence case when the text has lower case too", () => {
    expect(
      convertCase(
        "the GST return is due. file it on the portal",
        "sentence",
        KEEP,
      ),
    ).toBe("The GST return is due. File it on the portal");
  });

  it("lowers a line typed in capitals even when other lines are not", () => {
    expect(
      convertCase(
        "HOW TO FILE YOUR GST RETURN\nthe GST portal",
        "sentence",
        KEEP,
      ),
    ).toBe("How to file your gst return\nThe GST portal");
  });

  it("capitalises the start of each line and after opening quotes", () => {
    expect(convertCase('one\ntwo. "three"', "sentence", KEEP)).toBe(
      'One\nTwo. "Three"',
    );
  });

  it("changes to lower and upper case, including accented letters", () => {
    expect(convertCase("Café Ünder", "upper", KEEP)).toBe("CAFÉ ÜNDER");
    expect(convertCase("Café Ünder", "lower", KEEP)).toBe("café ünder");
  });

  it("capitalises every word, keeping apostrophes", () => {
    expect(convertCase("don't STOP me now", "capitalized", PLAIN)).toBe(
      "Don't Stop Me Now",
    );
  });

  it("uses Chicago-style title case", () => {
    expect(convertCase("the art of war", "title", KEEP)).toBe("The Art of War");
  });

  it("alternates letters, skipping spaces and punctuation", () => {
    expect(convertCase("hello, world", "alternating", KEEP)).toBe(
      "hElLo, WoRlD",
    );
  });

  it("swaps every letter's case", () => {
    expect(convertCase("Hello World 1", "inverse", KEEP)).toBe("hELLO wORLD 1");
  });

  it("leaves scripts without case alone", () => {
    expect(convertCase("नमस्ते दुनिया", "upper", KEEP)).toBe("नमस्ते दुनिया");
  });
});

describe("identifierWords", () => {
  it("splits on spaces, punctuation and camelCase humps", () => {
    expect(identifierWords("parseHTTPResponse2 user-id")).toEqual([
      "parse",
      "HTTP",
      "Response2",
      "user",
      "id",
    ]);
  });
});

describe("programming cases", () => {
  it.each<[CaseId, string]>([
    ["camel", "userAccountId"],
    ["pascal", "UserAccountId"],
    ["snake", "user_account_id"],
    ["kebab", "user-account-id"],
    ["constant", "USER_ACCOUNT_ID"],
    ["dot", "user.account.id"],
    ["path", "user/account/id"],
  ])("writes %s", (id, expected) => {
    expect(convertCase("User account ID", id, KEEP)).toBe(expected);
  });

  it("converts each line on its own and keeps blank lines", () => {
    expect(convertCase("first name\n\nlastName\n", "snake", KEEP)).toBe(
      "first_name\n\nlast_name\n",
    );
  });

  it("drops apostrophes instead of splitting on them", () => {
    expect(convertCase("don't panic", "kebab", KEEP)).toBe("dont-panic");
  });
});
