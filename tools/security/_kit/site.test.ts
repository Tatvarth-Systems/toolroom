import { describe, expect, it } from "vitest";

import { checkSite, findBrand, findImpostor, isTypo, readSite } from "./site";

/** Tells which name a host imitates, and how. */
const impostor = (host: string) => {
  const found = findImpostor(readSite(host));
  return found && `${found.name} ${found.how}`;
};

describe("readSite", () => {
  it.each([
    ["www.sbi.co.in", "www", "sbi.co.in"],
    ["sbi.co.in.verify-kyc.top", "sbi.co.in", "verify-kyc.top"],
    ["netbanking.hdfc.bank.in", "netbanking", "hdfc.bank.in"],
    ["shop.asha.github.io", "shop", "asha.github.io"],
    ["example.com.", "", "example.com"],
    ["co.in", "", "co.in"],
    ["localhost", "", "localhost"],
    ["192.168.1.1", "", "192.168.1.1"],
  ])("splits %s", (host, before, domain) => {
    expect(readSite(host)).toMatchObject({ before, domain });
  });
});

describe("findImpostor", () => {
  it.each([
    ["sbi-kyc-update.in", "SBI uses"],
    ["amazon.in.offers.example", "Amazon uses"],
    ["pmkisan.example", "PM Kisan uses"],
    ["paypa1.com", "PayPal looks"],
    ["arnazon.in", "Amazon looks"],
    ["xn--pypal-4ve.com", "PayPal looks"],
    ["flipkartsale.shop", "Flipkart contains"],
    ["flpkart.com", "Flipkart typo"],
    ["whatsapp.xyz", "WhatsApp uses"],
  ])("sees through %s", (host, expected) => {
    expect(impostor(host)).toBe(expected);
  });

  it.each([
    "onlinesbi.sbi",
    "retail.onlinesbi.sbi",
    "sbi.bank.in",
    "uidai.gov.in",
    "www.amazon.in",
    "www.google.co.in",
    "storage.googleapis.com",
    "s3.ap-south-1.amazonaws.com",
    "tools.tatvarthsystems.com",
    "pineapple.example",
    "wikipedia.org",
    "irctc.co.in",
    "outlook.live.com",
    "outlook.cloud.microsoft",
    "www.amazon.ie",
    "ai.google.dev",
    "www.hdfcbank.net",
  ])("leaves %s alone", (host) => {
    expect(impostor(host)).toBeUndefined();
  });
});

it("tells typos from different words", () => {
  expect(isTypo("amzaon", "amazon")).toBe(true);
  expect(isTypo("amazoon", "amazon")).toBe(true);
  expect(isTypo("amazon", "amazon")).toBe(false);
  expect(isTypo("amaz", "amazon")).toBe(false);
  expect(isTypo("banana", "amazon")).toBe(false);
});

it("finds names in the words of a sender", () => {
  expect(findBrand("SBI Customer Care")?.name).toBe("SBI");
  expect(findBrand("Income Tax Department")?.name).toBe(
    "Income Tax Department",
  );
  expect(findBrand("Asha Rao")).toBeUndefined();
});

it("points out free platforms, reserved names and mixed alphabets", () => {
  /** Lists the titles for a host. */
  const titles = (host: string) =>
    checkSite(readSite(host)).map(({ title }) => title);
  expect(titles("kyc.pages.dev")).toEqual(["A page on pages.dev"]);
  expect(titles("sbi.bank.in")).toEqual(["Ends in a reserved name"]);
  expect(titles("xn--pypal-4ve.com")).toContain(
    "Mixes letters of different alphabets",
  );
  expect(titles("example.com")).toEqual([]);
});
