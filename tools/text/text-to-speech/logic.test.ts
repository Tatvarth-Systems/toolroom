import { describe, expect, it } from "vitest";

import {
  chunkText,
  languageName,
  onDeviceVoices,
  suggestLanguage,
  voiceLanguages,
  wordAt,
  type VoiceInfo,
} from "./logic";

/** Makes a voice for tests. */
const voice = (name: string, lang: string, localService = true): VoiceInfo => ({
  name,
  lang,
  localService,
  default: false,
  voiceURI: name,
});

const VOICES = [
  voice("Samantha", "en-US"),
  voice("Google हिन्दी", "hi-IN", false),
  voice("Lekha", "hi-IN"),
  voice("Rishi", "en-IN"),
  voice("Amélie", "fr-CA"),
];

describe("voices", () => {
  it("keeps only voices that run on the device", () => {
    expect(onDeviceVoices(VOICES).map((item) => item.name)).toEqual([
      "Samantha",
      "Lekha",
      "Rishi",
      "Amélie",
    ]);
  });

  it("lists languages with Hindi and Indian English first", () => {
    expect(voiceLanguages(onDeviceVoices(VOICES))).toEqual([
      { lang: "hi-IN", label: "Hindi (India)" },
      { lang: "en-IN", label: "English (India)" },
      { lang: "en-US", label: "English (United States)" },
      { lang: "fr-CA", label: "French (Canada)" },
    ]);
  });

  it("names languages, even unusual codes", () => {
    expect(languageName("en_GB")).toBe("English (United Kingdom)");
    expect(languageName("mr")).toBe("Marathi");
  });
});

describe("suggestLanguage", () => {
  const languages = ["en-US", "hi-IN", "en-IN"];

  it("picks Hindi for Devanagari text", () => {
    expect(suggestLanguage("नमस्ते दुनिया", languages, ["en-US"])).toBe("hi-IN");
  });

  it("otherwise picks the browser's language, or the first", () => {
    expect(suggestLanguage("Hello", languages, ["en-IN", "en"])).toBe("en-IN");
    expect(suggestLanguage("Hello", languages, ["de-DE"])).toBe("en-US");
    expect(suggestLanguage("नमस्ते", ["en-US"], ["en-US"])).toBe("en-US");
  });
});

describe("chunkText", () => {
  it("reads sentence by sentence, remembering where each starts", () => {
    const text = "First sentence. Second one! यह तीसरा है।";
    const chunks = chunkText(text);
    expect(chunks.map((chunk) => chunk.text.trim())).toEqual([
      "First sentence.",
      "Second one!",
      "यह तीसरा है।",
    ]);
    for (const chunk of chunks)
      expect(text.slice(chunk.start).startsWith(chunk.text)).toBe(true);
  });

  it("splits long sentences at commas, then at spaces", () => {
    const long = `${"word ".repeat(30)}, ${"more ".repeat(30)}`;
    const chunks = chunkText(long, 100);
    expect(chunks.every((chunk) => chunk.text.length <= 100)).toBe(true);
    expect(chunks.map((chunk) => chunk.text).join("")).toBe(
      long.trimEnd() + long.slice(long.trimEnd().length),
    );
    for (const chunk of chunks)
      expect(long.slice(chunk.start).startsWith(chunk.text)).toBe(true);
  });

  it("cuts a long run with no spaces at the limit", () => {
    expect(
      chunkText("x".repeat(250), 100).map((chunk) => chunk.text.length),
    ).toEqual([100, 100, 50]);
  });
});

describe("wordAt", () => {
  it("finds the word being read", () => {
    expect(wordAt("Hello there world", 6)).toEqual({ start: 6, end: 11 });
  });
});
