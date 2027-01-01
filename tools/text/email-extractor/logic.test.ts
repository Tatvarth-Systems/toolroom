import { describe, expect, it } from "vitest";

import {
  DEFAULT_EMAIL_OPTIONS,
  emailsCsv,
  extractEmails,
  type EmailOptions,
} from "./logic";

/** Extracts with the defaults plus the given changes and lists the addresses. */
const addresses = (text: string, change: Partial<EmailOptions> = {}) =>
  extractEmails(text, { ...DEFAULT_EMAIL_OPTIONS, ...change }).emails.map(
    (email) => email.address,
  );

describe("extractEmails", () => {
  it("keeps the signs that are part of an address", () => {
    expect(
      addresses(
        "o'brien@example.com, 'asha@example.com', a&b@example.com, _jo@example.com, _ravi@example.com_, x@example.xn--p1ai",
      ),
    ).toEqual([
      "o'brien@example.com",
      "asha@example.com",
      "a&b@example.com",
      "_jo@example.com",
      "ravi@example.com",
      "x@example.xn--p1ai",
    ]);
  });

  it("finds addresses in running text and drops trailing punctuation", () => {
    expect(
      addresses(
        "Write to Priya.Shah@Example.co.in, or sales@shop.example. Thanks!",
      ),
    ).toEqual(["priya.shah@example.co.in", "sales@shop.example"]);
  });

  it("removes repeats regardless of case and counts them", () => {
    const result = extractEmails(
      "a@x.com A@X.com b@y.org a@x.com",
      DEFAULT_EMAIL_OPTIONS,
    );
    expect(result.emails).toEqual([
      { address: "a@x.com", domain: "x.com", count: 3 },
      { address: "b@y.org", domain: "y.org", count: 1 },
    ]);
    expect(result).toMatchObject({ found: 4, distinct: 2, domains: 2 });
  });

  it("keeps repeats and original case when asked", () => {
    expect(
      addresses("A@X.com a@x.com", { unique: false, lowercase: false }),
    ).toEqual(["A@X.com", "a@x.com"]);
  });

  it("finds addresses in HTML and mailto links, but not image names", () => {
    expect(
      addresses(
        '<a href="mailto:hello@acme.example?subject=Hi">Mail</a><img src="logo@2x.png">',
      ),
    ).toEqual(["hello@acme.example"]);
  });

  it("reads addresses written out with at and dot", () => {
    expect(
      addresses("ravi [at] example [dot] com or neha (at) example.org"),
    ).toEqual(["ravi@example.com", "neha@example.org"]);
    expect(
      addresses("ravi [at] example [dot] com", { writtenOut: false }),
    ).toEqual([]);
  });

  it("filters and sorts by domain", () => {
    const text = "z@b.com, noreply@a.com, y@a.com, x@c.com";
    expect(addresses(text, { exclude: "noreply", sort: "domain" })).toEqual([
      "y@a.com",
      "z@b.com",
      "x@c.com",
    ]);
    expect(addresses(text, { include: "a.com, c.com", sort: "az" })).toEqual([
      "noreply@a.com",
      "x@c.com",
      "y@a.com",
    ]);
  });

  it("finds addresses with non-English letters", () => {
    expect(addresses("संपर्क: राम@उदाहरण.भारत")).toEqual(["राम@उदाहरण.भारत"]);
  });
});

describe("emailsCsv", () => {
  it("writes a header and one row per address", () => {
    expect(emailsCsv([{ address: "a@x.com", domain: "x.com", count: 2 }])).toBe(
      '"Email","Domain","Times found"\r\n"a@x.com","x.com","2"',
    );
  });
});
