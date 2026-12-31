import { describe, expect, it } from "vitest";

import {
  readSiteMove,
  writePairs,
  writeRedirects,
  writeSiteMove,
  type Format,
} from "./redirect-formats";
import { readRedirects, reviewRedirects } from "./redirects";

/** Reads, reviews and writes a list in one go. */
const convert = (format: Format, text: string, site = "") =>
  writeRedirects(
    format,
    reviewRedirects(readRedirects(text, site).redirects).ready,
    301,
  );

describe("readRedirects", () => {
  it("takes any common separator", () => {
    const { redirects, issues } = readRedirects(
      [
        "old,new",
        "/a /b",
        "/a1, /b1",
        "/a2\t/b2",
        "/a3 -> /b3",
        '"/a 4","/b 4"',
        "/a5 https://new.example/b5 302",
        "old.html /new",
        'Redirect 301 "/a6" "/b6"',
        "Redirect /a7 /b7",
      ].join("\n"),
    );
    expect(issues).toEqual([]);
    expect(
      redirects.map(({ from, to, code }) => [from.pathname, to.pathname, code]),
    ).toEqual([
      ["/a", "/b", undefined],
      ["/a1", "/b1", undefined],
      ["/a2", "/b2", undefined],
      ["/a3", "/b3", undefined],
      ["/a%204", "/b%204", undefined],
      ["/a5", "/b5", 302],
      ["/old.html", "/new", undefined],
      ["/a6", "/b6", 301],
      ["/a7", "/b7", 302],
    ]);
  });

  it("names lines it can't read", () => {
    expect(
      readRedirects("/a\n# comment\nabout /b").issues.map(({ line }) => line),
    ).toEqual([1, 3]);
  });
});

describe("reviewRedirects", () => {
  it("shortens chains and drops loops", () => {
    const { ready, checks } = reviewRedirects(
      readRedirects("/a /b\n/b/ /c\n/x /y\n/y /x\n/s /s\n/t /t/").redirects,
    );
    expect(writePairs(ready)).toBe("/a\t/c\n/b/\t/c\n/t\t/t/");
    expect(checks.some(({ text }) => text.includes("circles"))).toBe(true);
  });

  it("keeps the first of two contradicting lines", () => {
    const { ready } = reviewRedirects(readRedirects("/a /b\n/a /c").redirects);
    expect(writePairs(ready)).toBe("/a\t/b");
  });

  it("warns when many pages lead home", () => {
    const { checks } = reviewRedirects(
      readRedirects("/a /\n/b /\n/c /").redirects,
    );
    expect(checks[0].text).toContain("home page");
  });
});

describe("writeRedirects", () => {
  it("writes exact Apache rules and escapes them", () => {
    const { text } = convert(
      "apache",
      "/a.b(c)\t/caf%C3%A9?x=1\n/page.php?id=5 /five\nhttps://old.example/z https://new.example/z",
    );
    expect(text).toContain(
      'RewriteRule "^a\\.b\\(c\\)/?$" "/caf\\%C3\\%A9?x=1" [R=301,L,NE]',
    );
    expect(text).toContain(
      'RewriteCond %{QUERY_STRING} "^id=5$"\nRewriteRule "^page\\.php$" "/five" [R=301,L,NE,QSD]',
    );
    expect(text).toContain(
      'RewriteCond %{HTTP_HOST} "^(www\\.)?old\\.example$" [NC]',
    );
  });

  it("writes Nginx locations and conditions", () => {
    const { text } = convert("nginx", "/a /b\n/x%20y /z$1\n/p?id=1 /q");
    expect(text).toContain("location = /a { return 301 /b$is_args$args; }");
    expect(text).toContain("location = /a/ {");
    expect(text).toContain(
      'location = "/x y" { return 301 /z%241$is_args$args; }',
    );
    expect(text).toContain("if ($request_uri = /p?id=1) {\n  return 301 /q;");
  });

  it("leaves out what a format can't do", () => {
    const { text, left } = convert("redirects-file", "/a /b\n/p?id=1 /q");
    expect(text).toBe("/a /b 301\n/a/ /b 301\n");
    expect(left).toHaveLength(1);
    expect(convert("cloudflare-bulk", "/a /b").left).toHaveLength(1);
    expect(convert("cloudflare-bulk", "/a /b", "https://x.example").text).toBe(
      "https://x.example/a,https://x.example/b,301,TRUE\nhttps://x.example/a/,https://x.example/b,301,TRUE\n",
    );
  });

  it("writes valid JavaScript for Next.js and avoids its loops", () => {
    const { text, left } = convert(
      "next",
      "/a(b)/ /c\n/p?id=1 /q\n/About /about",
    );
    const config = new Function(`return {${text}}`)() as {
      redirects: () => Promise<unknown[]>;
    };
    expect(left).toHaveLength(1);
    return expect(config.redirects()).resolves.toEqual([
      { source: "/a\\(b\\)", destination: "/c", permanent: true },
      {
        source: "/p",
        has: [{ type: "query", key: "id", value: "1" }],
        destination: "/q",
        permanent: true,
      },
    ]);
  });
});

describe("rules that would get in each other's way", () => {
  it("puts an address with a query before the bare one", () => {
    const list = "/p.php /shop\n/p.php?id=12 /shop/kettle";
    for (const format of ["apache", "next"] as const) {
      const { text } = convert(format, list);
      expect(text.indexOf("kettle")).toBeGreaterThan(0);
      expect(text.indexOf("kettle")).toBeLessThan(text.lastIndexOf("/shop"));
    }
  });

  it("leaves out a second domain with the same path", () => {
    const list =
      "https://old1.com/a https://new.com/x\nhttps://old2.com/a https://new.com/y";
    for (const format of ["redirects-file", "shopify"] as const) {
      const { text, left } = convert(format, list);
      expect(text).not.toContain("https://new.com/y");
      expect(left).toHaveLength(1);
    }
  });

  it("knows what a port does", () => {
    const list = "https://old.com:8080/a https://new.com/x";
    expect(convert("next", list).text).not.toContain("8080");
    expect(convert("cloudflare-bulk", list).left).toHaveLength(1);
  });
});

describe("writeSiteMove", () => {
  const move = readSiteMove("example.com", "old.example", true)!;

  it("finds every host", () => {
    expect(move.hosts).toEqual([
      "old.example",
      "www.old.example",
      "www.example.com",
    ]);
  });

  it("writes one hop to the final address", () => {
    expect(writeSiteMove("apache", move, 301)).toBe(
      'RewriteEngine On\nRewriteCond %{HTTPS} off [OR]\nRewriteCond %{HTTP_HOST} "^(old\\.example|www\\.old\\.example|www\\.example\\.com)$" [NC]\nRewriteRule ^ "https://example.com%{REQUEST_URI}" [R=301,L]\n',
    );
    expect(writeSiteMove("shopify", move, 301)).toBeUndefined();
  });
});
