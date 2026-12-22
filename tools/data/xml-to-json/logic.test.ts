import { describe, expect, it } from "vitest";

import {
  jsonToXml,
  toElementName,
  xmlToJson,
  type JsonToXmlOptions,
  type XmlToJsonOptions,
} from "./logic";

const toJson: XmlToJsonOptions = {
  attributePrefix: "@",
  ignoreAttributes: false,
  typed: true,
  removeNamespaces: false,
  indent: "none",
};

const toXml: JsonToXmlOptions = {
  attributePrefix: "@",
  rootName: "root",
  declaration: false,
  indent: "2",
};

/** Converts XML and parses the JSON back for comparison. */
const read = (xml: string, overrides: Partial<XmlToJsonOptions> = {}) => {
  const result = xmlToJson(xml, { ...toJson, ...overrides });
  return result.ok ? JSON.parse(result.output) : result.error;
};

describe("xmlToJson", () => {
  it("turns repeated elements into arrays and attributes into prefixed keys", () => {
    expect(
      read(
        '<?xml version="1.0"?><orders><order id="7">Pens</order><order id="8">Ink</order></orders>',
      ),
    ).toEqual({
      orders: {
        order: [
          { "@id": 7, "#text": "Pens" },
          { "@id": 8, "#text": "Ink" },
        ],
      },
    });
  });

  it("types plain numbers and booleans but keeps leading zeros", () => {
    expect(read("<a><n>42</n><pin>011234</pin><ok>true</ok></a>")).toEqual({
      a: { n: 42, pin: "011234", ok: true },
    });
    expect(read("<a><n>42</n></a>", { typed: false })).toEqual({
      a: { n: "42" },
    });
  });

  it("can drop attributes and namespace prefixes", () => {
    expect(
      read('<s:Envelope xmlns:s="x"><s:Body a="1">hi</s:Body></s:Envelope>', {
        ignoreAttributes: true,
        removeNamespaces: true,
      }),
    ).toEqual({ Envelope: { Body: "hi" } });
  });

  it("reports invalid XML with a line and column", () => {
    const error = read("<a>\n<b>1</a>");
    expect(error.line).toBe(2);
    expect(error.message).toMatch(/closing tag/);
  });

  it("asks for input when empty", () => {
    expect(xmlToJson(" ", toJson).ok).toBe(false);
  });
});

describe("jsonToXml", () => {
  /** Converts JSON text to XML text. */
  const write = (json: unknown, overrides: Partial<JsonToXmlOptions> = {}) => {
    const result = jsonToXml(JSON.stringify(json), { ...toXml, ...overrides });
    return result.ok ? result.output : result.error.message;
  };

  it("uses a single top-level key as the root and repeats elements for arrays", () => {
    expect(
      write({
        orders: {
          order: [
            { "@id": 7, "#text": "Pens" },
            { "@id": 8, "#text": "Ink" },
          ],
        },
      }),
    ).toBe(
      '<orders>\n  <order id="7">Pens</order>\n  <order id="8">Ink</order>\n</orders>\n',
    );
  });

  it("wraps other shapes in the root element", () => {
    expect(write({ a: 1, b: null })).toBe(
      "<root>\n  <a>1</a>\n  <b/>\n</root>\n",
    );
    expect(write([1, 2], { rootName: "list" })).toBe(
      "<list>\n  <item>1</item>\n  <item>2</item>\n</list>\n",
    );
  });

  it("escapes special characters and fixes invalid names", () => {
    expect(write({ data: { "first name": "A & B", "2fa": "<on>" } })).toBe(
      "<data>\n  <first_name>A &amp; B</first_name>\n  <_2fa>&lt;on&gt;</_2fa>\n</data>\n",
    );
  });

  it("writes boolean attributes with a value", () => {
    expect(write({ p: { "@inStock": true, "@sale": false } })).toBe(
      '<p inStock="true" sale="false"/>\n',
    );
  });

  it("adds the XML declaration when asked", () => {
    expect(write({ a: 1 }, { declaration: true })).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n<a>1</a>\n',
    );
  });

  it("round-trips through xmlToJson", () => {
    const xml =
      '<orders><order id="7"><qty>2</qty></order><order id="8"><qty>1</qty></order></orders>';
    const json = xmlToJson(xml, toJson);
    const back = json.ok ? jsonToXml(json.output, toXml) : json;
    expect(back.ok && read(back.output)).toEqual(read(xml));
  });
});

describe("toElementName", () => {
  it("replaces spaces and leading digits", () => {
    expect(toElementName("unit price")).toBe("unit_price");
    expect(toElementName("1st")).toBe("_1st");
    expect(toElementName("नाम")).toBe("नाम");
  });
});
