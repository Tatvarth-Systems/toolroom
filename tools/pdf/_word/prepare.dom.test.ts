import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import { writeNumber } from "./paginate";
import { MARKS, PAGE_MARK, prepareWord, TOTAL_MARK } from "./prepare";

const SPACE =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

/** Makes a Word file out of its main part and others. */
const makeFile = async (
  body: string,
  others: Record<string, string> = {},
): Promise<Blob> => {
  const zip = new JSZip();
  zip.file(
    "_rels/.rels",
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  );
  zip.file(
    "word/document.xml",
    `<w:document ${SPACE}><w:body>${body}</w:body></w:document>`,
  );
  for (const [name, text] of Object.entries(others)) zip.file(name, text);
  return asBlob(await zip.generateAsync({ type: "arraybuffer" }));
};

/** Wraps bytes the way a browser does, which the test environment only does in part. */
const asBlob = (data: ArrayBuffer): Blob =>
  ({
    arrayBuffer: () => Promise.resolve(data),
    slice: (from: number, to: number) => asBlob(data.slice(from, to)),
  }) as unknown as Blob;

/** Prepares a file and reads its main part again. */
const prepare = async (...parts: Parameters<typeof makeFile>) => {
  const prepared = await prepareWord(await makeFile(...parts));
  const zip = await JSZip.loadAsync(prepared.file);
  return {
    ...prepared,
    main: await zip.file("word/document.xml")!.async("string"),
  };
};

const FIELD = (code: string, shown: string) =>
  `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> ${code} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>${shown}</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;

describe("prepareWord", () => {
  it("puts marks where pages are counted and keeps other fields", async () => {
    const { main } = await prepare(
      `<w:p>${FIELD("PAGE", "7")}</w:p><w:p><w:fldSimple w:instr=" NUMPAGES "><w:r><w:t>9</w:t></w:r></w:fldSimple></w:p><w:p>${FIELD("DATE", "1 May")}</w:p><w:sectPr/>`,
    );
    expect(main).toContain(PAGE_MARK);
    expect(main).toContain(TOTAL_MARK);
    expect(main).not.toContain(">7<");
    expect(main).not.toContain(">9<");
    expect(main).toContain("1 May");
  });

  it("notes the end of sections and starts a new page only where it should", async () => {
    const end = (type: string) =>
      `<w:p><w:pPr><w:sectPr><w:type w:val="${type}"/></w:sectPr></w:pPr></w:p>`;
    const { main, sections } = await prepare(
      `${end("nextPage")}${end("continuous")}<w:p/><w:sectPr><w:titlePg/><w:pgNumType w:start="3" w:fmt="lowerRoman"/></w:sectPr>`,
    );
    expect(sections).toEqual([
      expect.objectContaining({ isContinuous: false }),
      expect.objectContaining({ isContinuous: true }),
      {
        isContinuous: false,
        hasTitlePage: true,
        start: 3,
        format: "lowerRoman",
      },
    ]);
    expect(main).toContain(`${MARKS.end}0`);
    expect(main.match(/w:type="page"/g)).toHaveLength(1);
  });

  it("adds a page for each header and lets later sections take it over", async () => {
    const { stubs, main } = await prepare(
      '<w:p><w:pPr><w:sectPr><w:headerReference w:type="default" r:id="h1"/><w:headerReference w:type="first" r:id="h2"/></w:sectPr></w:pPr></w:p><w:p/><w:sectPr/>',
    );
    expect(stubs).toEqual([
      { section: 0, variant: "default" },
      { section: 0, variant: "first" },
      { section: 1, variant: "default" },
      { section: 1, variant: "first" },
    ]);
    expect(main).not.toContain('w:type="first"');
  });

  it("marks headings of a style that stays with the next paragraph", async () => {
    const { main } = await prepare(
      '<w:p><w:pPr><w:pStyle w:val="Sub"/></w:pPr></w:p><w:p/><w:sectPr/>',
      {
        "word/styles.xml": `<w:styles ${SPACE}><w:style w:styleId="Head"><w:pPr><w:keepNext/></w:pPr></w:style><w:style w:styleId="Sub"><w:basedOn w:val="Head"/></w:style></w:styles>`,
      },
    );
    expect(main.match(new RegExp(MARKS.keep, "g"))).toHaveLength(1);
  });

  it("explains files that it can't open", async () => {
    const old = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0]);
    await expect(prepareWord(asBlob(old.buffer))).rejects.toThrow("old .doc");
    const other = new TextEncoder().encode("no zip file");
    await expect(
      prepareWord(asBlob(other.buffer as ArrayBuffer)),
    ).rejects.toThrow("isn't a Word document");
  });
});

describe("writeNumber", () => {
  it("counts in digits, Roman numbers and letters", () => {
    expect(writeNumber(14)).toBe("14");
    expect(writeNumber(14, "lowerRoman")).toBe("xiv");
    expect(writeNumber(1999, "upperRoman")).toBe("MCMXCIX");
    expect(writeNumber(28, "upperLetter")).toBe("BB");
  });
});
