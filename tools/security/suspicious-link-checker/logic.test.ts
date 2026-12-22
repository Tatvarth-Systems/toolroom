import { describe, expect, it } from "vitest";

import { worst } from "../_kit/findings";
import { checkLink, findLinks } from "./logic";

/** Lists the titles of what is found in a link. */
const titles = (link: string) =>
  checkLink(link).findings.map(({ title }) => title);

describe("findLinks", () => {
  it("finds links in a message, also without https", () => {
    expect(
      findLinks(
        "Dear customer,your KYC ends today.Click (http://sbi-kyc.top/a), or bit.ly/3abc. Mail asha@shop.example or see done.Please www.x.example/y!",
      ),
    ).toEqual(["http://sbi-kyc.top/a", "bit.ly/3abc", "www.x.example/y"]);
  });

  it("reads links that were made harmless", () => {
    expect(findLinks("hxxps://bad[.]example/x")).toEqual([
      "https://bad.example/x",
    ]);
    expect(findLinks("  ")).toEqual([]);
  });
});

describe("checkLink", () => {
  it.each([
    [
      "https://www.sbi.co.in@evil.example/login",
      "Hides the real site behind an @ sign",
    ],
    ["http://203.0.113.7/a", "A bare number instead of a name"],
    ["http://3405803783/a", "A bare number instead of a name"],
    ["https://files.example/Wedding%20Invitation.apk", "Downloads a program"],
    ["https://exam\u202eple.com", "Contains invisible characters"],
    ["javascript:alert(1)", "This isn't an address but program code"],
    ["upi://pay?pa=a@ybl&pn=Refund&am=4999", "This link asks you to pay ₹4999"],
    [
      "https://sbi.co.in.kyc-verify.top/",
      "Uses the name SBI, but belongs to kyc-verify.top",
    ],
  ])("warns strongly about %s", (link, title) => {
    expect(titles(link)).toContain(title);
    expect(worst(checkLink(link).findings)).toBe("alarm");
  });

  it.each([
    ["bit.ly/3abc", "A short link"],
    ["http://news.example", "The connection isn't encrypted"],
    ["https://shop.example:8443/", "Uses the unusual port 8443"],
    [
      "https://a.example/?u=asha@mail.example",
      "An email address is part of the link",
    ],
    [
      "https://a.example/go?to=https%3A%2F%2Fb.example%2F",
      "May pass you on to b.example",
    ],
    ["hello", "This isn't a complete web address"],
  ])("points out %s", (link, title) => {
    expect(titles(link)).toContain(title);
    expect(worst(checkLink(link).findings)).toBe("caution");
  });

  it("finds nothing in ordinary links", () => {
    for (const link of [
      "https://en.wikipedia.org/wiki/Phishing",
      "https://www.amazon.in/dp/B0ABC?th=1",
      "https://retail.sbi.bank.in/",
      "tools.tatvarthsystems.com/tools/qr-code-generator",
      "https://example.com/login?next=/home",
    ])
      expect(worst(checkLink(link).findings), link).toBeUndefined();
  });

  it("checks the link inside a redirect", () => {
    const { next } = checkLink(
      "https://www.google.com/url?q=https%3A%2F%2Fpaypa1.com%2F",
    );
    expect(next?.site?.domain).toBe("paypa1.com");
    expect(worst(next!.findings)).toBe("alarm");
  });

  it("splits the address for display", () => {
    const { site, rest } = checkLink("https://a.b.example.co.in/x?y=1#z");
    expect([site?.before, site?.domain, rest]).toEqual([
      "a.b",
      "example.co.in",
      "/x?y=1#z",
    ]);
  });

  it("survives broken input", () => {
    for (const link of [
      "http://",
      "%%%",
      "https://%zz@a.example",
      "::",
      "a..b",
      "https://[::1]/",
      "//x",
    ])
      expect(() => checkLink(link)).not.toThrow();
  });
});
