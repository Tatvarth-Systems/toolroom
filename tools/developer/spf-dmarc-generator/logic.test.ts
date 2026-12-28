import { describe, expect, it } from "vitest";

import {
  buildDmarc,
  buildSpf,
  checkDmarc,
  checkSpf,
  findRecords,
  mergeSpf,
  readSpf,
  SENDERS,
  type DmarcPlan,
} from "./logic";

/** Joins the findings of one level. */
const problems = (
  checks: { level: string; text: string }[],
  level = "missing",
) =>
  checks
    .filter((check) => check.level === level)
    .map(({ text }) => text)
    .join("\n");

describe("buildSpf", () => {
  it("puts senders in order and reads what people type", () => {
    expect(
      buildSpf({
        includes: ["_spf.google.com"],
        others: "203.0.113.7, include:Mail.Example.net 2001:db8::/32 nonsense",
        a: false,
        mx: true,
        ending: "~all",
      }),
    ).toEqual({
      record:
        "v=spf1 mx ip4:203.0.113.7 ip6:2001:db8::/32 include:_spf.google.com include:mail.example.net ~all",
      unread: ["nonsense"],
    });
  });

  it("writes records that pass its own check", () => {
    for (const { include } of SENDERS)
      expect(
        problems(
          checkSpf(
            buildSpf({
              includes: [include],
              others: "",
              a: true,
              mx: true,
              ending: "-all",
            }).record,
          ),
        ),
      ).toBe("");
  });
});

describe("findRecords", () => {
  it("reads dig output with long records in pieces", () => {
    expect(
      findRecords(
        `example.com. 300 IN TXT "v=spf1 include:a.example " "include:b.example ~all"
example.com. 300 IN TXT "google-site-verification=abc"
_dmarc.example.com. 300 IN TXT "v=DMARC1; p=none"`,
      ),
    ).toEqual({
      spf: ["v=spf1 include:a.example include:b.example ~all"],
      dmarc: ["v=DMARC1; p=none"],
    });
  });

  it("keeps two records apart", () => {
    expect(findRecords('"v=spf1 mx ~all"\n"v=spf1 a -all"').spf).toHaveLength(
      2,
    );
  });
});

describe("checkSpf", () => {
  it("finds what breaks a record", () => {
    expect(problems(checkSpf("v=spf1 ip:1.2.3.4 ~all"))).toContain("ip4:");
    expect(problems(checkSpf("v=spf1 ip4:300.1.1.1 ~all"))).toContain("IPv4");
    expect(problems(checkSpf("v=spf1 mx +all"))).toContain("anybody");
    expect(problems(checkSpf("v=spf1 -all include:x.example"))).toContain(
      "after all",
    );
    const many = Array.from(
      { length: 11 },
      (_, index) => `include:s${index}.example`,
    ).join(" ");
    expect(problems(checkSpf(`v=spf1 ${many} ~all`))).toContain("11 DNS");
  });

  it("accepts every form the standard allows", () => {
    expect(
      problems(
        checkSpf(
          "v=spf1 a:example.com/24//64 mx/24 ip6:2001:db8::1/64 exists:%{i}.example.com ?include:x.example -all",
        ),
      ),
    ).toBe("");
    expect(
      readSpf("v=spf1 a mx ip4:1.2.3.4 redirect=x.example").filter(
        ({ isLookup }) => isLookup,
      ),
    ).toHaveLength(3);
  });
});

describe("mergeSpf", () => {
  it("makes one record out of two", () => {
    expect(
      mergeSpf([
        "v=spf1 include:_spf.google.com ~all",
        "v=spf1 mx ip:203.0.113.7 include:_spf.google.com include:zohomail.com -all",
      ]),
    ).toBe(
      "v=spf1 include:_spf.google.com mx ip4:203.0.113.7 include:zohomail.com ~all",
    );
  });
});

const PLAN: DmarcPlan = {
  policy: "quarantine",
  subdomains: "reject",
  unknown: "",
  reports: "dmarc@example.com, wrong",
  strictDkim: true,
  strictSpf: false,
  testing: true,
};

describe("DMARC", () => {
  it("writes a record", () => {
    expect(buildDmarc(PLAN)).toEqual({
      record:
        "v=DMARC1; p=quarantine; sp=reject; adkim=s; t=y; rua=mailto:dmarc@example.com;",
      unread: ["wrong"],
    });
    expect(problems(checkDmarc(buildDmarc(PLAN).record))).toBe("");
  });

  it("finds mistakes and retired tags", () => {
    expect(problems(checkDmarc("v=DMARC1; p=block"))).toContain("p=block");
    expect(
      problems(checkDmarc("v=DMARC1; p=reject rua=mailto:a@b.co")),
    ).toContain("semicolon");
    expect(problems(checkDmarc("v=DMARC1; rua=a@b.co"))).toContain("mailto:");
    expect(
      problems(checkDmarc("v=DMARC1; p=reject; pct=50"), "advice"),
    ).toContain("pct");
  });

  it("tells who else has to agree to reports", () => {
    const record = "v=DMARC1; p=none; rua=mailto:x@reports.example";
    expect(problems(checkDmarc(record, "shop.example"), "advice")).toContain(
      "shop.example._report._dmarc.reports.example",
    );
    expect(
      problems(checkDmarc(record, "mail.reports.example"), "advice"),
    ).not.toContain("_report");
  });
});
