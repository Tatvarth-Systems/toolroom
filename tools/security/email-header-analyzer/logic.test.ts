import { describe, expect, it } from "vitest";

import { worst } from "../_kit/findings";
import {
  decodeWords,
  formatDelay,
  readEmail,
  readHeaders,
  readMailbox,
} from "./logic";
import { SAMPLE } from "./sample";

/** Builds the headers of a mail from a sender with a result line. */
const mail = (from: string, results: string, more = "") =>
  readEmail(
    `Authentication-Results: ${results}\nFrom: ${from}\n${more}Subject: Hi`,
  )!;

/** Lists the titles of what was found. */
const titles = (report: ReturnType<typeof mail>) =>
  report.findings.map(({ title }) => title);

it("reads the sample", () => {
  const report = readEmail(SAMPLE)!;
  expect(report.subject).toBe("Your account will be blocked today");
  expect(report.checkedBy).toBe("mx.mail.example");
  expect(report.checks).toEqual([
    { method: "SPF", result: "pass", domain: "bulk-sender.example" },
    { method: "DKIM", result: "pass", domain: "bulk-sender.example" },
    { method: "DMARC", result: "fail", domain: "kyc-desk.example" },
  ]);
  expect(report.hops.map(({ from, ip, delay }) => [from, ip, delay])).toEqual([
    ["laptop", "198.51.100.9", undefined],
    ["out7.bulk-sender.example", "203.0.113.24", 141],
    ["", "", 1],
  ]);
  expect(titles(report)).toEqual([
    "The sender address may be forged",
    "Calls itself SBI, but writes from kyc-desk.example",
    "Your answer would go to fast-answer.example",
    "Sent through bulk-sender.example",
  ]);
});

describe("findings", () => {
  it("finds nothing wrong with confirmed mail", () => {
    const report = mail(
      "SBI <no-reply@alerts.sbi.bank.in>",
      "mx.a.example; dmarc=pass header.from=alerts.sbi.bank.in",
    );
    expect(worst(report.findings)).toBeUndefined();
  });

  it("reads Outlook results, which don't name the server", () => {
    const { checks } = mail(
      "a@shop.example",
      "spf=pass (sender IP is 203.0.113.9)\n smtp.mailfrom=shop.example; dkim=pass (signature was verified)\n header.d=shop.example;dmarc=bestguesspass action=none\n header.from=shop.example;compauth=pass reason=109",
    );
    expect(checks.map(({ result }) => result)).toEqual([
      "pass",
      "pass",
      "bestguesspass",
    ]);
  });

  it("ignores results that the sender made up", () => {
    const report = mail(
      "a@shop.example",
      "mx.a.example; spf=fail smtp.mailfrom=x.example",
      "Authentication-Results: evil.example; dmarc=pass header.from=shop.example\n",
    );
    expect(report.checks[2].result).toBe("missing");
    expect(titles(report)).toContain("Not confirmed for shop.example");
  });

  it("sees an address in the name and a second From line", () => {
    const report = mail(
      '"help@paypal.com" <x@y.example>',
      "mx.a.example; dmarc=pass",
      "From: b@c.example\n",
    );
    expect(titles(report)).toContain("The name shows a different address");
    expect(titles(report)).toContain("More than one From line");
  });

  it("says when nothing was checked", () => {
    expect(titles(readEmail("From: a@b.example\nSubject: x")!)).toEqual([
      "The sender wasn't checked",
    ]);
  });
});

it("reads headers up to the text of the mail", () => {
  expect(
    readHeaders("Original Message\n\nA: 1\n 2\nB: 3\nC: 4\n\nD: 5"),
  ).toEqual([
    { name: "A", value: "1 2" },
    { name: "B", value: "3" },
    { name: "C", value: "4" },
  ]);
  expect(readEmail("just some text")).toBeUndefined();
  expect(readEmail("")).toBeUndefined();
});

it("decodes names and words", () => {
  expect(decodeWords("=?utf-8?Q?Caf=C3=A9_?= =?UTF-8?B?4KSo4KSu?=")).toBe(
    "Café नम",
  );
  expect(decodeWords("=?x-none?B?AAAA?=")).toBe("=?x-none?B?AAAA?=");
  expect(readMailbox('"Rao, Asha" <Asha@Mail.example>')).toEqual({
    name: "Rao, Asha",
    address: "asha@mail.example",
    domain: "mail.example",
  });
});

it("writes delays", () => {
  expect([5, 125, 7260].map(formatDelay)).toEqual([
    "5 s",
    "2 min 5 s",
    "2 h 1 min",
  ]);
});
