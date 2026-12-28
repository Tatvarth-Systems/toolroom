import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} from "docx";

import type { Design, Item, Written } from "./logic";

/** Width of the text on A4 with margins of 18 mm, in twentieths of a point. */
const MARGIN = 1020;
const TEXT_WIDTH = 11906 - 2 * MARGIN;

/** Writes one item of a section. */
const writeItem = (item: Item): Paragraph[] => {
  /** Writes a point of a list. */
  const point = (text: string) =>
    new Paragraph({
      numbering: { reference: "points", level: 0 },
      spacing: { after: 30 },
      children: [new TextRun(text)],
    });
  switch (item.kind) {
    case "entry":
      return [
        new Paragraph({
          keepNext: item.points.length > 0,
          spacing: { before: 80, after: 30 },
          tabStops: [{ type: TabStopType.RIGHT, position: TEXT_WIDTH }],
          children: [
            new TextRun({ text: item.title, bold: true }),
            ...(item.place
              ? [new TextRun(item.title ? `, ${item.place}` : item.place)]
              : []),
            ...(item.dates
              ? [new TextRun({ text: `\t${item.dates}`, color: "57534E" })]
              : []),
          ],
        }),
        ...item.points.map(point),
      ];
    case "point":
      return [point(item.text)];
    case "pair":
      return [
        new Paragraph({
          children: [
            new TextRun({ text: `${item.label}: `, bold: true }),
            new TextRun(item.text),
          ],
        }),
      ];
    case "text":
      return [new Paragraph({ children: [new TextRun(item.text)] })];
  }
};

/** Writes a resume as a Word file with real headings and lists. */
export const writeResumeFile = (
  { name, headline, contacts, sections }: Written,
  { design, color }: { design: Design; color: string },
): Promise<Blob> => {
  const accent = design === "classic" ? "1C1917" : color.slice(1);
  const size = design === "compact" ? 19 : 21;
  const alignment =
    design === "classic" ? AlignmentType.CENTER : AlignmentType.LEFT;
  return Packer.toBlob(
    new Document({
      creator: name,
      lastModifiedBy: name,
      title: name && `${name}, resume`,
      description: "",
      styles: {
        default: {
          document: {
            run: {
              font: {
                ascii: "Calibri",
                hAnsi: "Calibri",
                eastAsia: "Calibri",
                cs: "Mangal",
              },
              size,
              sizeComplexScript: size,
            },
            paragraph: { spacing: { after: 60, line: 259 } },
          },
          title: {
            run: { size: size * 2, bold: true, color: accent },
            paragraph: { alignment, spacing: { after: 20 } },
          },
          heading1: {
            run: { size: size + 3, bold: true, color: accent },
            paragraph: { spacing: { before: 200, after: 70 }, keepNext: true },
          },
        },
      },
      numbering: {
        config: [
          {
            reference: "points",
            levels: [
              {
                level: 0,
                format: LevelFormat.BULLET,
                text: "\u2022",
                alignment: AlignmentType.LEFT,
                style: { paragraph: { indent: { left: 300, hanging: 200 } } },
              },
            ],
          },
        ],
      },
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: {
                top: 850,
                bottom: 850,
                left: MARGIN,
                right: MARGIN,
              },
            },
          },
          children: [
            new Paragraph({
              heading: HeadingLevel.TITLE,
              children: [new TextRun(name)],
            }),
            ...(headline
              ? [
                  new Paragraph({
                    alignment,
                    children: [new TextRun({ text: headline, size: size + 2 })],
                  }),
                ]
              : []),
            new Paragraph({
              alignment,
              children: contacts.flatMap(({ text, href }, index) => [
                ...(index ? [new TextRun("  |  ")] : []),
                href
                  ? new ExternalHyperlink({
                      link: href,
                      children: [new TextRun(text)],
                    })
                  : new TextRun(text),
              ]),
            }),
            ...sections.flatMap(({ title, items }) => [
              new Paragraph({
                heading: HeadingLevel.HEADING_1,
                border: {
                  bottom: {
                    style: BorderStyle.SINGLE,
                    size: 6,
                    space: 2,
                    color: accent,
                  },
                },
                children: [new TextRun(title)],
              }),
              ...items.flatMap(writeItem),
            ]),
          ],
        },
      ],
    }),
  );
};
