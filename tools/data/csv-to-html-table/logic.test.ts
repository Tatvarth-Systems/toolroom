import { describe, expect, it } from "vitest";

import { csvToHtmlTable, escapeHtml, type HtmlTableOptions } from "./logic";

const options: HtmlTableOptions = {
  hasHeader: true,
  caption: "",
  className: "",
  inlineStyles: false,
  alignNumbers: false,
  pretty: true,
};

/** Converts with option overrides and returns the HTML. */
const convert = (text: string, overrides: Partial<HtmlTableOptions> = {}) =>
  csvToHtmlTable(text, { ...options, ...overrides })?.output;

describe("csvToHtmlTable", () => {
  it("writes an indented table with a header", () => {
    expect(convert("a,b\n1,2")).toBe(
      [
        "<table>",
        "  <thead>",
        "    <tr>",
        '      <th scope="col">a</th>',
        '      <th scope="col">b</th>',
        "    </tr>",
        "  </thead>",
        "  <tbody>",
        "    <tr>",
        "      <td>1</td>",
        "      <td>2</td>",
        "    </tr>",
        "  </tbody>",
        "</table>",
      ].join("\n"),
    );
  });

  it("escapes markup in cells, captions and class names", () => {
    const html = convert('x\n"<b>Tom & ""Jerry""</b>"', {
      caption: "<script>",
      className: 'a" onclick="x',
      pretty: false,
    });
    expect(html).toContain(
      "<td>&lt;b&gt;Tom &amp; &quot;Jerry&quot;&lt;/b&gt;</td>",
    );
    expect(html).toContain("<caption>&lt;script&gt;</caption>");
    expect(html).toContain('<table class="a&quot; onclick=&quot;x">');
  });

  it("writes one line, line breaks as <br>, and no thead without a header", () => {
    expect(convert('"a\nb"', { hasHeader: false, pretty: false })).toBe(
      "<table><tbody><tr><td>a<br>b</td></tr></tbody></table>",
    );
  });

  it("adds inline styles and right-aligns number columns", () => {
    const html =
      convert("item,qty\nPen,12", { inlineStyles: true, alignNumbers: true }) ??
      "";
    expect(html).toContain('<table style="border-collapse: collapse;');
    expect(html).toMatch(
      /<td style="border: 1px solid #d0d7de; padding: 6px 10px; text-align: right;">12<\/td>/,
    );
    expect(convert("item,qty\nPen,12", { alignNumbers: true })).toContain(
      '<td style="text-align: right;">12</td>',
    );
  });

  it("returns null for empty input", () => {
    expect(csvToHtmlTable("", options)).toBeNull();
  });
});

describe("escapeHtml", () => {
  it("escapes the five special characters", () => {
    expect(escapeHtml(`<>&"'`)).toBe("&lt;&gt;&amp;&quot;&#39;");
  });
});
