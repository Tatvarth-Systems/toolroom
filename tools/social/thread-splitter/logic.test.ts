import { describe, expect, it } from "vitest";

import { countFor } from "../_kit/count";
import { splitThread } from "./logic";

const TEXT = Array.from(
  { length: 30 },
  (_, i) => `This is sentence number ${i + 1} of a long story.`,
).join(" ");

describe("splitThread", () => {
  it("ends posts at sentences and stays below the limit, numbers included", () => {
    const posts = splitThread(TEXT, { place: "x", label: "end" });
    expect(posts.length).toBeGreaterThan(3);
    for (const { text, characters } of posts) {
      expect(characters).toBeLessThanOrEqual(280);
      expect(characters).toBe(countFor(text, "x"));
      expect(text).toMatch(/story\. \(\d+\/\d+\)$/);
    }
  });

  it("counts a long link as 23 on X and never cuts it", () => {
    const link = `https://example.com/${"a".repeat(400)}`;
    const [post, ...more] = splitThread(`Read this: ${link}`, {
      place: "x",
      label: "none",
    });
    expect(more).toEqual([]);
    expect(post.characters).toBe(11 + 23);
  });

  it("starts a new post at a line of dashes", () => {
    const posts = splitThread("Hook\n---\nRest", {
      place: "threads",
      label: "none",
    });
    expect(posts.map(({ text }) => text)).toEqual(["Hook", "Rest"]);
  });

  it("prefers the end of a paragraph", () => {
    const text = `${"a".repeat(200)}\n\n${"Short one. ".repeat(12)}`;
    expect(splitThread(text, { place: "x", label: "none" })[0].text).toBe(
      "a".repeat(200),
    );
  });

  it("loses no words", () => {
    const posts = splitThread(TEXT, { place: "bluesky", label: "none" });
    expect(posts.map(({ text }) => text).join(" ")).toBe(TEXT);
  });
});
