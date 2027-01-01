import { describe, expect, it } from "vitest";

import { htmlToText, type HtmlTextOptions } from "./logic";

const TEXT: HtmlTextOptions = { links: "text", imageText: true };

describe("htmlToText", () => {
  it("keeps cells with paragraphs in their columns, and where a list starts", () => {
    expect(
      htmlToText(
        "<table><tr><td><p>A</p></td><td><p>B</p><p>b</p></td></tr><tr><td><p>C</p></td><td>D<br>d</td></tr></table>",
        TEXT,
      ),
    ).toBe("A\tB b\nC\tD d");
    expect(
      htmlToText("<table><tr><td><p>A</p><p>B</p></td></tr></table>", TEXT),
    ).toBe("A\n\nB");
    expect(htmlToText("<ol start=5><li>a</li><li>b</li></ol>", TEXT)).toBe(
      "5. a\n6. b",
    );
  });

  it("returns nothing for empty input", () => {
    expect(htmlToText("", TEXT)).toBe("");
  });

  it("turns paragraphs, headings and line breaks into plain lines", () => {
    expect(
      htmlToText(
        "<h1>Title</h1><p>First   line<br>second line</p>\n<p>Next <b>para</b>.</p>",
        TEXT,
      ),
    ).toBe("Title\n\nFirst line\nsecond line\n\nNext para.");
  });

  it("drops scripts, styles, comments and the head", () => {
    expect(
      htmlToText(
        "<!doctype html><html><head><title>x</title><style>p{}</style></head><body><!-- hi --><script>alert(1)</script><p>Shown</p></body></html>",
        TEXT,
      ),
    ).toBe("Shown");
  });

  it("decodes entities, including no-break spaces", () => {
    expect(
      htmlToText("<p>Fish &amp; chips &ndash; &#8377;500&nbsp;only</p>", TEXT),
    ).toBe("Fish & chips – ₹500\u00a0only");
  });

  it("writes bulleted and numbered lists, nested ones indented", () => {
    expect(
      htmlToText(
        "<ul><li>Tea<ul><li>Masala</li></ul></li><li>Coffee</li></ul><ol><li>One</li><li>Two</li></ol>",
        TEXT,
      ),
    ).toBe("• Tea\n  • Masala\n• Coffee\n1. One\n2. Two");
  });

  it("separates table cells with tabs and rows with lines", () => {
    expect(
      htmlToText(
        "<table><tr><th>Item</th><th>Price</th></tr><tr><td>Tea</td><td>₹20</td></tr></table>",
        TEXT,
      ),
    ).toBe("Item\tPrice\nTea\t₹20");
  });

  it("keeps link text, and adds the address when asked", () => {
    const html =
      'Read <a href="https://example.com/a?x=1&amp;y=2">the guide</a> or <a href="#top">top</a>.';
    expect(htmlToText(html, TEXT)).toBe("Read the guide or top.");
    expect(htmlToText(html, { ...TEXT, links: "with-url" })).toBe(
      "Read the guide (https://example.com/a?x=1&y=2) or top.",
    );
  });

  it("uses image alt text when asked", () => {
    expect(
      htmlToText('<p>Logo: <img src="a.png" alt="ToolRoom"></p>', TEXT),
    ).toBe("Logo: ToolRoom");
    expect(
      htmlToText('<p>Logo: <img src="a.png" alt="ToolRoom"></p>', {
        ...TEXT,
        imageText: false,
      }),
    ).toBe("Logo:");
  });

  it("keeps the spacing inside preformatted blocks", () => {
    expect(
      htmlToText("<p>Code:</p><pre>if (x) {\n  run();\n}</pre>", TEXT),
    ).toBe("Code:\n\nif (x) {\n  run();\n}");
  });

  it("keeps a lone < that isn't a tag", () => {
    expect(htmlToText("<p>2 < 3 and 5 > 4</p>", TEXT)).toBe("2 < 3 and 5 > 4");
  });

  it("reads attributes with > inside quotes", () => {
    expect(
      htmlToText('<a title="a > b" href="/x">go</a>', {
        ...TEXT,
        links: "with-url",
      }),
    ).toBe("go (/x)");
  });
});
