import { describe, expect, it } from "vitest";

import {
  checkRobots,
  matchesPath,
  pathOf,
  readRobots,
  testPath,
  writeRobots,
  type Plan,
} from "./logic";

const PLAN: Plan = {
  access: "all",
  blocked: "",
  allowed: "",
  bots: [],
  sitemaps: "",
};

/** Google's published examples of path matching: rule, paths that match, paths that don't. */
const EXAMPLES: [string, string[], string[]][] = [
  ["/", ["/", "/a", "/a/b?c"], []],
  ["/*", ["/", "/a"], []],
  ["/$", ["/"], ["/a"]],
  [
    "/fish",
    [
      "/fish",
      "/fish.html",
      "/fish/salmon.html",
      "/fishheads",
      "/fishheads/yummy.html",
      "/fish.php?id=anything",
    ],
    ["/Fish.asp", "/catfish", "/?id=fish", "/desert/fish"],
  ],
  ["/fish*", ["/fish", "/fishheads/yummy.html"], ["/Fish.asp", "/catfish"]],
  [
    "/fish/",
    ["/fish/", "/fish/?id=anything", "/fish/salmon.htm"],
    ["/fish", "/fish.html", "/animals/fish/", "/Fish/Salmon.asp"],
  ],
  [
    "/*.php",
    [
      "/index.php",
      "/filename.php",
      "/folder/filename.php",
      "/folder/filename.php?parameters",
      "/folder/any.php.file.html",
      "/filename.php/",
    ],
    ["/", "/windows.PHP"],
  ],
  [
    "/*.php$",
    ["/filename.php", "/folder/filename.php"],
    [
      "/filename.php?parameters",
      "/filename.php/",
      "/filename.php5",
      "/windows.PHP",
    ],
  ],
  [
    "/fish*.php",
    ["/fish.php", "/fishheads/catfish.php?parameters"],
    ["/Fish.PHP"],
  ],
];

/** Google's published examples of which rule wins: path, allow, disallow, allowed. */
const WINNERS: [string, string, string, boolean][] = [
  ["/page", "/p", "/", true],
  ["/folder/page", "/folder", "/folder", true],
  ["/page.htm", "/page", "/*.htm", false],
  ["/page.php5", "/page", "/*.ph", true],
  ["/", "/$", "/", true],
  ["/page.htm", "/$", "/", false],
];

describe("matchesPath", () => {
  it.each(EXAMPLES)("follows Google's example for %s", (rule, yes, no) => {
    expect(yes.filter((path) => !matchesPath(rule, path))).toEqual([]);
    expect(no.filter((path) => matchesPath(rule, path))).toEqual([]);
  });

  it("treats encoded and plain letters alike", () => {
    expect(matchesPath("/चाय", "/%e0%a4%9a%E0%A4%BE%E0%A4%AF")).toBe(true);
    expect(matchesPath("/%61bc", "/abc")).toBe(true);
    // An encoded slash isn't a slash.
    expect(matchesPath("/a/b", "/a%2Fb")).toBe(false);
  });

  it("doesn't let the end overlap an earlier piece", () => {
    expect(matchesPath("/*ab*b$", "/ab")).toBe(false);
    expect(matchesPath("/*ab*b$", "/abb")).toBe(true);
  });

  it("stays fast with many stars", () => {
    const started = performance.now();
    matchesPath(`/${"*a".repeat(200)}b`, `/${"a".repeat(5000)}`);
    expect(performance.now() - started).toBeLessThan(200);
  });
});

describe("testPath", () => {
  it.each(WINNERS)(
    "for %s with allow %s and disallow %s gives %s",
    (path, allow, disallow, allowed) => {
      const file = readRobots(
        `User-agent: *\nAllow: ${allow}\nDisallow: ${disallow}`,
      );
      expect(testPath(file, "Googlebot", path).allowed).toBe(allowed);
    },
  );

  it("uses only the most specific group and merges repeated ones", () => {
    const file = readRobots(
      "user-agent: googlebot-news\ndisallow: /fish\n\nuser-agent: *\ndisallow: /carrots\n\nuser-agent: Googlebot-News/2\ndisallow: /shrimp",
    );
    expect(testPath(file, "Googlebot-News", "/fish").allowed).toBe(false);
    expect(testPath(file, "Googlebot-News", "/shrimp").allowed).toBe(false);
    expect(testPath(file, "Googlebot-News", "/carrots").allowed).toBe(true);
    expect(testPath(file, "Googlebot", "/carrots")).toMatchObject({
      allowed: false,
      agent: "*",
    });
  });

  it("lets picture crawlers fall back to Googlebot", () => {
    const file = readRobots("User-agent: Googlebot\nDisallow: /private");
    expect(testPath(file, "Googlebot-Image", "/private/a").allowed).toBe(false);
    expect(testPath(file, "Bingbot", "/private/a").allowed).toBe(true);
  });

  it("allows everything without rules, and robots.txt always", () => {
    expect(testPath(readRobots(""), "*", "/a").allowed).toBe(true);
    const closed = readRobots("User-agent: *\nDisallow: /");
    expect(testPath(closed, "*", "/robots.txt").allowed).toBe(true);
  });
});

describe("rules in other scripts and whole addresses", () => {
  it("compares rules by their encoded length", () => {
    const file = readRobots("User-agent: *\nDisallow: /चाय\nAllow: /*.html");
    expect(testPath(file, "Googlebot", "/चाय/a.html").allowed).toBe(false);
  });
  it("takes the path of a pasted address", () => {
    const text = writeRobots({
      access: "all",
      blocked: "https://example.com/cart\ncheckout",
      allowed: "",
      bots: [],
      sitemaps: "",
    });
    expect(text).toContain("Disallow: /cart\nDisallow: /checkout");
  });
});

describe("readRobots", () => {
  it("shares rules between names in a row, also across a sitemap line", () => {
    const { groups, sitemaps } = readRobots(
      "User-agent: a\nSitemap: https://example.com/s.xml\nUser-agent: b # note\nDisallow: /x",
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].agents).toEqual(["a", "b"]);
    expect(sitemaps).toEqual(["https://example.com/s.xml"]);
  });

  it("starts a new group after an empty rule", () => {
    const { groups } = readRobots(
      "User-agent: a\nDisallow:\nUser-agent: b\nDisallow: /",
    );
    expect(groups.map(({ agents }) => agents)).toEqual([["a"], ["b"]]);
  });

  it("explains lines without effect", () => {
    const { issues } = readRobots(
      "Disallow: /a\nhello\nUser-agent: *\nDisallow: private\nNoindex: /b\nCrawl-delay: 5\nSitemap: /sitemap.xml",
    );
    expect(issues.map(({ line }) => line)).toEqual([1, 2, 4, 5, 6, 7]);
  });
});

describe("checkRobots", () => {
  /** Runs the checks on a file. */
  const check = (text: string) => checkRobots(text, readRobots(text));

  it("warns when the whole site is closed", () => {
    expect(check("User-agent: *\nDisallow: /")[0].level).toBe("missing");
  });

  it("warns about blocked style sheets", () => {
    expect(check("User-agent: *\nDisallow: /*.css$")[0].text).toMatch(
      /Style sheets/,
    );
  });

  it("is content with a clean file", () => {
    expect(
      check("User-agent: *\nDisallow:\nSitemap: https://example.com/s.xml"),
    ).toEqual([{ level: "good", text: "Every line can be read." }]);
  });
});

describe("pathOf", () => {
  it("takes addresses and paths", () => {
    expect(pathOf("https://example.com/a?b=1#c")).toBe("/a?b=1");
    expect(pathOf("example.com")).toBe("/");
    expect(pathOf("/a#b")).toBe("/a");
    expect(pathOf("hello")).toBeUndefined();
  });
});

describe("writeRobots", () => {
  it("allows everything by default", () => {
    expect(writeRobots(PLAN)).toBe("User-agent: *\nDisallow:\n");
  });

  it("writes a file that does what was chosen", () => {
    const text = writeRobots({
      access: "all",
      blocked: "admin\n/cart",
      allowed: "/admin/help",
      bots: ["GPTBot", "CCBot"],
      sitemaps: "https://example.com/sitemap.xml",
    });
    const file = readRobots(text);
    expect(file.issues).toEqual([]);
    expect(testPath(file, "Googlebot", "/admin").allowed).toBe(false);
    expect(testPath(file, "Googlebot", "/admin/help").allowed).toBe(true);
    expect(testPath(file, "GPTBot", "/").allowed).toBe(false);
    expect(testPath(file, "Googlebot", "/").allowed).toBe(true);
    expect(file.sitemaps).toHaveLength(1);
  });

  it("closes a test site without naming single crawlers", () => {
    expect(writeRobots({ ...PLAN, access: "none", bots: ["GPTBot"] })).toBe(
      "User-agent: *\nDisallow: /\n",
    );
  });
});
