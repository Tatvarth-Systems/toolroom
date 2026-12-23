import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Header,
  HeadingLevel,
  HeightRule,
  ImageRun,
  LevelFormat,
  LineRuleType,
  Packer,
  PageNumber,
  PageOrientation,
  Paragraph,
  SectionType,
  Tab,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  TextRun,
  VerticalAlignTable,
  WidthType,
  type IParagraphOptions,
  type ISectionOptions,
  type ParagraphChild,
} from "docx";

import type { OutputFile } from "../_kit/document";
import type {
  Block,
  Part,
  PictureBlock,
  Plan,
  Run,
  TableBlock,
  TextBlock,
} from "./blocks";

const HEADINGS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
] as const;

const ALIGN = {
  left: AlignmentType.LEFT,
  center: AlignmentType.CENTER,
  right: AlignmentType.RIGHT,
  justify: AlignmentType.JUSTIFIED,
} as const;

/** Turns points into the twentieths that Word counts in. */
const twips = (points: number): number => Math.round(points * 20);

/** Names a font for all scripts. Hindi gets one that comes with Windows. */
const fonts = (name: string) => ({
  ascii: name,
  hAnsi: name,
  eastAsia: name,
  cs: "Mangal",
});

/** Writes text with one look, with real tabs and page numbers. */
const writeRun = (run: Run, isRtl?: boolean): ParagraphChild => {
  const { text, size, font, bold, italic, link, shift, field } = run;
  const parts = text.split("\t");
  const written = new TextRun({
    children: field
      ? [field === "page" ? PageNumber.CURRENT : PageNumber.TOTAL_PAGES]
      : parts.flatMap((part, index) => [
          ...(index ? [new Tab()] : []),
          ...(part ? [part] : []),
        ]),
    font: fonts(font),
    size: Math.round(size * 2),
    sizeComplexScript: Math.round(size * 2),
    bold,
    italics: italic,
    superScript: shift === "up" || undefined,
    subScript: shift === "down" || undefined,
    rightToLeft: isRtl,
    ...(link && { color: "0563C1", underline: {} }),
  });
  return link && /^(?:https?:|mailto:|tel:)/i.test(link)
    ? new ExternalHyperlink({ link, children: [written] })
    : written;
};

/** Writes a heading, a paragraph or an entry of a list. */
const writeText = (
  block: TextBlock,
  { margins }: Pick<Part, "margins">,
  pageBreakBefore: boolean,
): Paragraph => {
  const indent = Math.max(-margins.left + 6, block.indent - margins.left);
  const options: IParagraphOptions = {
    children: block.runs.map((run) => writeRun(run, block.isRtl)),
    pageBreakBefore,
    heading: block.level ? HEADINGS[block.level - 1] : undefined,
    alignment: ALIGN[block.align],
    bidirectional: block.isRtl,
    numbering: block.bullet ? { reference: "dots", level: 0 } : undefined,
    indent: {
      left: block.isRtl ? 0 : twips(indent),
      ...(block.first < -0.5 && !block.isRtl
        ? { hanging: twips(-block.first) }
        : { firstLine: twips(Math.max(0, block.isRtl ? 0 : block.first)) }),
    },
    spacing: {
      before: twips(block.before),
      after: 0,
      line: twips(block.pitch),
      lineRule: LineRuleType.AT_LEAST,
    },
    tabStops: block.tabs.map(({ at, isRight }) => ({
      type: isRight ? TabStopType.RIGHT : TabStopType.LEFT,
      position: twips(at - margins.left),
    })),
  };
  return new Paragraph(options);
};

/** Writes a small empty paragraph, which keeps tables apart and can start a page. */
const writeGap = (space: number, pageBreakBefore = false): Paragraph =>
  new Paragraph({
    pageBreakBefore,
    children: [],
    run: { size: 2 },
    spacing: {
      before: twips(space),
      after: 0,
      line: 20,
      lineRule: LineRuleType.EXACT,
    },
  });

/** Writes a table with the widths and frame that it had. */
const writeTable = (
  { left, widths, rows, size, font, isFramed, rowHeight }: TableBlock,
  { margins, width }: Part,
): Table => {
  const line = isFramed
    ? { style: BorderStyle.SINGLE, size: 4, color: "808080" }
    : { style: BorderStyle.NONE, size: 0, color: "auto" };
  const most = width - margins.left - margins.right + 24;
  const sum = widths.reduce((total, own) => total + own, 0);
  const share = Math.min(1, most / sum);
  const columns = widths.map((own) => twips(own * share));
  return new Table({
    layout: TableLayoutType.FIXED,
    columnWidths: columns,
    width: {
      size: columns.reduce((total, own) => total + own, 0),
      type: WidthType.DXA,
    },
    indent: {
      size: twips(Math.max(-12, left - margins.left)),
      type: WidthType.DXA,
    },
    borders: {
      top: line,
      bottom: line,
      left: line,
      right: line,
      insideHorizontal: line,
      insideVertical: line,
    },
    rows: rows.map(
      (cells, index) =>
        new TableRow({
          tableHeader: index === 0 && cells.some(({ bold }) => bold),
          cantSplit: true,
          height: {
            value: twips(Math.min(rowHeight, size * 4)),
            rule: HeightRule.ATLEAST,
          },
          children: cells.map(
            ({ text, bold, isRight }, column) =>
              new TableCell({
                width: { size: columns[column], type: WidthType.DXA },
                margins: { left: 70, right: 70, top: 0, bottom: 0 },
                verticalAlign: VerticalAlignTable.CENTER,
                children: [
                  new Paragraph({
                    alignment: isRight
                      ? AlignmentType.RIGHT
                      : AlignmentType.LEFT,
                    children: [writeRun({ text, size, font, bold })],
                  }),
                ],
              }),
          ),
        }),
    ),
  });
};

/** Writes a picture on a line of its own, where it stood across the page. */
const writePicture = (
  { area, jpeg, before }: PictureBlock,
  { margins, width, height }: Part,
  pageBreakBefore: boolean,
): Paragraph => {
  const most = {
    width: width - margins.left - margins.right,
    height: height - margins.top - margins.bottom - 12,
  };
  const [own, tall] = [area.right - area.left, area.bottom - area.top];
  const share = Math.min(1, most.width / own, most.height / tall);
  const middle = (area.left + area.right) / 2;
  const center = (margins.left + width - margins.right) / 2;
  const isCentered = Math.abs(middle - center) < 6;
  return new Paragraph({
    pageBreakBefore,
    alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
    indent: {
      left: isCentered
        ? 0
        : twips(
            Math.min(
              Math.max(0, area.left - margins.left),
              most.width - own * share,
            ),
          ),
    },
    spacing: { before: twips(before), after: 0 },
    children: jpeg
      ? [
          new ImageRun({
            type: "jpg",
            data: jpeg,
            // Word documents give the size of pictures in pixels of 1/96 inch.
            transformation: {
              width: (own * share * 96) / 72,
              height: (tall * share * 96) / 72,
            },
          }),
        ]
      : [],
  });
};

/** Writes the blocks of one page. */
const writePage = (
  blocks: readonly Block[],
  part: Part,
  isNewPage: boolean,
): (Paragraph | Table)[] => {
  if (!blocks.length) return [writeGap(0, isNewPage)];
  return blocks.flatMap((block, index) => {
    const isBreak = isNewPage && index === 0;
    if (block.kind === "text") return writeText(block, part, isBreak);
    if (block.kind === "picture") return writePicture(block, part, isBreak);
    return [
      writeGap(block.before, isBreak),
      writeTable(block, part),
      // Word needs a paragraph after a table at the end of a page.
      ...(index === blocks.length - 1 ? [writeGap(0)] : []),
    ];
  });
};

/** Writes a Word document from what was found on the pages. */
export const writeDocx = async ({
  plan,
  name,
}: {
  plan: Plan;
  name: string;
}): Promise<OutputFile> => {
  const { parts, header, footer, isFirstBare, start, keepPages, body } = plan;
  /** Keeps headings black, as Word would make them blue. */
  const heading = { run: { color: "auto", font: body.font } };
  const document = new Document({
    creator: "",
    lastModifiedBy: "",
    description: "",
    styles: {
      default: {
        document: {
          run: {
            font: fonts(body.font),
            size: Math.round(body.size * 2),
            ...(plan.isHindi && { language: { bidirectional: "hi-IN" } }),
          },
        },
        heading1: heading,
        heading2: heading,
        heading3: heading,
        heading4: heading,
      },
    },
    numbering: {
      config: [
        {
          reference: "dots",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
            },
          ],
        },
      ],
    },
    sections: parts.map((part, index): ISectionOptions => {
      const isWide = part.width > part.height;
      const lines = {
        header: header.map((block) => writeText(block, part, false)),
        footer: footer.map((block) => writeText(block, part, false)),
      };
      const isBare = index === 0 && isFirstBare && keepPages;
      return {
        properties: {
          type: SectionType.NEXT_PAGE,
          titlePage: isBare,
          page: {
            // The library turns the sides around for wide pages.
            size: {
              width: twips(isWide ? part.height : part.width),
              height: twips(isWide ? part.width : part.height),
              orientation: isWide
                ? PageOrientation.LANDSCAPE
                : PageOrientation.PORTRAIT,
            },
            margin: {
              left: twips(part.margins.left),
              right: twips(part.margins.right),
              top: twips(part.margins.top),
              bottom: twips(part.margins.bottom),
              header: twips(part.header),
              footer: twips(part.footer),
            },
            pageNumbers:
              index === 0 && start !== 1 && start >= 0 ? { start } : undefined,
          },
        },
        headers: header.length
          ? {
              default: new Header({ children: lines.header }),
              ...(isBare && {
                first: new Header({ children: [writeGap(0)] }),
              }),
            }
          : undefined,
        footers: footer.length
          ? {
              default: new Footer({ children: lines.footer }),
              ...(isBare && {
                first: new Footer({ children: [writeGap(0)] }),
              }),
            }
          : undefined,
        children: part.pages.flatMap((blocks, page) =>
          writePage(blocks, part, page > 0),
        ),
      };
    }),
  });
  const data = await Packer.toArrayBuffer(document);
  return { name, data: new Uint8Array(data) };
};
