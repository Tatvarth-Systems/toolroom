import {
  PDFDocument,
  PDFHexString,
  PDFString,
  rgb,
  StandardFonts,
  type PDFDict,
  type PDFFont,
  type PDFPage,
} from "@cantoo/pdf-lib";

import { saveDocument, type OutputFile } from "./document";
import { name } from "./structure";
import { NO_PROPERTIES, writePacket, writeXmp } from "./xmp";

const INK = rgb(0.11, 0.1, 0.09);
const GREY = rgb(0.34, 0.33, 0.31);
const A4 = [595.28, 841.89] as [number, number];

/** Starts a file with the two fonts all samples use. */
const start = async (title: string) => {
  const document = await PDFDocument.create({ updateMetadata: false });
  document.setTitle(title);
  const [regular, bold] = await Promise.all([
    document.embedFont(StandardFonts.Helvetica),
    document.embedFont(StandardFonts.HelveticaBold),
  ]);
  return { document, regular, bold };
};

/** Writes paragraphs below each other, broken into lines, and gives the height of the next one. */
const write = (
  page: PDFPage,
  font: PDFFont,
  paragraphs: readonly string[],
  top: number,
): number => {
  let y = top;
  for (const paragraph of paragraphs) {
    let line = "";
    for (const word of `${paragraph} \n`.split(" ")) {
      const longer = `${line} ${word}`.trim();
      if (word !== "\n" && font.widthOfTextAtSize(longer, 11.5) <= 451) {
        line = longer;
        continue;
      }
      page.drawText(line, { x: 72, y, size: 11.5, font, color: INK });
      line = word;
      y -= 17;
    }
    y -= 10;
  }
  return y;
};

/** Makes a rental file with details one wouldn't pass on. All of them are made up. */
export const makePrivate = async (): Promise<OutputFile> => {
  const { document, regular, bold } = await start("Sample rental file");
  document.setAuthor("Asha Sample");
  const first = document.addPage(A4);
  first.drawText("Application for the flat", {
    x: 72,
    y: 752,
    size: 22,
    font: bold,
    color: INK,
  });
  const below = write(
    first,
    regular,
    [
      "A sample. All names, numbers and addresses are made up.",
      "Dear Mr. Example,",
      "thank you for showing us the flat in 12 Example Street. We would like to rent it from 1 April. My husband Ravi Sample and I both work in the city, and we have no pets.",
      "You asked for some details. My PAN is ABCPE1234F and my Aadhaar number is 2345 6789 0123. The deposit will come from my account no. 50100234567890 at Sample Bank, IFSC SMPL0001234.",
      "You can reach me on 98765 43210 or write to asha.sample@mail.example. My husband's number is 91234 56780.",
      "Kind regards,",
      "Asha Sample",
    ],
    720,
  );
  first.drawText("For the landlord only: income 84,000 a month", {
    x: 72,
    y: below - 20,
    size: 10,
    font: regular,
    color: GREY,
  });
  const second = document.addPage(A4);
  second.drawText("Notes from the visit", {
    x: 72,
    y: 752,
    size: 18,
    font: bold,
    color: INK,
  });
  write(
    second,
    regular,
    [
      "Asha Sample came on Saturday at 11. She liked the kitchen and asked about parking.",
      "Call back on 98765 43210 before Friday. The other applicants haven't answered yet.",
    ],
    720,
  );
  return { name: "sample-rental-file.pdf", data: await saveDocument(document) };
};

const TERMS: readonly (readonly [string, string])[] = [
  [
    "1. The work. Sample Studio designs a website with up to eight pages for the client. Texts and photos come from the client.",
    "1. The work. Sample Studio designs a website with up to ten pages for the client. Texts and photos come from the client.",
  ],
  [
    "2. Time. Work starts on 4 May and ends by 30 June. If texts or photos are late, the end moves by the same number of days.",
    "2. Time. Work starts on 4 May and ends by 15 July. If texts or photos are late, the end moves by the same number of days.",
  ],
  [
    "3. Price. The price is 48,000. Half is due at the start and half when the website is finished.",
    "3. Price. The price is 52,000. Half is due at the start and half when the website is finished.",
  ],
  [
    "4. Changes. Two rounds of changes are part of the price. Further changes are agreed in writing before they begin.",
    "4. Changes. Two rounds of changes are part of the price.",
  ],
  [
    "5. Rights. Once everything is paid, the client may use the design without a time limit.",
    "5. Rights. Once everything is paid, the client may use the design without a time limit.",
  ],
  [
    "",
    "6. Ending early. Either side can end this agreement with two weeks' notice. Work done until then is paid.",
  ],
];

/** Makes two versions of an agreement that differ in a few places, one of them easy to miss. */
export const makeVersions = async (): Promise<OutputFile[]> =>
  Promise.all(
    ["old", "new"].map(async (version, side) => {
      const { document, regular, bold } = await start("Sample agreement");
      const page = document.addPage(A4);
      page.drawText("Service agreement", {
        x: 72,
        y: 752,
        size: 24,
        font: bold,
        color: INK,
      });
      write(
        page,
        regular,
        [
          "A sample. Names and amounts are made up.",
          ...TERMS.map((term) => term[side]).filter(Boolean),
        ],
        716,
      );
      const last = document.addPage(A4);
      last.drawText("Signatures", {
        x: 72,
        y: 752,
        size: 18,
        font: bold,
        color: INK,
      });
      write(
        last,
        regular,
        ["Both sides have read this agreement and accept it."],
        720,
      );
      if (side)
        last.drawRectangle({
          x: 72,
          y: 560,
          width: 120,
          height: 60,
          borderColor: rgb(0.1, 0.3, 0.7),
          borderWidth: 2,
        });
      return {
        name: `sample-agreement-${version}.pdf`,
        data: await saveDocument(document),
      };
    }),
  );

/** Makes a draft that people worked on: with fields, comments, an attachment and details about its author. */
export const makeDraft = async (): Promise<OutputFile> => {
  const { document, regular, bold } = await start("Sample draft");
  const { context, catalog } = document;
  const page = document.addPage(A4);
  page.drawText("Order for the summer fair", {
    x: 72,
    y: 752,
    size: 22,
    font: bold,
    color: INK,
  });
  write(
    page,
    regular,
    [
      "A sample draft, made on your device. The names in it are made up.",
      "Forty tables and one hundred and sixty chairs are needed on the morning of 6 June. The price list is attached to this file.",
      "Details are on www.example.com.",
    ],
    716,
  );
  const form = document.getForm();
  ["Ordered by", "Phone"].forEach((label, index) => {
    const y = 520 - index * 56;
    page.drawText(label, { x: 72, y: y + 30, size: 10, font: regular });
    const field = form.createTextField(label);
    field.setText(["A. Sample", "555 0100"][index]);
    field.addToPage(page, {
      x: 72,
      y,
      width: 240,
      height: 24,
      font: regular,
      borderColor: GREY,
      borderWidth: 0.8,
    });
    field.setFontSize(11);
  });
  const check = form.createCheckBox("Delivery");
  check.addToPage(page, { x: 72, y: 420, width: 14, height: 14 });
  check.check();
  page.drawText("Please deliver", { x: 94, y: 423, size: 11, font: regular });

  /** Puts a comment with its picture on the page. */
  const comment = (
    settings: Record<string, string | number | number[]>,
    [x0, y0, x1, y1]: [number, number, number, number],
    code: string,
    words: { person: string; text: string },
  ) => {
    const picture = context.register(
      context.flateStream(code, {
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, 0, x1 - x0, y1 - y0],
        Resources: { ExtGState: { G: { ca: 0.45, BM: "Multiply" } } },
      }),
    );
    const dict = context.obj({
      Type: "Annot",
      Rect: [x0, y0, x1, y1],
      F: 4,
      AP: { N: picture },
      ...settings,
    }) as PDFDict;
    dict.set(name("T"), PDFHexString.fromText(words.person));
    dict.set(name("Contents"), PDFHexString.fromText(words.text));
    page.node.addAnnot(context.register(dict));
  };
  comment(
    {
      Subtype: "Highlight",
      C: [1, 0.85, 0.2],
      QuadPoints: [70, 698, 200, 698, 70, 683, 200, 683],
    },
    [70, 683, 200, 698],
    "/G gs 1 0.85 0.2 rg 0 0 130 15 re f",
    { person: "B. Sample", text: "Is forty enough? Last year we needed more." },
  );
  comment(
    { Subtype: "Text", Name: "Note", C: [1, 0.85, 0.2] },
    [530, 690, 550, 710],
    "1 0.85 0.2 rg 0.3 G 1 1 18 18 re B 5 13 m 15 13 l 5 9 m 15 9 l 5 5 m 11 5 l S",
    { person: "A. Sample", text: "Ask the school for the price of last year." },
  );
  comment(
    { Subtype: "Square", C: [0.8, 0.1, 0.1] },
    [60, 405, 200, 445],
    "0.8 0.1 0.1 RG 2 w 1 1 138 38 re S",
    { person: "B. Sample", text: "Only if it is free." },
  );
  page.node.addAnnot(
    context.register(
      context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [130, 620, 230, 640],
        Border: [0, 0, 0],
        A: { S: "URI", URI: PDFString.of("https://www.example.com/") },
      }),
    ),
  );
  await document.attach(
    new TextEncoder().encode("Item,Price\nTable,120\nChair,15\n"),
    "prices.csv",
    { mimeType: "text/csv", description: "Prices" },
  );
  const info = context.lookup(context.trailerInfo.Info) as PDFDict;
  info.set(name("Company"), PDFHexString.fromText("Sample Events"));
  document.setAuthor("A. Sample");
  document.setCreator("Sample Writer 3.1");
  document.setProducer("Sample PDF Maker");
  document.setKeywords(["order", "draft", "internal"]);
  const [created, modified] = [
    "2026-03-02T09:15:00+05:30",
    "2026-03-09T18:40:00+05:30",
  ];
  document.setCreationDate(new Date(created));
  document.setModificationDate(new Date(modified));
  writePacket(
    document,
    writeXmp({
      ...NO_PROPERTIES,
      title: "Sample draft",
      author: "A. Sample",
      keywords: "order draft internal",
      creator: "Sample Writer 3.1",
      producer: "Sample PDF Maker",
      created,
      modified,
    }),
  );
  catalog.set(name("Lang"), PDFString.of("en"));
  page.node.set(
    name("PieceInfo"),
    context.obj({ SampleWriter: { LastModified: PDFString.of(modified) } }),
  );
  return { name: "sample-draft.pdf", data: await saveDocument(document) };
};

/** Makes a locked letter that opens with the password "sample". */
export const makeLocked = async (): Promise<OutputFile> => {
  const { document, regular, bold } = await start("Sample payslip");
  const page = document.addPage(A4);
  page.drawText("Payslip for May", {
    x: 72,
    y: 752,
    size: 22,
    font: bold,
    color: INK,
  });
  write(
    page,
    regular,
    [
      "A sample. The company and all amounts are made up.",
      "Asha Sample worked 21 days for Sample Company and gets 48,500.",
    ],
    716,
  );
  document.encrypt({
    userPassword: "sample",
    ownerPassword: "sample owner",
    permissions: { printing: "highResolution", copying: false },
  });
  return { name: "sample-payslip.pdf", data: await saveDocument(document) };
};
