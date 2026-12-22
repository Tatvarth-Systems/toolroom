import { describe, expect, it } from "vitest";

import { formatHtml, type HtmlOptions } from "./logic";

/** Formats HTML with the options the page starts with. */
const format = (text: string, options: Partial<HtmlOptions> = {}) =>
  formatHtml(text, {
    indent: "2",
    lineLength: 0,
    attributes: "auto",
    indentPage: false,
    keepBlankLines: true,
    ...options,
  });

describe("formatHtml", () => {
  it("indents markup, CSS and JavaScript", () => {
    expect(
      format(
        "<!doctype html><html><head><style>a{color:red}</style><script>if(a){b()}</script></head><body><ul><li>1</li><li><a href='#'>2</a></li></ul></body></html>",
      ),
    ).toBe(`<!doctype html>
<html>
<head>
  <style>
    a {
      color: red
    }
  </style>
  <script>
    if (a) {
      b()
    }
  </script>
</head>
<body>
  <ul>
    <li>1</li>
    <li><a href='#'>2</a></li>
  </ul>
</body>
</html>
`);
  });

  it("leaves pre and textarea contents alone", () => {
    const pre = "<pre>\n a\n   b</pre>";
    expect(format(`<div>${pre}</div>`)).toContain(pre);
    expect(format("<div><textarea>\n x\n  y</textarea></div>")).toContain(
      "<textarea>\n x\n  y</textarea>",
    );
  });

  it("keeps words and inline tags together", () => {
    expect(format("<p>Hi<b>x</b>y, <i>z</i>.</p>")).toBe(
      "<p>Hi<b>x</b>y, <i>z</i>.</p>\n",
    );
  });

  it("keeps template tags", () => {
    for (const tag of ["{{ user.name }}", "<?php echo $a; ?>", "<%= a %>"])
      expect(format(`<div><p>${tag}</p></div>`)).toContain(tag);
  });

  it("puts each attribute on its own line when asked, and indents head and body", () => {
    expect(format('<a href="#" class="b">x</a>', { attributes: "force" })).toBe(
      '<a href="#"\n  class="b">x</a>\n',
    );
    expect(
      format("<html><body><p>x</p></body></html>", {
        indentPage: true,
        indent: "tab",
      }),
    ).toBe("<html>\n\t<body>\n\t\t<p>x</p>\n\t</body>\n</html>\n");
  });
});
