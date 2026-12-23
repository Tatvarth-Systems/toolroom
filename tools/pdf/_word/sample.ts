import {
  AlignmentType,
  Document,
  Footer,
  Header,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
} from "docx";

import type { OutputFile } from "../_kit/document";
import { GOALS, PARTS, PLOTS, STEPS, SUBTITLE, TITLE } from "./proposal";

/** Makes a Word document of a few pages with headings, a list, a table and page numbers. */
export const makeWordSample = async (): Promise<OutputFile> => {
  /** Makes a cell of the table. */
  const cell = (text: string, isHead: boolean, isRight: boolean) =>
    new TableCell({
      margins: { top: 60, bottom: 60, left: 110, right: 110 },
      shading: isHead ? { fill: "FDE8D8" } : undefined,
      children: [
        new Paragraph({
          spacing: { after: 0 },
          alignment: isRight ? AlignmentType.RIGHT : AlignmentType.LEFT,
          children: [new TextRun({ text, bold: isHead })],
        }),
      ],
    });
  const document = new Document({
    title: "Sample proposal",
    styles: {
      default: {
        document: {
          run: { font: "Georgia", size: 23 },
          paragraph: { spacing: { after: 160, line: 300 } },
        },
        title: {
          run: { font: "Georgia", size: 52, bold: true, color: "1C1917" },
          paragraph: { spacing: { after: 120 } },
        },
        heading1: {
          run: { font: "Georgia", size: 30, bold: true, color: "C2410C" },
          paragraph: { spacing: { before: 320, after: 120 }, keepNext: true },
        },
      },
    },
    numbering: {
      config: [
        {
          reference: "steps",
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: "%1.",
              alignment: AlignmentType.START,
              style: { paragraph: { indent: { left: 560, hanging: 360 } } },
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
            margin: { top: 1500, bottom: 1300, left: 1400, right: 1400 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "Sample proposal, all names are made up",
                    size: 18,
                    color: "78716C",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    size: 18,
                    color: "78716C",
                    children: [
                      "Page ",
                      PageNumber.CURRENT,
                      " of ",
                      PageNumber.TOTAL_PAGES,
                    ],
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            heading: HeadingLevel.TITLE,
            children: [new TextRun(TITLE)],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: SUBTITLE,
                italics: true,
              }),
            ],
          }),
          ...PARTS.flatMap(([title, text], index) => [
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              children: [new TextRun(title)],
            }),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [new TextRun(text)],
            }),
            ...(index === 0
              ? GOALS.map(
                  (entry) =>
                    new Paragraph({
                      bullet: { level: 0 },
                      children: [new TextRun(entry)],
                    }),
                )
              : []),
            ...(index === 1
              ? [
                  new Table({
                    columnWidths: [4600, 2200, 2300],
                    rows: PLOTS.map(
                      (row, at) =>
                        new TableRow({
                          tableHeader: at === 0,
                          children: row.map((value, column) =>
                            cell(value, at === 0, column === 1),
                          ),
                        }),
                    ),
                  }),
                  new Paragraph({ children: [] }),
                ]
              : []),
            ...(index === PARTS.length - 1
              ? STEPS.map(
                  (entry) =>
                    new Paragraph({
                      numbering: { reference: "steps", level: 0 },
                      children: [new TextRun(entry)],
                    }),
                )
              : []),
          ]),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(document);
  return {
    name: "sample-proposal.docx",
    data: new Uint8Array(await blob.arrayBuffer()),
  };
};
