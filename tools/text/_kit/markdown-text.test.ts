import { describe, expect, it } from "vitest";

import {
  fileNameFor,
  firstHeading,
  headingSlug,
  htmlDocument,
} from "./markdown-text";

describe("headingSlug", () => {
  it("makes GitHub-style anchors and numbers repeats", () => {
    const seen = new Map<string, number>();
    expect(headingSlug("Getting Started!", seen)).toBe("getting-started");
    expect(headingSlug("Getting Started", seen)).toBe("getting-started-1");
    for (const [heading, slug] of [
      ["foo", "foo"],
      ["foo", "foo-1"],
      ["foo-1", "foo-1-1"],
      ["foo", "foo-2"],
    ])
      expect(headingSlug(heading, seen)).toBe(slug);
    expect(headingSlug("API_v2 — notes", seen)).toBe("api_v2--notes");
  });
});

describe("firstHeading", () => {
  it("finds the first top-level heading without its formatting", () => {
    expect(firstHeading("Intro\n\n## Sub\n\n# Release **notes** #\n")).toBe(
      "Release notes",
    );
    expect(firstHeading("## Only a subheading")).toBe("Only a subheading");
    expect(firstHeading("```bash\n# install\n```\n\nGuide\n=====")).toBe(
      "Guide",
    );
    expect(firstHeading("no heading\n\n---\n\n- a\n---")).toBeUndefined();
  });
});

describe("htmlDocument", () => {
  it("wraps a fragment in a page with an escaped title", () => {
    const page = htmlDocument("<p>Hi</p>", "Q&A <draft>");
    expect(page.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(page).toContain("<title>Q&amp;A &lt;draft&gt;</title>");
    expect(page).toContain("<body>\n<p>Hi</p>\n</body>");
  });
});

describe("fileNameFor", () => {
  it("makes a file name from a title", () => {
    expect(fileNameFor("Release notes: v2.1!", "document")).toBe(
      "release-notes-v2-1",
    );
    expect(fileNameFor(undefined, "document")).toBe("document");
    expect(fileNameFor("!!!", "document")).toBe("document");
  });
});
