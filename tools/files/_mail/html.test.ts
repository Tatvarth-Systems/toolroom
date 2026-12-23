import { describe, expect, it } from "vitest";

import { cleanCss, isMisleading, textToHtml } from "./html";
import { isInText, isRisky, mailStem } from "./list";
import { sampleMail } from "./sample";

describe("isMisleading", () => {
  it.each([
    ["www.mybank.com", "https://evil.example.net/login", true],
    ["https://mybank.com/a", "https://mybank.com.evil.net/", true],
    ["shop.co.in", "https://other.co.in/", true],
    ["mybank.com", "https://online.mybank.com/x", false],
    ["Click here", "https://evil.example.net/", false],
    ["plan.txt and more", "https://example.net/", false],
    ["mybank.com", "mailto:a@b.com", false],
  ])("%s → %s: %s", (text, address, expected) => {
    expect(isMisleading(text, address)).toBe(expected);
  });
});

describe("cleanCss", () => {
  it("takes out everything from the internet", () => {
    let count = 0;
    const css = cleanCss(
      `@import url(https://a.b/c.css);a{background:url( "https://a.b/x.png" )}b{background:url(cid:p1)}c{background:url(data:image/png;base64,AA)}d{background:url(//a.b/y)}`,
      () => {
        count += 1;
      },
      (id) => (id === "p1" ? "data:image/png;base64,BB" : undefined),
    );
    expect(count).toBe(3);
    expect(css).toBe(
      'a{background:none}b{background:url("data:image/png;base64,BB")}c{background:url("data:image/png;base64,AA")}d{background:none}',
    );
  });
});

describe("helpers", () => {
  it("write text and names safely", () => {
    expect(textToHtml('<b a="1">&')).toContain(
      "&lt;b a=&quot;1&quot;&gt;&amp;",
    );
    expect(mailStem("Re: a/b", Date.UTC(2026, 10, 2, 12))).toMatch(
      /^2026-11-02 Re_ a_b$/,
    );
    expect(mailStem(" ")).toBe("No subject");
    expect(["a.exe", "a.html", "a.pdf"].map(isRisky)).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("tell pictures of the text from attachments", () => {
    const mail = sampleMail(new Blob());
    expect(mail.attachments.map((one) => isInText(mail, one))).toEqual([
      true,
      false,
      false,
    ]);
  });
});
