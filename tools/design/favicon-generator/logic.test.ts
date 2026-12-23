import { describe, expect, it } from "vitest";

import { HEAD_TAGS, iconLetters, lastEmoji, webManifest } from "./logic";

describe("text for the icon", () => {
  it("takes up to three characters as people see them", () => {
    expect(iconLetters(" T R ")).toBe("TR");
    expect(iconLetters("Tools")).toBe("Too");
    expect(iconLetters("नि")).toBe("नि");
    expect(iconLetters("  ")).toBe("");
  });

  it("takes the emoji typed last, whole", () => {
    expect(lastEmoji("🚀👩‍🚀")).toBe("👩‍🚀");
    expect(lastEmoji("🇮🇳")).toBe("🇮🇳");
    expect(lastEmoji("🍋a")).toBe("🍋");
    expect(lastEmoji("abc 12")).toBeUndefined();
  });
});

describe("files", () => {
  it("names only icons that are in the download", () => {
    const manifest = JSON.parse(webManifest('My "Site"', "#112233"));
    expect(manifest.name).toBe('My "Site"');
    expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual([
      "/icon-192.png",
      "/icon-512.png",
    ]);
    expect(HEAD_TAGS.match(/href="[^"]+"/g)).toEqual([
      'href="/favicon.ico"',
      'href="/icon-192.png"',
      'href="/apple-touch-icon.png"',
      'href="/site.webmanifest"',
    ]);
  });
});
