import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import type { Block, Plan } from "./blocks";
import { writeDocx } from "./write-docx";

const RUN = { size: 11, font: "Calibri" };

/** Makes a paragraph. */
const text = (words: string, more: Partial<Block> = {}): Block =>
  ({
    kind: "text",
    runs: [{ ...RUN, text: words }],
    align: "left",
    indent: 50,
    first: 0,
    before: 6,
    pitch: 14,
    tabs: [],
    ...more,
  }) as Block;

/** Writes a plan and gives the parts of the file as text. */
const write = async (pages: Block[][], more: Partial<Plan> = {}) => {
  const { data } = await writeDocx({
    name: "test.docx",
    plan: {
      parts: [
        {
          width: 600,
          height: 800,
          margins: { left: 50, right: 50, top: 40, bottom: 40 },
          header: 20,
          footer: 20,
          pages,
        },
      ],
      header: [],
      footer: [],
      isFirstBare: false,
      start: 1,
      keepPages: true,
      body: { size: 11, font: "Calibri" },
      isHindi: false,
      ...more,
    },
  });
  const zip = await JSZip.loadAsync(data);
  return {
    names: Object.keys(zip.files),
    main: await zip.file("word/document.xml")!.async("string"),
    /** Reads another part. */
    read: (name: string) => zip.file(name)!.async("string"),
  };
};

describe("writeDocx", () => {
  it("writes headings, tabs and a new page", async () => {
    const { main } = await write([
      [text("Title", { level: 1 }), text("1.\tEntry")],
      [text("Second page")],
    ]);
    expect(main).toContain('<w:pStyle w:val="Heading1"/>');
    expect(main).toMatch(/1\.<\/w:t><w:tab\/><w:t[^>]*>Entry/);
    expect(main.match(/<w:pageBreakBefore\/>/g)).toHaveLength(1);
    expect(main).toContain('w:w="12000"');
    expect(main).toContain('w:line="280"');
  });

  it("only links to addresses of the web and mail", async () => {
    const link = (address: string) =>
      text("", { runs: [{ ...RUN, text: "here", link: address }] } as never);
    const { main, read } = await write([
      [link("https://example.com/a"), link("javascript:alert(1)")],
    ]);
    expect(main.match(/<w:hyperlink /g)).toHaveLength(1);
    expect(await read("word/_rels/document.xml.rels")).not.toContain(
      "javascript",
    );
  });

  it("writes tables with a paragraph after them", async () => {
    const { main } = await write([
      [
        {
          kind: "table",
          left: 50,
          widths: [100, 60],
          rows: [
            [
              { text: "Item", bold: true, isRight: false },
              { text: "Price", bold: true, isRight: true },
            ],
            [
              { text: "Rope", bold: false, isRight: false },
              { text: "12.50", bold: false, isRight: true },
            ],
          ],
          size: 10,
          font: "Arial",
          isFramed: true,
          rowHeight: 16,
          before: 4,
        },
      ],
    ]);
    expect(main.match(/<w:tr>|<w:tr /g)).toHaveLength(2);
    expect(main).toContain("<w:tblHeader/>");
    expect(main).toMatch(/<\/w:tbl><w:p>/);
  });

  it("lets Word count the pages in a footer", async () => {
    const { names, read } = await write([[text("Words")]], {
      footer: [
        text("", {
          runs: [
            { ...RUN, text: "Page " },
            { ...RUN, text: "4", field: "page" },
          ],
        } as never) as never,
      ],
      start: 4,
    });
    const footer = names.find((name) => /footer\d*\.xml$/.test(name))!;
    const written = await read(footer);
    expect(written).toContain("PAGE");
    expect(written).not.toContain(">4<");
  });

  it("doesn't name a person or a program as the author", async () => {
    const { read } = await write([[text("Words")]]);
    expect(await read("docProps/core.xml")).not.toMatch(/Un-named|docx/i);
  });
});
