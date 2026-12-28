import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { openOffice } from "@/tools/files/_kit/office";
import { findAll, textOf } from "@/tools/files/_kit/xml";

import { writeLetter } from "../_kit/letter-docx";
import { lookupIn, readList } from "../_kit/merge";
import { content } from "./content";
import { fillTemplate, fillTogether, openTemplate } from "./fill-word";
import {
  messageRows,
  nameFiles,
  SAMPLE_LETTER,
  SAMPLE_LIST,
  SAMPLE_MESSAGE,
  writeMessages,
} from "./logic";

const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const REL =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** Packs a small Word file around a body and an optional header. */
const pack = (body: string, header?: string): Blob =>
  new Blob([
    zipSync({
      "[Content_Types].xml": strToU8(
        `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
      ),
      "_rels/.rels": strToU8(
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="a" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
      ),
      "word/_rels/document.xml.rels": strToU8(
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${header ? `<Relationship Id="h" Type="${REL}/header" Target="header1.xml"/>` : ""}</Relationships>`,
      ),
      ...(header && {
        "word/header1.xml": strToU8(`<w:hdr ${W}>${header}</w:hdr>`),
      }),
      "word/document.xml": strToU8(
        `<w:document ${W}><w:body>${body}</w:body></w:document>`,
      ),
    }) as BlobPart,
  ]);

/** Reads the document of a Word file. */
const read = async (file: Blob, key = "word/document.xml") =>
  (await openOffice(file)).readXml(key);

const list = readList("Name\tCity\nAsha & Co\tPune\nBilal\tNashik");
const first = lookupIn(list, list.rows[0]);

describe("fillTemplate", () => {
  it("fills a field that Word cut into runs and keeps the look of its start", async () => {
    const template = await openTemplate(
      pack(
        '<w:p><w:r><w:t>Dear {</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>{Na</w:t></w:r><w:proofErr w:type="spellStart"/><w:r><w:t>me}} of {{City}}!</w:t></w:r></w:p>',
      ),
    );
    expect(template.fields).toEqual(["Name", "City"]);
    const xml = await read(await fillTemplate(template, first));
    expect(textOf(xml)).toBe("Dear Asha & Co of Pune!");
    // The template can be used again.
    const next = await read(
      await fillTemplate(template, lookupIn(list, list.rows[1])),
    );
    expect(textOf(next)).toBe("Dear Bilal of Nashik!");
  });
  it("fills Word's own merge fields, simple and complex", async () => {
    const template = await openTemplate(
      pack(
        `<w:p><w:fldSimple w:instr=" MERGEFIELD Name "><w:r><w:t>«Name»</w:t></w:r></w:fldSimple><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> MERGEFIELD "City" \\* Upper </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>«CITY»</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`,
      ),
    );
    expect(template.fields).toEqual(["Name", "City"]);
    const xml = await read(await fillTemplate(template, first));
    expect(findAll(xml, "t").map(textOf)).toEqual(["Asha & Co", "PUNE"]);
    expect(findAll(xml, "i")).toHaveLength(1);
    expect(findAll(xml, "instrText").map(textOf)).toEqual([" PAGE "]);
  });
  it("fills headers and breaks lines", async () => {
    const template = await openTemplate(
      pack(
        "<w:p><w:r><w:t>{{Address}}</w:t></w:r></w:p>",
        "<w:p><w:r><w:t>To {{Name}}</w:t></w:r></w:p>",
      ),
    );
    expect(template.whyNotOne).not.toBe("");
    const file = await fillTemplate(
      template,
      lookupIn({ columns: ["Name", "Address"] }, ["Asha", "a\nb"]),
    );
    expect(textOf(await read(file, "word/header1.xml"))).toBe("To Asha");
    expect(findAll(await read(file), "br")).toHaveLength(1);
  });
  it("leaves unknown fields and says when there are rules", async () => {
    const template = await openTemplate(
      pack(
        '<w:p><w:r><w:t>{{Nobody}}</w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/><w:instrText> IF 1 = 1 "a" "b" </w:instrText><w:fldChar w:fldCharType="end"/></w:r></w:p>',
      ),
    );
    expect(template.hasRules).toBe(true);
    expect(textOf(await read(await fillTemplate(template, first)))).toContain(
      "{{Nobody}}",
    );
  });
  it("refuses other files", async () => {
    await expect(openTemplate(new Blob(["hello"]))).rejects.toThrow();
  });
});

describe("fillTogether", () => {
  it("starts every letter on a new page with number 1", async () => {
    const template = await openTemplate(
      pack(
        '<w:p><w:bookmarkStart w:id="0" w:name="x"/><w:bookmarkEnd w:id="0"/><w:r><w:t>{{Name}}</w:t></w:r></w:p><w:sectPr><w:headerReference/><w:type w:val="continuous"/><w:pgSz w:w="1" w:h="2"/><w:pgMar/><w:cols/></w:sectPr>',
      ),
    );
    const xml = await read(
      await fillTogether(
        template,
        list.rows.map((row) => lookupIn(list, row)),
      ),
    );
    const sections = findAll(xml, "sectPr");
    expect(sections).toHaveLength(2);
    for (const section of sections)
      expect(
        section.children.map(
          (child) => typeof child !== "string" && child.name,
        ),
      ).toEqual([
        "headerReference",
        "type",
        "pgSz",
        "pgMar",
        "pgNumType",
        "cols",
      ]);
    expect(findAll(xml, "p").map(textOf)).toEqual(["Asha & Co", "Bilal"]);
    expect(findAll(xml, "bookmarkStart")).toHaveLength(1);
  });
  it("works after a table and without a section", async () => {
    const template = await openTemplate(
      pack(
        "<w:tbl><w:tr><w:tc><w:p><w:r><w:t>{{Name}}</w:t></w:r></w:p></w:tc></w:tr></w:tbl>",
      ),
    );
    const xml = await read(await fillTogether(template, [first, first, first]));
    expect(findAll(xml, "sectPr")).toHaveLength(3);
    expect(findAll(xml, "tbl")).toHaveLength(3);
  });
});

describe("the example", () => {
  it("fills every field of the sample letter", async () => {
    const sample = readList(SAMPLE_LIST);
    const template = await openTemplate(
      await writeLetter(SAMPLE_LETTER, async () => ({ width: 1, height: 1 })),
    );
    expect(template.fields).toEqual([
      "Name",
      "Address",
      "Job title",
      "From",
      "New salary",
    ]);
    const text = textOf(
      await read(
        await fillTemplate(template, lookupIn(sample, sample.rows[0])),
      ),
    );
    expect(text).toContain("₹42,000 a month (Rupees Forty Two Thousand Only)");
    expect(text).not.toContain("{{");
    expect(writeMessages(SAMPLE_MESSAGE, sample)[2]).toContain("1 May 2027");
  });
  it("names files and lists messages", () => {
    const people = readList("Name\nA/B\nA/B\nC");
    expect(nameFiles("{{Name}}", people, "docx")[1]).toBe("A-B (2).docx");
    expect(nameFiles("{{Number}} {{Name}}", people, "docx")[2]).toBe(
      "3 C.docx",
    );
    expect(messageRows(people, ["x", "y", "z"])[3]).toEqual(["C", "z"]);
  });
});

describe("examples on the page", () => {
  it("are what the fields become", async () => {
    const { FORMATS } = await import("../_kit/merge");
    for (const [field, value, result] of content.sections[0].table!.rows) {
      const format = /\|(\w+)/.exec(field)?.[1];
      expect(format ? FORMATS[format](value) : value).toBe(result);
    }
  });
});
