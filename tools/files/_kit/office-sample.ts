import type { PlacedFile } from "./types";

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = "http://schemas.openxmlformats.org";
const REL = `${NS}/officeDocument/2006/relationships`;
const MAIN = `${NS}/drawingml/2006/main`;
const DATE = "2026-11-14T18:30:00Z";

/** Writes a list of links, given as id, type and target. */
const links = (
  ...items: readonly (readonly [string, string, string])[]
): string =>
  `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships">${items
    .map(
      ([id, type, target]) =>
        `<Relationship Id="${id}" Type="${type.includes(":") ? type : `${REL}/${type}`}" Target="${target}"/>`,
    )
    .join("")}</Relationships>`;

/** Writes the list of types, given as path and the last piece of the type. */
const types = (
  family: string,
  ...items: readonly (readonly [string, string])[]
): string =>
  `${HEAD}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>${items
    .map(
      ([path, type]) =>
        `<Override PartName="/${path}" ContentType="application/vnd.openxmlformats-officedocument.${type.includes("theme") ? "" : `${family}.`}${type}+xml"/>`,
    )
    .join("")}</Types>`;

/** Writes the properties that every file has. */
const properties = (main: string): Record<string, string> => ({
  "_rels/.rels": links(
    ["rId1", "officeDocument", main],
    [
      "rId2",
      `${NS}/package/2006/relationships/metadata/core-properties`,
      "docProps/core.xml",
    ],
    ["rId3", "extended-properties", "docProps/app.xml"],
  ),
  "docProps/core.xml": `${HEAD}<cp:coreProperties xmlns:cp="${NS}/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Goa trip</dc:title><dc:creator>Asha Naik</dc:creator><cp:lastModifiedBy>Ravi Kamat</cp:lastModifiedBy><cp:revision>12</cp:revision><dcterms:created xsi:type="dcterms:W3CDTF">2026-11-02T09:15:00Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${DATE}</dcterms:modified></cp:coreProperties>`,
  "docProps/app.xml": `${HEAD}<Properties xmlns="${NS}/officeDocument/2006/extended-properties"><TotalTime>95</TotalTime><Application>Microsoft Office</Application><Company>Naik Travels</Company></Properties>`,
});

/** Turns texts and pictures into files with their places. */
const place = (parts: Record<string, string | Blob>): PlacedFile[] =>
  Object.entries(parts).map(([path, content]) => ({
    path,
    file: new File([content], path.split("/").pop()!, {
      lastModified: new Date(2026, 10, 14, 18, 30).getTime(),
    }),
  }));

/** Writes a shape or picture frame, measured in thousands of EMU. */
const xfrm = (x: number, y: number, width: number, height: number) =>
  `<a:xfrm><a:off x="${x}000" y="${y}000"/><a:ext cx="${width}000" cy="${height}000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>`;

/** The parts of a presentation with a slide for each title, each showing one of the pictures. */
export const samplePresentation = (
  pictures: readonly Blob[],
  titles: readonly string[] = ["Goa trip", "Beaches", "Old Goa"],
): PlacedFile[] => {
  const attributes = `xmlns:a="${MAIN}" xmlns:r="${REL}" xmlns:p="${NS}/presentationml/2006/main"`;
  const tree =
    '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
  /** Writes a slide. */
  const slide = (title: string) =>
    `${HEAD}<p:sld ${attributes}><p:cSld><p:spTree>${tree}<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(600, 300, 10900, 900)}</p:spPr><p:txBody><a:bodyPr/><a:p><a:r><a:rPr lang="en-GB" sz="3600"/><a:t>${title}</a:t></a:r></a:p></p:txBody></p:sp><p:pic><p:nvPicPr><p:cNvPr id="3" name="Picture"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(600, 1500, 6400, 4800)}</p:spPr></p:pic></p:spTree></p:cSld></p:sld>`;
  const parts: Record<string, string | Blob> = {
    "[Content_Types].xml": types(
      "presentationml",
      ["ppt/presentation.xml", "presentation.main"],
      ["ppt/slideMasters/slideMaster1.xml", "slideMaster"],
      ["ppt/slideLayouts/slideLayout1.xml", "slideLayout"],
      ["ppt/theme/theme1.xml", "theme"],
      ...titles.map(
        (_, index) => [`ppt/slides/slide${index + 1}.xml`, "slide"] as const,
      ),
    ),
    ...properties("ppt/presentation.xml"),
    "ppt/presentation.xml": `${HEAD}<p:presentation ${attributes}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${titles.map((_, index) => `<p:sldId id="${256 + index}" r:id="rId${index + 3}"/>`).join("")}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`,
    "ppt/_rels/presentation.xml.rels": links(
      ["rId1", "slideMaster", "slideMasters/slideMaster1.xml"],
      ["rId2", "theme", "theme/theme1.xml"],
      ...titles.map(
        (_, index) =>
          [`rId${index + 3}`, "slide", `slides/slide${index + 1}.xml`] as const,
      ),
    ),
    "ppt/slideMasters/slideMaster1.xml": `${HEAD}<p:sldMaster ${attributes}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${tree}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`,
    "ppt/slideMasters/_rels/slideMaster1.xml.rels": links(
      ["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"],
      ["rId2", "theme", "../theme/theme1.xml"],
    ),
    "ppt/slideLayouts/slideLayout1.xml": `${HEAD}<p:sldLayout ${attributes} type="blank"><p:cSld name="Blank"><p:spTree>${tree}</p:spTree></p:cSld></p:sldLayout>`,
    "ppt/slideLayouts/_rels/slideLayout1.xml.rels": links([
      "rId1",
      "slideMaster",
      "../slideMasters/slideMaster1.xml",
    ]),
    "ppt/theme/theme1.xml": THEME,
  };
  titles.forEach((title, index) => {
    parts[`ppt/slides/slide${index + 1}.xml`] = slide(title);
    parts[`ppt/slides/_rels/slide${index + 1}.xml.rels`] = links(
      ["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"],
      [
        "rId2",
        "image",
        `../media/image${(index % pictures.length) + 1}.${endingOf(pictures[index % pictures.length])}`,
      ],
    );
  });
  pictures.forEach((picture, index) => {
    parts[`ppt/media/image${index + 1}.${endingOf(picture)}`] = picture;
  });
  return place(parts);
};

/** Gives the ending for a picture. */
const endingOf = ({ type }: Blob): string =>
  type === "image/png" ? "png" : "jpg";

/** The smallest theme that PowerPoint accepts. */
const THEME = (() => {
  const colors = [
    ["dk1", "1F2937"],
    ["lt1", "FFFFFF"],
    ["dk2", "0E7490"],
    ["lt2", "F1F5F9"],
    ["accent1", "EA580C"],
    ["accent2", "0891B2"],
    ["accent3", "65A30D"],
    ["accent4", "CA8A04"],
    ["accent5", "9333EA"],
    ["accent6", "DB2777"],
    ["hlink", "0E7490"],
    ["folHlink", "6B21A8"],
  ].map(
    ([name, color]) => `<a:${name}><a:srgbClr val="${color}"/></a:${name}>`,
  );
  const font =
    '<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/>';
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  return `${HEAD}<a:theme xmlns:a="${MAIN}" name="Sample"><a:themeElements><a:clrScheme name="Sample">${colors.join("")}</a:clrScheme><a:fontScheme name="Sample"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="Sample"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${`<a:ln w="9525">${fill}</a:ln>`.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${"<a:effectStyle><a:effectLst/></a:effectStyle>".repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
})();

/** The parts of a Word document with pictures, a comment and tracked changes. */
export const sampleDocument = (pictures: readonly Blob[]): PlacedFile[] => {
  const space = `xmlns:w="${NS}/wordprocessingml/2006/main" xmlns:r="${REL}"`;
  const who = `w:author="Ravi Kamat" w:date="${DATE}"`;
  /** Writes a run of text. */
  const run = (text: string, tag = "t") =>
    `<w:r><w:${tag} xml:space="preserve">${text}</w:${tag}></w:r>`;
  /** Writes a picture. */
  const drawing = (index: number) =>
    `<w:p><w:r><w:drawing><wp:inline xmlns:wp="${NS}/drawingml/2006/wordprocessingDrawing"><wp:extent cx="4572000" cy="3429000"/><wp:docPr id="${index + 1}" name="Picture ${index + 1}"/><a:graphic xmlns:a="${MAIN}"><a:graphicData uri="${NS}/drawingml/2006/picture"><pic:pic xmlns:pic="${NS}/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${index + 1}" name="Picture"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${index + 10}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="4572000" cy="3429000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  const parts: Record<string, string | Blob> = {
    "[Content_Types].xml": types(
      "wordprocessingml",
      ["word/document.xml", "document.main"],
      ["word/comments.xml", "comments"],
    ),
    ...properties("word/document.xml"),
    "word/document.xml": `${HEAD}<w:document ${space}><w:body><w:p w:rsidR="00A1B2C3"><w:commentRangeStart w:id="1"/>${run("Three days in Goa")}<w:commentRangeEnd w:id="1"/><w:r><w:commentReference w:id="1"/></w:r></w:p><w:p>${run("We take the ")}<w:del w:id="2" ${who}>${run("bus", "delText")}</w:del><w:ins w:id="3" ${who}>${run("night train")}</w:ins>${run(" to Margao.")}</w:p>${pictures.map((_, index) => drawing(index)).join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    "word/comments.xml": `${HEAD}<w:comments ${space}><w:comment w:id="1" ${who} w:initials="RK"><w:p>${run("Too expensive? Ask the client first.")}</w:p></w:comment></w:comments>`,
    "word/_rels/document.xml.rels": links(
      ["rId1", "comments", "comments.xml"],
      ...pictures.map(
        (picture, index) =>
          [
            `rId${index + 10}`,
            "image",
            `media/image${index + 1}.${endingOf(picture)}`,
          ] as const,
      ),
    ),
  };
  pictures.forEach((picture, index) => {
    parts[`word/media/image${index + 1}.${endingOf(picture)}`] = picture;
  });
  return place(parts);
};

/** The parts of a workbook with a protected sheet and a hidden one. */
export const sampleWorkbook = (): PlacedFile[] => {
  const space = `xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${REL}"`;
  /** Writes a sheet from rows of cells. */
  const sheet = (rows: readonly (readonly (string | number)[])[], after = "") =>
    `${HEAD}<worksheet ${space}><sheetData>${rows
      .map(
        (cells, row) =>
          `<row r="${row + 1}">${cells
            .map((cell, column) => {
              const name = `${"ABCDEFG"[column]}${row + 1}`;
              return typeof cell === "number"
                ? `<c r="${name}"><v>${cell}</v></c>`
                : `<c r="${name}" t="inlineStr"><is><t>${cell}</t></is></c>`;
            })
            .join("")}</row>`,
      )
      .join("")}</sheetData>${after}</worksheet>`;
  return place({
    "[Content_Types].xml": types(
      "spreadsheetml",
      ["xl/workbook.xml", "sheet.main"],
      ["xl/worksheets/sheet1.xml", "worksheet"],
      ["xl/worksheets/sheet2.xml", "worksheet"],
    ),
    ...properties("xl/workbook.xml"),
    "xl/workbook.xml": `${HEAD}<workbook ${space}><workbookProtection workbookPassword="CC1A" lockStructure="1"/><sheets><sheet name="Budget" sheetId="1" r:id="rId1"/><sheet name="Margins" sheetId="2" state="hidden" r:id="rId2"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": links(
      ["rId1", "worksheet", "worksheets/sheet1.xml"],
      ["rId2", "worksheet", "worksheets/sheet2.xml"],
    ),
    "xl/worksheets/sheet1.xml": sheet(
      [
        ["Item", "Amount"],
        ["Train", 3200],
        ["Hotel", 9800],
        ["Food", 4500],
      ],
      '<sheetProtection password="CC1A" sheet="1" objects="1" scenarios="1"/>',
    ),
    "xl/worksheets/sheet2.xml": sheet([
      ["Item", "Margin"],
      ["Hotel", 0.12],
    ]),
  });
};
