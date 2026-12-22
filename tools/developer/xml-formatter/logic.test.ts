import { describe, expect, it } from "vitest";

import { formatXml, type XmlOptions } from "./logic";

/** Formats XML with two spaces and returns the output, or the error message. */
const format = (text: string, options: Partial<XmlOptions> = {}) => {
  const result = formatXml(text, {
    mode: "format",
    indent: "2",
    removeComments: false,
    wrapAttributes: false,
    ...options,
  });
  return result.ok ? result.value.output : result.error.message;
};

const MESSY = `<?xml version="1.0"?><order   id="7" type='x'><!-- a
 note --><item>Tea &amp; milk</item><note>Hi <b>there</b> you</note><raw><![CDATA[ <x> ]]></raw><empty></empty><none/>
</order>`;

describe("formatXml", () => {
  it("indents elements and leaves text, comments and CDATA alone", () => {
    expect(format(MESSY)).toBe(`<?xml version="1.0"?>
<order id="7" type='x'>
  <!-- a
 note -->
  <item>Tea &amp; milk</item>
  <note>Hi <b>there</b> you</note>
  <raw><![CDATA[ <x> ]]></raw>
  <empty></empty>
  <none/>
</order>
`);
  });

  it("gives the same result when run twice, and after minifying", () => {
    const once = format(MESSY);
    expect(format(once)).toBe(once);
    expect(format(format(MESSY, { mode: "minify" }))).toBe(once);
  });

  it("minifies", () => {
    expect(
      format("<a>\n  <b> x </b>\n  <!-- c -->\n</a>\n", {
        mode: "minify",
        removeComments: true,
      }),
    ).toBe("<a><b> x </b></a>");
  });

  it("keeps spacing that matters", () => {
    expect(format("<a><b> </b><c>\n</c></a>")).toBe(
      "<a>\n  <b> </b>\n  <c></c>\n</a>\n",
    );
    expect(format('<a xml:space="preserve"> <b/> </a>')).toBe(
      '<a xml:space="preserve"> <b/> </a>\n',
    );
  });

  it("puts attributes on their own lines when asked", () => {
    expect(
      format('<a><b x="1" y="2"/><c z="3"/></a>', {
        wrapAttributes: true,
        indent: "tab",
      }),
    ).toBe('<a>\n\t<b\n\t\tx="1"\n\t\ty="2"/>\n\t<c z="3"/>\n</a>\n');
  });
});
