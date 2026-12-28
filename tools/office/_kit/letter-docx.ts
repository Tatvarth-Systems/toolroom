import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  TextRun,
  WidthType,
  type ParagraphChild,
} from "docx";

import type { Block, Letter } from "./letter";

/** Width of the text on A4 with these margins, in twentieths of a point. */
const TEXT_WIDTH = 11906 - 2 * 1247;
const NO_LINE = { style: BorderStyle.NONE, size: 0, color: "auto" };
const THIN_LINE = { style: BorderStyle.SINGLE, size: 4, color: "A8A29E" };

export type PictureSize = (
  url: string,
) => Promise<{ width: number; height: number }>;

/** Writes text; line breaks stay line breaks. */
const runs = (text: string, options: { bold?: boolean; size?: number } = {}) =>
  text
    .split("\n")
    .map(
      (line, index) =>
        new TextRun({ text: line, break: index ? 1 : undefined, ...options }),
    );

/** Puts a picture on a line, no larger than the given size in pixels. */
const picture = async (
  url: string,
  most: { width: number; height: number },
  sizeOf: PictureSize,
): Promise<ParagraphChild> => {
  const { width, height } = await sizeOf(url);
  const scale = Math.min(1, most.width / width, most.height / height);
  const [head, data] = url.split(",");
  return new ImageRun({
    type: head.includes("jpeg") ? "jpg" : "png",
    data: Uint8Array.from(atob(data), (sign) => sign.charCodeAt(0)),
    transformation: {
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    },
  });
};

/** Writes one block. */
const writeBlock = async (
  block: Block,
  sizeOf: PictureSize,
): Promise<(Paragraph | Table)[]> => {
  switch (block.kind) {
    case "title":
      return [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 200, after: 240 },
          keepNext: true,
          children: runs(block.text, { bold: true, size: 28 }),
        }),
      ];
    case "heading":
      return [
        new Paragraph({
          spacing: { before: 200, after: 80 },
          keepNext: true,
          children: runs(block.text, { bold: true }),
        }),
      ];
    case "text":
      return [
        new Paragraph({ children: runs(block.text, { bold: block.isBold }) }),
      ];
    case "ends":
      return [
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: TEXT_WIDTH }],
          children: [new TextRun(block.left), new TextRun(`\t${block.right}`)],
        }),
      ];
    case "page":
      return [new Paragraph({ pageBreakBefore: true, spacing: { after: 0 } })];
    case "table": {
      const columns = block.rows[0]?.cells.length ?? 1;
      const first = Math.round(
        columns === 2 && !block.isMoney
          ? TEXT_WIDTH * 0.42
          : TEXT_WIDTH * (1 - 0.24 * (columns - 1)),
      );
      const rest = Math.round((TEXT_WIDTH - first) / Math.max(1, columns - 1));
      const widths = [first, ...Array<number>(columns - 1).fill(rest)];
      /** Writes a row of the table. */
      const row = (cells: string[], isBold: boolean, isHead: boolean) =>
        new TableRow({
          cantSplit: true,
          tableHeader: isHead,
          children: cells.map(
            (cell, index) =>
              new TableCell({
                width: { size: widths[index], type: WidthType.DXA },
                margins: { top: 50, bottom: 50, left: 100, right: 100 },
                shading: isHead ? { fill: "F5F5F4" } : undefined,
                children: [
                  new Paragraph({
                    spacing: { after: 0 },
                    alignment:
                      index && block.isMoney
                        ? AlignmentType.RIGHT
                        : AlignmentType.LEFT,
                    children: runs(cell, { bold: isBold }),
                  }),
                ],
              }),
          ),
        });
      return [
        new Table({
          layout: TableLayoutType.FIXED,
          columnWidths: widths,
          width: { size: TEXT_WIDTH, type: WidthType.DXA },
          borders: {
            top: THIN_LINE,
            bottom: THIN_LINE,
            left: THIN_LINE,
            right: THIN_LINE,
            insideHorizontal: THIN_LINE,
            insideVertical: THIN_LINE,
          },
          rows: [
            ...(block.head ? [row(block.head, true, true)] : []),
            ...block.rows.map(({ cells, isBold }) =>
              row(cells, Boolean(isBold), false),
            ),
          ],
        }),
        new Paragraph({ spacing: { after: 60 } }),
      ];
    }
    case "sign": {
      const width = Math.round(TEXT_WIDTH / block.people.length);
      const cells = await Promise.all(
        block.people.map(
          async (person) =>
            new TableCell({
              width: { size: width, type: WidthType.DXA },
              children: [
                new Paragraph({
                  keepNext: true,
                  // Room for a signature by hand when there is no picture.
                  spacing: { before: person.picture ? 120 : 760, after: 40 },
                  children: person.picture
                    ? [
                        await picture(
                          person.picture,
                          { width: 170, height: 60 },
                          sizeOf,
                        ),
                      ]
                    : [],
                }),
                new Paragraph({ children: runs(person.lines.join("\n")) }),
              ],
            }),
        ),
      );
      return [
        new Table({
          layout: TableLayoutType.FIXED,
          columnWidths: block.people.map(() => width),
          width: { size: TEXT_WIDTH, type: WidthType.DXA },
          borders: {
            top: NO_LINE,
            bottom: NO_LINE,
            left: NO_LINE,
            right: NO_LINE,
            insideHorizontal: NO_LINE,
            insideVertical: NO_LINE,
          },
          rows: [new TableRow({ cantSplit: true, children: cells })],
        }),
      ];
    }
  }
};

/** Writes a letter as a Word file that can be changed there. */
export const writeLetter = async (
  { sender, blocks }: Letter,
  sizeOf: PictureSize,
): Promise<Blob> => {
  const head = [
    ...(sender.logo
      ? [
          new Paragraph({
            spacing: { after: 80 },
            children: [
              await picture(sender.logo, { width: 200, height: 64 }, sizeOf),
            ],
          }),
        ]
      : []),
    new Paragraph({
      spacing: { after: 20 },
      children: runs(sender.company, { bold: true, size: 28 }),
    }),
    new Paragraph({
      spacing: { after: 280 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 6,
          space: 6,
          color: "78716C",
        },
      },
      children: runs(
        [sender.address, sender.contact].filter(Boolean).join("\n"),
        { size: 18 },
      ),
    }),
  ];
  const body: (Paragraph | Table)[] = [];
  for (const block of blocks) body.push(...(await writeBlock(block, sizeOf)));
  return Packer.toBlob(
    new Document({
      creator: "",
      lastModifiedBy: "",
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
              size: 22,
              sizeComplexScript: 22,
            },
            paragraph: { spacing: { after: 140, line: 276 } },
          },
        },
      },
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1134, bottom: 1134, left: 1247, right: 1247 },
            },
          },
          children: [...head, ...body],
        },
      ],
    }),
  );
};
