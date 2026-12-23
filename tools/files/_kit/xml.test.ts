import { describe, expect, it } from "vitest";

import {
  changeAttribute,
  findAll,
  findPath,
  parseXml,
  readAttribute,
  removeAll,
  textOf,
  writeXml,
} from "./xml";

const TEXT = `<?xml version="1.0"?>\r\n<!-- <b> --><w:a  x='1>2' w:id="3" id = "4" title="a id='9' &amp; &#x41;">one<b/>
 <w:c>t&lt;o<![CDATA[<x>]]></w:c >\n</w:a>\n`;

describe("parseXml and writeXml", () => {
  it("give back every character", () => {
    expect(writeXml(parseXml(TEXT))).toBe(TEXT);
    expect(writeXml(parseXml(""))).toBe("");
  });

  it("refuse broken files", () => {
    for (const broken of ["<a>", "<a></b>", "</a>", "<a><b></a></b>"])
      expect(() => parseXml(broken)).toThrow(/damaged/);
  });

  it("copes with long texts and values", () => {
    const long = `<a b="${"x".repeat(3_000_000)}">${"y ".repeat(1_000_000)}</a>`;
    expect(writeXml(parseXml(long)) === long).toBe(true);
  });
});

describe("attributes and elements", () => {
  it("tells names with and without a prefix apart", () => {
    const [node] = findAll(parseXml(TEXT), "a");
    expect(readAttribute(node, "id")).toBe("4");
    expect(readAttribute(node, "r:id")).toBe("3");
    expect(readAttribute(node, "title")).toBe("a id='9' & A");
    expect(readAttribute(node, "x")).toBe("1>2");
    changeAttribute(node, "id", 'a"&');
    changeAttribute(node, "w:id", undefined);
    expect(node.open).toBe(
      `<w:a  x='1>2' id="a&quot;&amp;" title="a id='9' &amp; &#x41;">`,
    );
  });

  it("finds and removes elements", () => {
    const xml = parseXml(TEXT);
    expect(textOf(findPath(xml, "a", "c")!)).toBe("t<o<x>");
    expect(removeAll(xml, ({ name }) => name === "b")).toBe(1);
    expect(writeXml(xml)).toBe(TEXT.replace("<b/>", ""));
  });
});
