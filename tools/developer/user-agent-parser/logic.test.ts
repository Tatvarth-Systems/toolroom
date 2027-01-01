import { describe, expect, it } from "vitest";

import { nameAndVersion, parseAgent, readAgents } from "./logic";

/** Sums up a user agent in one line. */
const read = (text: string) => {
  const { browser, system, device, engine, bot } = parseAgent(text);
  return [
    bot ? `${bot.name} (${bot.kind})` : nameAndVersion(browser),
    nameAndVersion(system),
    device.type,
    device.model,
    engine?.name,
  ]
    .filter(Boolean)
    .join(" | ");
};
const CHROME = "(KHTML, like Gecko) Chrome/143.0.0.0";

describe("parseAgent", () => {
  it.each([
    [
      `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ${CHROME} Safari/537.36`,
      "Chrome 143.0.0.0 | Windows 10 or 11 | Computer | Blink",
    ],
    [
      `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ${CHROME} Safari/537.36 Edg/143.0.0.0`,
      "Microsoft Edge 143.0.0.0 | Windows 10 or 11 | Computer | Blink",
    ],
    [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15",
      "Safari 26.1 | macOS 10.15.7 | Computer | WebKit",
    ],
    [
      "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0",
      "Firefox 145.0 | Ubuntu Linux | Computer | Gecko",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1",
      "Safari 26.0 | iOS 18.7 | Phone | Apple iPhone | WebKit",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.7499.38 Mobile/15E148 Safari/604.1",
      "Chrome 143.0.7499.38 | iOS 18.7 | Phone | Apple iPhone | WebKit",
    ],
    [
      `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 ${CHROME} Mobile Safari/537.36`,
      "Chrome 143.0.0.0 | Android 10 | Phone | Blink",
    ],
    [
      `Mozilla/5.0 (Linux; Android 14; SM-S921B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.34 Mobile Safari/537.36 Instagram 400.0.0.1 Android`,
      "Instagram app 400.0.0.1 | Android 14 | Phone | SM-S921B | Blink",
    ],
    [
      `Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Safari/537.36`,
      "Samsung Internet 29.0 | Android 13 | Tablet | SM-X700 | Blink",
    ],
    [
      "Mozilla/5.0 (Windows NT 6.1; WOW64; Trident/7.0; rv:11.0) like Gecko",
      "Internet Explorer 11.0 | Windows 7 | Computer | Trident",
    ],
    [
      "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Googlebot (Search engine) | Android 6.0.1 | Phone | Nexus 5X | Blink",
    ],
    [
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
      "GPTBot (OpenAI) (AI crawler) | Unknown | WebKit",
    ],
    ["curl/8.7.1", "curl (Program or script) | Unknown"],
    ["FancyBot/1.0", "FancyBot (Other bot) | Unknown"],
    ["", "Unknown"],
  ])("%s", (text, expected) => {
    expect(read(text)).toBe(expected);
  });

  it("doesn't take CUBOT phones for bots", () => {
    expect(
      parseAgent(
        `Mozilla/5.0 (Linux; Android 9; CUBOT X20) AppleWebKit/537.36 ${CHROME} Mobile Safari/537.36`,
      ).bot,
    ).toBeUndefined();
    expect(
      parseAgent(
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36",
      ).engine,
    ).toEqual({ name: "Blink", version: "159.0.0.0" });
    expect(parseAgent("ExampleBot/1.0").bot?.name).toBe("ExampleBot");
  });

  it("explains fixed values", () => {
    expect(
      parseAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1",
      ).notes.join(),
    ).toContain("iOS 26 or newer");
    expect(
      parseAgent(
        `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 ${CHROME} Mobile Safari/537.36`,
      ).notes,
    ).toHaveLength(2);
  });
});

describe("readAgents", () => {
  it("reads lists and server logs", () => {
    expect(
      readAgents(
        'User-Agent: curl/8\n1.2.3.4 - - [22/Dec/2026:10:00:00 +0000] "GET / HTTP/1.1" 200 5 "https://a.example/" "curl/8"\n"wget"\n\n',
      ),
    ).toEqual([
      { agent: "curl/8", count: 2 },
      { agent: "wget", count: 1 },
    ]);
  });
});
