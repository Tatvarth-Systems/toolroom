import { describe, expect, it } from "vitest";

import { CHANNEL_SOURCES } from "./channel-sources";
import {
  buildLinks,
  channelOf,
  linkTable,
  tagLink,
  tidyValue,
  type Tags,
} from "./logic";

const TAGS: Tags = {
  source: "instagram",
  medium: "social",
  campaign: "diwali-sale",
  content: "",
  term: "",
  id: "",
};

const TIDY = { lower: true, joiner: "-" } as const;

describe("tagLink", () => {
  it("adds tags and https", () => {
    expect(tagLink("shop.example/sale", TAGS).link).toBe(
      "https://shop.example/sale?utm_source=instagram&utm_medium=social&utm_campaign=diwali-sale",
    );
  });

  it("keeps other parameters and the part after #, and replaces old tags", () => {
    expect(
      tagLink(
        "https://a.example/?q=a%20b&utm_source=old&UTM_Term=x&flag#top",
        TAGS,
      ).link,
    ).toBe(
      "https://a.example/?q=a%20b&flag&utm_source=instagram&utm_medium=social&utm_campaign=diwali-sale#top",
    );
  });

  it("encodes special characters", () => {
    expect(
      tagLink("a.example", { ...TAGS, campaign: "50% & more" }).link,
    ).toContain("utm_campaign=50%25%20%26%20more");
  });

  it("refuses what isn't a web address", () => {
    for (const text of ["mailto:a@b.example", "hello", "/page", "a b.example"])
      expect(tagLink(text, TAGS).error, text).toBeTruthy();
  });
});

describe("tidyValue", () => {
  it("writes values in one way", () => {
    expect(tidyValue("  Diwali  Sale 26 ", TIDY)).toBe("diwali-sale-26");
    expect(tidyValue("Diwali Sale", { lower: false, joiner: "" })).toBe(
      "Diwali Sale",
    );
  });
});

describe("channelOf", () => {
  it("ignores capitals, as Google does", () => {
    for (const list of Object.values(CHANNEL_SOURCES))
      for (const source of list) expect(source).toBe(source.toLowerCase());
    expect(
      channelOf({ source: "IGShopping", medium: "Social", campaign: "" }),
    ).toBe("Organic Shopping");
  });

  it.each([
    ["facebook", "post", "", "Organic Social"],
    ["x", "social", "", "Organic Social"],
    ["x", "post", "", "Unassigned"],
    ["whatsapp", "chat", "", "Organic Social"],
    ["insta", "bio", "", "Unassigned"],
    ["facebook", "paid_social", "", "Paid Social"],
    ["Google", "CPC", "", "Paid Search"],
    ["google", "cpc", "winter-shopping", "Paid Shopping"],
    ["youtube", "video", "", "Organic Video"],
    ["youtube", "cpc", "", "Paid Video"],
    ["newsletter", "email", "", "Email"],
    ["site", "cpm", "", "Display"],
    ["flyer", "qr", "", "Unassigned"],
    ["sms", "text", "", "SMS"],
    ["app", "web-push", "", "Mobile Push Notifications"],
  ])("files %s / %s / %s", (source, medium, campaign, channel) => {
    expect(channelOf({ source, medium, campaign })).toBe(channel);
  });

  it("knows a shop from a workshop", () => {
    const place = { source: "newsletter", medium: "email" };
    expect(channelOf({ ...place, campaign: "workshop" })).toBe("Email");
    expect(channelOf({ ...place, campaign: "shop-opening" })).toBe(
      "Organic Shopping",
    );
  });
});

describe("buildLinks", () => {
  const shared = { campaign: "Diwali Sale", term: "", id: "" };
  const places = [
    { source: "Instagram", medium: "social", content: "bio" },
    { source: "newsletter", medium: "email", content: "" },
  ];

  it("makes a link for each page and place", () => {
    const { rows, problems } = buildLinks(
      "a.example\n\nb.example\na.example",
      places,
      shared,
      TIDY,
    );
    expect(rows).toHaveLength(4);
    expect(problems).toEqual([]);
    expect(linkTable(rows)[1]).toEqual([
      "a.example",
      "instagram",
      "social",
      "diwali-sale",
      "",
      "",
      "bio",
      "https://a.example/?utm_source=instagram&utm_medium=social&utm_campaign=diwali-sale&utm_content=bio",
      "Organic Social",
    ]);
  });

  it("warns of what spoils statistics", () => {
    const { problems } = buildLinks(
      "a.example?user=rhea%40mail.example",
      [places[0], places[0]],
      { ...shared, campaign: "" },
      { lower: false, joiner: "-" },
    );
    expect(problems).toHaveLength(4);
  });

  it("names a wrong address once", () => {
    const { rows } = buildLinks("hello\na.example", places, shared, TIDY);
    expect(rows.map(({ error }) => Boolean(error))).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("gives nothing for nothing", () => {
    expect(buildLinks("", places, shared, TIDY).rows).toEqual([]);
    expect(buildLinks("a.example", [], shared, TIDY).rows).toEqual([]);
  });
});
