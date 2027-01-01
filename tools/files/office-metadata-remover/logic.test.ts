import { describe, expect, it } from "vitest";

import { openOffice } from "../_kit/office";
import {
  sampleDocument,
  samplePresentation,
  sampleWorkbook,
} from "../_kit/office-sample";
import type { PlacedFile } from "../_kit/types";
import { parseXml, writeXml } from "../_kit/xml";
import { makeZip } from "../_kit/zip-write";
import { acceptChanges } from "./changes";
import { cleanOffice, inspectOffice } from "./clean";
import { readableDate, type CleanOptions } from "./logic";

const ALL: CleanOptions = {
  comments: "remove",
  changes: "accept",
  notes: true,
  pictures: true,
};
/** Packs parts as an Office file, with some of them changed or added. */
const pack = async (
  parts: readonly PlacedFile[],
  name: string,
  extra: Record<string, string | ((text: string) => string)> = {},
) => {
  const files = new Map(parts.map(({ path, file }) => [path, file]));
  for (const [path, change] of Object.entries(extra))
    files.set(
      path,
      new File(
        [
          typeof change === "string"
            ? change
            : change(await files.get(path)!.text()),
        ],
        path,
      ),
    );
  const { data } = await makeZip({
    files: [...files].map(([path, file]) => ({ path, file })),
    name,
    compress: true,
  });
  return new File([data], name);
};
/** Accepts the changes in some XML. */
const accept = (xml: string) => {
  const root = parseXml(xml);
  acceptChanges(root);
  return writeXml(root);
};
/** Adds links to a list. */
const link =
  (id: string, type: string, target: string, more = "") =>
  (text: string) =>
    text.replace(
      "</Relationships>",
      `<Relationship Id="${id}" Type="x/${type}" Target="${target}" ${more}/></Relationships>`,
    );

describe("acceptChanges", () => {
  it("keeps added text and drops deleted text", () => {
    expect(
      accept(
        '<w:p><w:r>a</w:r><w:del w:id="1"><w:r>b</w:r></w:del><w:ins w:id="2"><w:r>c</w:r><w:del><w:r>d</w:r></w:del></w:ins></w:p>',
      ),
    ).toBe("<w:p><w:r>a</w:r><w:r>c</w:r></w:p>");
  });

  it("joins paragraphs whose end was deleted, also several in a row", () => {
    const mark = "<w:pPr><w:rPr><w:del/></w:rPr></w:pPr>";
    expect(
      accept(
        `<w:body><w:p>${mark}<w:r>a</w:r></w:p><w:bookmarkEnd/><w:p>${mark}<w:del><w:r>x</w:r></w:del></w:p><w:p><w:pPr><w:b/></w:pPr><w:r>c</w:r></w:p></w:body>`,
      ),
    ).toBe(
      "<w:body><w:bookmarkEnd/><w:p><w:pPr><w:b/></w:pPr><w:r>a</w:r><w:r>c</w:r></w:p></w:body>",
    );
    expect(accept(`<w:tc><w:p>${mark}<w:r>a</w:r></w:p></w:tc>`)).toBe(
      "<w:tc><w:p><w:pPr><w:rPr></w:rPr></w:pPr><w:r>a</w:r></w:p></w:tc>",
    );
    expect(
      accept(`<w:body><w:p>${mark}<w:r>a</w:r></w:p><w:p/></w:body>`),
    ).toBe("<w:body><w:p><w:r>a</w:r></w:p></w:body>");
  });

  it("settles moves, formats and rows", () => {
    expect(
      accept(
        "<w:body><w:moveFromRangeStart/><w:p><w:moveFrom><w:r>a</w:r></w:moveFrom></w:p><w:moveFromRangeEnd/><w:p><w:moveTo><w:r><w:rPr><w:b/><w:rPrChange><w:rPr/></w:rPrChange></w:rPr>a</w:r></w:moveTo></w:p></w:body>",
      ),
    ).toBe(
      "<w:body><w:p></w:p><w:p><w:r><w:rPr><w:b/></w:rPr>a</w:r></w:p></w:body>",
    );
    expect(
      accept(
        "<w:body><w:tbl><w:tblPr/><w:tr><w:trPr><w:del/></w:trPr></w:tr></w:tbl><w:tbl><w:tr><w:trPr><w:ins/></w:trPr></w:tr></w:tbl></w:body>",
      ),
    ).toBe("<w:body><w:tbl><w:tr><w:trPr></w:trPr></w:tr></w:tbl></w:body>");
    expect(() => accept("<w:tc><w:tcPr><w:cellDel/></w:tcPr></w:tc>")).toThrow(
      /Cells/,
    );
  });
});

describe("Word files", () => {
  it("leaves no date behind when names are taken off", async () => {
    const file = await pack(sampleDocument([]), "a.docx", {
      "word/document.xml": (text) =>
        text.replace("<w:ins ", '<w:ins w16du:dateUtc="2026-05-01T04:30:00Z" '),
      "word/commentsExtensible.xml":
        '<w16cex:commentsExtensible><w16cex:commentExtensible w16cex:durableId="1" w16cex:dateUtc="2026-05-01T04:30:00Z"/></w16cex:commentsExtensible>',
      "word/_rels/document.xml.rels": link(
        "x",
        "commentsExtensible",
        "commentsExtensible.xml",
      ),
    });
    const made = await cleanOffice(file, {
      ...ALL,
      comments: "nameless",
      changes: "nameless",
    });
    const office = await openOffice(made.data);
    const texts = await Promise.all(
      ["word/document.xml", "word/commentsextensible.xml"].map(async (key) =>
        (await office.read(key)).text(),
      ),
    );
    expect(texts[1]).toContain("durableId");
    expect(texts.join()).not.toMatch(/dateUtc/);
  });

  const people = /Ravi|Asha|Naik|rsid/;

  it("reports people, comments and changes", async () => {
    const report = await inspectOffice(
      await pack(sampleDocument([]), "a.docx"),
    );
    expect(report.details).toContainEqual({
      label: "Author",
      value: "Asha Naik",
    });
    expect(report.details).toContainEqual({
      label: "Company",
      value: "Naik Travels",
    });
    expect(report.comments).toEqual({ count: 1, people: ["Ravi Kamat"] });
    expect(report.changes).toEqual({ count: 2, people: ["Ravi Kamat"] });
  });

  it("leaves no name in any part", async () => {
    const file = await pack(sampleDocument([]), "a.docx", {
      "word/settings.xml":
        '<w:settings><w:attachedTemplate r:id="t"/><w:rsids><w:rsid w:val="1"/></w:rsids><w:zoom/></w:settings>',
      "word/_rels/settings.xml.rels":
        '<Relationships><Relationship Id="t" Type="x/attachedTemplate" Target="file:///C:/Users/Asha/a.dotx" TargetMode="External"/></Relationships>',
      "word/people.xml":
        '<w15:people><w15:person w15:author="Ravi"/></w15:people>',
      "word/_rels/document.xml.rels": (text) =>
        link(
          "s",
          "settings",
          "settings.xml",
        )(link("p", "people", "people.xml")(text)),
    });
    expect((await inspectOffice(file)).details).toContainEqual({
      label: "Folder on a computer",
      value: "file:///C:/Users/Asha/a.dotx",
    });
    const made = await cleanOffice(file, ALL);
    expect(made.name).toBe("a-clean.docx");
    const office = await openOffice(made.data);
    expect(office.parts()).not.toContain("word/comments.xml");
    expect(office.parts()).not.toContain("word/people.xml");
    for (const key of office.parts())
      expect(await (await office.read(key)).text(), key).not.toMatch(people);
    const text = await (await office.read("word/document.xml")).text();
    expect(text.replace(/<[^>]+>/g, "")).toContain("We take the night train");
    expect(text).not.toMatch(/comment|w:del|w:ins/);
    expect(await (await office.read("word/settings.xml")).text()).toBe(
      "<w:settings><w:zoom/></w:settings>",
    );
  });

  it("can keep comments and changes without names", async () => {
    const made = await cleanOffice(await pack(sampleDocument([]), "a.docx"), {
      ...ALL,
      comments: "nameless",
      changes: "nameless",
    });
    const office = await openOffice(made.data);
    for (const key of ["word/document.xml", "word/comments.xml"]) {
      const text = await (await office.read(key)).text();
      expect(text).not.toMatch(people);
      expect(text).toContain('w:author="Author"');
    }
  });

  it("keeps labels of an organisation, and nothing else of its kind", async () => {
    const file = await pack(sampleDocument([]), "a.docx", {
      "docProps/custom.xml":
        '<Properties><property name="MSIP_Label_1"><vt:lpwstr>x</vt:lpwstr></property><property name="Client"><vt:lpwstr>Mehta</vt:lpwstr></property></Properties>',
      "_rels/.rels": link("c", "custom-properties", "docProps/custom.xml"),
    });
    const report = await inspectOffice(file);
    expect(report.label).toBe(true);
    expect(report.details).toContainEqual({ label: "Client", value: "Mehta" });
    const office = await openOffice((await cleanOffice(file, ALL)).data);
    const custom = await (await office.read("docprops/custom.xml")).text();
    expect(custom).toContain("MSIP_Label_1");
    expect(custom).not.toContain("Mehta");
  });
});

describe("PowerPoint files", () => {
  it("takes out the list of who changed what", async () => {
    const file = await pack(
      samplePresentation([new Blob(["x"], { type: "image/jpeg" })]),
      "a.pptx",
      {
        "ppt/changesInfos/changesInfo1.xml":
          '<pc:chgInfo><pc:docChgLst><pc:chgData name="Asha Rao" userId="ab12@contoso.com"/></pc:docChgLst></pc:chgInfo>',
        "ppt/_rels/presentation.xml.rels": link(
          "z",
          "changesInfo",
          "changesInfos/changesInfo1.xml",
        ),
      },
    );
    expect((await inspectOffice(file)).details).toContainEqual({
      label: "Edited by",
      value: "Asha Rao",
    });
    const office = await openOffice((await cleanOffice(file, ALL)).data);
    expect(office.parts().filter((key) => /changesinfo/.test(key))).toEqual([]);
  });

  it("takes out notes, comments and what leads to them", async () => {
    const jpg = new Blob(["x"], { type: "image/jpeg" });
    const file = await pack(samplePresentation([jpg]), "a.pptx", {
      "ppt/slides/slide1.xml": (text) =>
        text
          .replace("<p:sld ", '<p:sld show="0" ')
          .replace(
            "</p:cSld>",
            '</p:cSld><p:extLst><p:ext uri="{6}"><p188:commentRel r:id="c"/></p:ext></p:extLst>',
          ),
      "ppt/slides/_rels/slide1.xml.rels": (text) =>
        link(
          "c",
          "comments",
          "../comments/c1.xml",
        )(link("n", "notesSlide", "../notesSlides/n1.xml")(text)),
      "ppt/notesSlides/n1.xml": "<p:notes>secret</p:notes>",
      "ppt/notesSlides/_rels/n1.xml.rels":
        '<Relationships><Relationship Id="a" Type="x/slide" Target="../slides/slide1.xml"/></Relationships>',
      "ppt/comments/c1.xml":
        '<p188:cmLst><p188:cm authorId="{1}"/></p188:cmLst>',
      "ppt/authors.xml":
        '<p188:authorLst><p188:author name="Ravi"/></p188:authorLst>',
      "ppt/_rels/presentation.xml.rels": link("z", "authors", "authors.xml"),
    });
    expect(await inspectOffice(file)).toMatchObject({
      notes: 1,
      hidden: ["Slide 1"],
      comments: { count: 1, people: ["Ravi"] },
    });
    const office = await openOffice((await cleanOffice(file, ALL)).data);
    expect(
      office.parts().filter((key) => /notes|comments|authors/.test(key)),
    ).toEqual([]);
    const slide = await (await office.read("ppt/slides/slide1.xml")).text();
    expect(slide).not.toMatch(/extLst|commentRel/);
    expect(slide).toContain("Goa trip");
  });
});

describe("Excel files", () => {
  it("replaces the name of who set a password for changes", async () => {
    const file = await pack(sampleWorkbook(), "a.xlsx", {
      "xl/workbook.xml": (text) =>
        text.replace(
          "<sheets>",
          '<fileSharing userName="Asha Rao" reservationPassword="1"/><sheets>',
        ),
    });
    expect((await inspectOffice(file)).details).toContainEqual({
      label: "Edited by",
      value: "Asha Rao",
    });
    const office = await openOffice((await cleanOffice(file, ALL)).data);
    const book = await (await office.read("xl/workbook.xml")).text();
    expect(book).toContain('userName="Author"');
  });

  it("takes out notes with their shapes, and paths", async () => {
    const file = await pack(sampleWorkbook(), "a.xlsx", {
      "xl/workbook.xml": (text) =>
        text.replace(
          "<sheets>",
          '<mc:AlternateContent><mc:Choice><x15ac:absPath url="C:\\Users\\Asha\\"/></mc:Choice></mc:AlternateContent><sheets>',
        ),
      "xl/worksheets/sheet1.xml": (text) =>
        text.replace("</worksheet>", '<legacyDrawing r:id="v"/></worksheet>'),
      "xl/worksheets/_rels/sheet1.xml.rels":
        '<Relationships><Relationship Id="v" Type="x/vmlDrawing" Target="../drawings/v1.vml"/><Relationship Id="c" Type="x/comments" Target="../comments1.xml"/></Relationships>',
      "xl/drawings/v1.vml":
        '<xml><v:shapetype/><v:shape><x:ClientData ObjectType="Note"/></v:shape></xml>',
      "xl/comments1.xml":
        "<comments><authors><author>Ravi</author></authors><commentList><comment/></commentList></comments>",
    });
    // Names can't be taken off here, so the comments have to go.
    const nameless = await openOffice(
      (await cleanOffice(file, { ...ALL, comments: "nameless" })).data,
    );
    expect(nameless.parts().filter((key) => /comments/.test(key))).toEqual([]);
    const report = await inspectOffice(file);
    expect(report.comments).toEqual({ count: 1, people: ["Ravi"] });
    expect(report.hidden).toEqual(["Margins"]);
    expect(report.details).toContainEqual({
      label: "Folder on a computer",
      value: "C:\\Users\\Asha\\",
    });
    const office = await openOffice((await cleanOffice(file, ALL)).data);
    expect(office.parts().filter((key) => /vml|comments/.test(key))).toEqual(
      [],
    );
    const sheet = await (await office.read("xl/worksheets/sheet1.xml")).text();
    expect(sheet).not.toContain("legacyDrawing");
    expect(sheet).toContain("sheetProtection");
    expect(await (await office.read("xl/workbook.xml")).text()).not.toMatch(
      /Asha|AlternateContent/,
    );
  });
});

describe("readableDate", () => {
  it("writes moments for people and leaves the rest alone", () => {
    expect(readableDate("2026-11-02T09:15:00Z")).toMatch(/November 2026/);
    for (const text of ["Goa trip", "12", "2026-99-99T99:99:00Z"])
      expect(readableDate(text)).toBe(text);
  });
});
