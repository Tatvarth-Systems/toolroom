import { describe, expect, it } from "vitest";

import { cleanMail } from "./clean-html";

/** Cleans HTML with one picture that belongs to the email. */
const clean = (html: string) =>
  cleanMail(html, new Map([["p@1", "data:image/png;base64,AA"]]), [
    ["Subject", "<b>x</b>"],
  ]);
/** Gives the page without the parts that this site adds. */
const body = (html: string) =>
  clean(html).page.replace(/<head>[^]*<\/head>/, "");

describe("cleanMail", () => {
  it("takes out scripts, forms and handlers", () => {
    const page = body(
      `<script>x()</script><form action="https://a.b"><input name="password"></form><p onclick="x()">Hi</p><iframe src="https://a.b"></iframe><a href="javascript:x()">y</a><meta http-equiv="refresh" content="0;url=https://a.b"><base href="https://a.b"><object data="x"></object><svg><script>1</script></svg>`,
    );
    expect(page).not.toMatch(
      /script|form|input|onclick|iframe|refresh|<base|object|a\.b/,
    );
    expect(page).toContain("<p>Hi</p>");
  });

  it("loads nothing from the internet, and counts it", () => {
    const { page, blocked } = clean(
      `<head><style>@import "https://a.b/c.css"; p{background:url(https://a.b/1.png)}</style><link rel="stylesheet" href="https://a.b/x.css"></head><body background="https://a.b/2.png"><img src="https://a.b/3.gif" srcset="https://a.b/4.gif 2x"><img src="//a.b/5.gif"><td style="background-image:url('http://a.b/6.png')">x</td><div style="background:url(&quot;https://a.b/7.png&quot;)">y</div></body>`,
    );
    expect(page).not.toContain("a.b");
    expect(blocked).toBeGreaterThanOrEqual(6);
  });

  it("shows pictures that came with the email", () => {
    const { page, blocked } = clean(
      `<img src="cid:p@1"><img src="cid:p%401"><img src="cid:other"><img src="data:image/gif;base64,CC">`,
    );
    expect(page.match(/data:image\/png;base64,AA/g)).toHaveLength(2);
    expect(page).toContain("data:image/gif;base64,CC");
    expect(page).not.toContain("cid:");
    expect(blocked).toBe(0);
  });

  it("opens links apart and finds misleading ones", () => {
    const { page, misleading } = clean(
      `<a href="https://evil.example/x">www.bank.com</a><a href="https://bank.com/">bank.com</a><a href="#top">Top</a><a href="/local">Local</a>`,
    );
    expect(misleading).toEqual([
      { text: "www.bank.com", address: "https://evil.example/x" },
    ]);
    expect(page.match(/noopener noreferrer/g)).toHaveLength(2);
    expect(page).toContain('href="#top"');
    expect(page).not.toContain("/local");
  });

  it("forbids everything in the page itself, before any content", () => {
    const { page } = clean("<title>x</title><p>Hi</p>");
    const policy = page.indexOf("Content-Security-Policy");
    expect(policy).toBeGreaterThan(0);
    expect(policy).toBeLessThan(page.indexOf("Hi"));
    expect(page).toContain("&lt;b&gt;x&lt;/b&gt;");
  });
});
