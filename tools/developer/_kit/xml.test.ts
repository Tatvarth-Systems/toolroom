import { describe, expect, it } from "vitest";

import { parseXml } from "./xml";

/** Returns the error as "message @line:column", or "ok". */
const problem = (text: string) => {
  const result = parseXml(text);
  return result.ok
    ? "ok"
    : `${result.error.message} @${result.error.line}:${result.error.column}`;
};

describe("parseXml", () => {
  it("accepts well-formed documents", () => {
    for (const text of [
      "<a/>",
      '\uFEFF<?xml version="1.0"?>\n<!DOCTYPE a [<!ENTITY x "y>">]>\n<a>&x;</a>\n<!-- end -->\n',
      "<ns:a xmlns:ns='u' b = \"1\" ><![CDATA[<&]]></ns:a >",
      "<नाम>₹ &#8377; &amp;</नाम>",
    ])
      expect(problem(text)).toBe("ok");
  });

  it("explains what is wrong and where", () => {
    expect(problem("<a>\n  <b>\n</a>")).toBe(
      "Expected </b>, found </a>. <b> was opened on line 2 @3:1",
    );
    expect(problem("<a><b></b>")).toBe("<a> is never closed @1:1");
    expect(problem("<a>x & y</a>")).toContain("&amp; in XML @1:6");
    expect(problem("<a>1 < 2</a>")).toContain("&lt; in XML @1:6");
    expect(problem("<a>&nbsp;</a>")).toContain("&#160;");
    expect(problem("<a/><b/>")).toContain("only one root");
    expect(problem("<a x=1/>")).toContain("must be in quotes");
    expect(problem("<a x/>")).toContain("needs a value");
    expect(problem('<a x="1" x="2"/>')).toContain("twice");
    expect(problem('<a x="1"y="2"/>')).toContain("Add a space");
    expect(problem('<a x="1><b y="2"/></a>')).toContain("end quote");
    expect(problem('\n<?xml version="1.0"?><a/>')).toContain("very first");
    expect(problem("<!-- a -- b --><a/>")).toContain('"--"');
    expect(problem("hello")).toContain("must start with a tag");
    expect(problem("<a/>x")).toContain("after the end");
    expect(problem("<!-- only -->")).toContain("no element");
    expect(problem("<a>\u0001</a>")).toContain("U+0001");
    expect(problem("<a>&#0;</a>")).toContain("doesn't allow");
    expect(problem("<a>]]></a>")).toContain("]]&gt;");
    expect(problem("<?xml?><a/>")).toContain("needs a version");
    expect(problem("<? x?><a/>")).toContain("needs a name");
    expect(problem("<!DOCTYPE a><!DOCTYPE a><a/>")).toContain("only one");
    expect(problem("<a".repeat(3))).toContain("inside the <a> tag");
  });

  it("refuses nesting that would overflow the stack", () => {
    expect(problem("<a>".repeat(1200) + "</a>".repeat(1200))).toContain(
      "1000 levels",
    );
  });
});
