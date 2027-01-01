import { describe, expect, it } from "vitest";

import { htmlToMarkdown } from "./convert";
import { DEFAULT_MARKDOWN_STYLE, type MarkdownStyle } from "./options";

/** Converts with the default style plus the given changes. */
const convert = (html: string, change: Partial<MarkdownStyle> = {}) =>
  htmlToMarkdown(html, { ...DEFAULT_MARKDOWN_STYLE, ...change });

describe("htmlToMarkdown", () => {
  it("keeps line breaks and the spacing of code", () => {
    expect(convert("<p>line one<br>line two </p><p>x</p>")).toBe(
      "line one  \nline two\n\nx",
    );
    expect(convert("<pre><code>a  \n\n\n\nb</code></pre>")).toBe(
      "```\na  \n\n\n\nb\n```",
    );
  });

  it("numbers links across a table, and keeps them short in cells", () => {
    expect(
      convert(
        '<p><a href="/a">A</a></p><table><tr><th><a href="/b">B</a></th></tr></table><p><a href="/c">C</a></p>',
        { links: "referenced" },
      ),
    ).toBe(
      "[A][1]\n\n| [B](/b) |\n| --- |\n\n[C][3]\n\n[1]: /a\n[2]: /b\n[3]: /c",
    );
  });

  it("lines up cells under a rowspan and keeps the caption and list start", () => {
    expect(
      convert(
        "<table><caption>Marks</caption><tr><th>1</th><th>2</th><th>3</th></tr><tr><td rowspan=2>a</td><td>3</td><td>4</td></tr><tr><td>5</td><td>6</td></tr></table>",
      ),
    ).toBe(
      "Marks\n\n| 1 | 2 | 3 |\n| --- | --- | --- |\n| a | 3 | 4 |\n|  | 5 | 6 |",
    );
    expect(convert("<ol start=0><li>a</li><li>b</li></ol>")).toBe("0. a\n1. b");
  });

  it("converts headings, emphasis, links, lists and code", () => {
    expect(
      convert(
        '<h1>Title</h1><p>Some <strong>bold</strong> and <em>italic</em> text with a <a href="https://example.com">link</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code class="language-js">let a = 1;</code></pre>',
      ),
    ).toBe(
      "# Title\n\nSome **bold** and _italic_ text with a [link](https://example.com).\n\n- One\n- Two\n\n```js\nlet a = 1;\n```",
    );
  });

  it("numbers ordered lists from their start and indents nested lists", () => {
    expect(
      convert(
        '<ol start="3"><li>Three<ul><li>Inner</li></ul></li><li>Four</li></ol>',
      ),
    ).toBe("3. Three\n   - Inner\n4. Four");
  });

  it("keeps lists tight when each item is a paragraph, as Google Docs writes them", () => {
    expect(convert("<ul><li><p>One</p></li><li><p>Two</p></li></ul>")).toBe(
      "- One\n- Two",
    );
  });

  it("follows the chosen style", () => {
    const markdown = convert(
      "<h2>Sub</h2><p><em>a</em> <strong>b</strong></p><ul><li>x</li></ul>",
      {
        headings: "setext",
        emphasis: "*",
        strong: "__",
        bullet: "*",
      },
    );
    expect(markdown).toBe("Sub\n---\n\n*a* __b__\n\n* x");
  });

  it("writes tables as Markdown, with alignment, escaped pipes and spans", () => {
    const markdown = convert(
      '<table><thead><tr><th>Item</th><th align="right">Price</th></tr></thead><tbody><tr><td>Tea | chai</td><td style="text-align:right">₹20</td></tr><tr><td colspan="2">Total later</td></tr></tbody></table>',
    );
    expect(markdown).toBe(
      "| Item | Price |\n| --- | ---: |\n| Tea \\| chai | ₹20 |\n| Total later |  |",
    );
  });

  it("keeps tables as HTML when asked, and reads layout tables as blocks", () => {
    expect(
      convert("<table><tr><td>a</td></tr></table>", { tables: false }),
    ).toBe("<table><tbody><tr><td>a</td></tr></tbody></table>");
    expect(
      convert(
        "<table><tr><td><table><tr><td>inner</td></tr></table><p>Text</p></td></tr></table>",
      ),
    ).not.toContain("|---");
  });

  it("converts strikethrough and task lists", () => {
    expect(
      convert(
        '<p><del>old</del> new</p><ul><li><input type="checkbox" checked> Done</li><li><input type="checkbox"> Todo</li></ul>',
      ),
    ).toBe("~~old~~ new\n\n- [x] Done\n- [ ] Todo");
  });

  it("reads text copied from Google Docs", () => {
    const html =
      '<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1"><p dir="ltr"><span style="font-weight:400;">Plain, </span><span style="font-weight:700;">bold</span><span style="font-weight:400;"> and </span><span style="font-style:italic;font-weight:400;">italic</span></p></b>';
    expect(convert(html)).toBe("Plain, **bold** and _italic_");
  });

  it("drops scripts, styles, Word leftovers and, when asked, images", () => {
    expect(
      convert(
        '<style>p{}</style><script>alert(1)</script><p class="MsoNormal">Hello<o:p></o:p></p><!--[if gte mso 9]><xml>junk</xml><![endif]--><img src="a.png" alt="A">',
      ),
    ).toBe("Hello\n\n![A](a.png)");
    expect(
      convert('<p>Hi</p><img src="a.png" alt="A">', { images: false }),
    ).toBe("Hi");
  });

  it("can write links as references", () => {
    expect(
      convert('<p><a href="https://example.com">Example</a></p>', {
        links: "referenced",
      }),
    ).toBe("[Example][1]\n\n[1]: https://example.com");
  });
});
