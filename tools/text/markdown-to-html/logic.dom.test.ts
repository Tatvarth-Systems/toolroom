import { describe, expect, it } from "vitest";

import { markdownToHtml } from "./logic";
import {
  DEFAULT_HTML_OPTIONS,
  PREVIEW_ID_PREFIX,
  type HtmlOptions,
} from "./options";

/** Converts with the defaults plus the given changes. */
const convert = (markdown: string, change: Partial<HtmlOptions> = {}) =>
  markdownToHtml(markdown, { ...DEFAULT_HTML_OPTIONS, ...change });

describe("markdownToHtml", () => {
  it("converts Markdown to an HTML fragment", () => {
    expect(convert("# Hello\n\nSome **bold** text.").html).toBe(
      '<h1 id="hello">Hello</h1>\n<p>Some <strong>bold</strong> text.</p>\n',
    );
  });

  it("removes unsafe HTML, or keeps it when asked, and reports it either way", () => {
    const markdown =
      'Hi <img src="x" onerror="alert(1)"><script>alert(2)</script>';
    const clean = convert(markdown);
    expect(clean.html).not.toMatch(/onerror|script/);
    expect(clean.unsafe.sort()).toEqual(["onerror", "script"]);
    const kept = convert(markdown, { sanitize: false });
    expect(kept.html).toContain("<script>alert(2)</script>");
    expect(kept.preview).not.toContain("script");
  });

  it("makes a full page titled from the first heading", () => {
    const page = convert("# Release notes\n\nText", { fullPage: true }).html;
    expect(page).toContain("<title>Release notes</title>");
    expect(page).toContain('<h1 id="release-notes">Release notes</h1>');
  });

  it("prefixes heading IDs in the preview only", () => {
    const result = convert("## Setup");
    expect(result.html).toContain('id="setup"');
    expect(result.preview).toContain(`id="${PREVIEW_ID_PREFIX}setup"`);
  });

  it("returns nothing for blank input", () => {
    expect(convert("  \n")).toEqual({ html: "", preview: "", unsafe: [] });
  });
});
