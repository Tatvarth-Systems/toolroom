import { describe, expect, it } from "vitest";

import {
  htmlText,
  renderMarkdown,
  sanitizeHtml,
  sanitizeWithReport,
  type MarkdownOptions,
} from "./markdown";

const OPTIONS: MarkdownOptions = { breaks: false, headingIds: true };

/** Renders with the defaults plus the given changes. */
const render = (markdown: string, change: Partial<MarkdownOptions> = {}) =>
  renderMarkdown(markdown, { ...OPTIONS, ...change });

describe("footnotes", () => {
  it("stay as they are typed, and links with addresses below still work", () => {
    const html = renderMarkdown(
      "B[^1] and [a]\n\n[^1]: note\n\n[a]: https://example.com",
      { breaks: false, headingIds: false },
    );
    expect(html).toContain("B[^1]");
    expect(html).toContain("[^1]: note");
    expect(html).toContain('<a href="https://example.com">a</a>');
  });
});

describe("renderMarkdown", () => {
  it("renders GitHub flavoured Markdown", () => {
    const html = render(
      "| Name | Qty |\n| --- | ---: |\n| Tea | 2 |\n\n- [x] Done\n- [ ] Todo\n\n~~old~~ https://example.com",
    );
    expect(html).toContain("<table>");
    expect(html).toContain('<td align="right">2</td>');
    expect(html).toMatch(
      /<input checked="" disabled="" type="checkbox"[^>]*> Done/,
    );
    expect(html).toContain("<del>old</del>");
    expect(html).toContain(
      '<a href="https://example.com">https://example.com</a>',
    );
  });

  it("gives headings GitHub-style IDs, numbering repeats", () => {
    const html = render(
      "# Getting started!\n\n## Setup & *install*\n\n## Setup & install\n\n## सेटअप",
    );
    expect(html).toContain('<h1 id="getting-started">Getting started!</h1>');
    expect(html).toContain(
      '<h2 id="setup--install">Setup &amp; <em>install</em></h2>',
    );
    expect(html).toContain('<h2 id="setup--install-1">');
    expect(html).toContain('<h2 id="सेटअप">');
  });

  it("leaves heading IDs out, or prefixes them", () => {
    expect(render("# Hi", { headingIds: false })).toBe("<h1>Hi</h1>\n");
    expect(render("# Hi", { idPrefix: "preview-" })).toContain(
      'id="preview-hi"',
    );
  });

  it("turns single line breaks into <br> only when asked", () => {
    expect(render("one\ntwo")).toBe("<p>one\ntwo</p>\n");
    expect(render("one\ntwo", { breaks: true })).toBe("<p>one<br>two</p>\n");
  });
});

describe("sanitizeHtml", () => {
  it("keeps the IDs of headings called Links or Title", () => {
    const html = '<h2 id="links">Links</h2>\n<h2 id="title">Title</h2>';
    expect(sanitizeWithReport(html)).toEqual({ html, removed: [] });
    expect(sanitizeHtml('<h2 id="a" onclick="x()">A</h2>')).toBe(
      '<h2 id="a">A</h2>',
    );
    expect(sanitizeHtml('<img id="cookie">')).toBe("<img>");
  });

  it("removes scripts, handlers, javascript: links, frames and style blocks", () => {
    const html = sanitizeHtml(
      '<p onclick="x()">Hi<script>alert(1)</script></p><img src="x" onerror="alert(1)"><a href="javascript:alert(1)">a</a><iframe src="https://example.com"></iframe><style>body{display:none}</style>',
    );
    expect(html).toBe('<p>Hi</p><img src="x"><a>a</a>');
  });

  it("keeps harmless HTML written into Markdown", () => {
    const html =
      "<details><summary>More</summary><p>Press <kbd>Ctrl</kbd>, x<sup>2</sup></p></details>";
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("keeps ordinary Markdown output, task boxes and IDs included", () => {
    const html = render(
      "## Plan\n\n- [x] Done\n\n| a |\n| - |\n| b |\n\n```js\nlet a = 1;\n```",
    );
    expect(sanitizeHtml(html)).toBe(html);
  });
});

describe("sanitizeWithReport", () => {
  it("lists what was removed, and nothing for safe HTML", () => {
    expect(
      sanitizeWithReport(
        '<p onclick="x()">Hi</p><script>1</script><a href="javascript:x()">a</a>',
      ).removed.sort(),
    ).toEqual(["onclick", "script", "unsafe link"]);
    expect(
      sanitizeWithReport(render("It's *fine*\n\n- [x] done")).removed,
    ).toEqual([]);
  });
});

describe("htmlText", () => {
  it("reads the visible text", () => {
    expect(htmlText("<p>Fish &amp; chips <b>today</b></p>")).toBe(
      "Fish & chips today",
    );
  });
});
