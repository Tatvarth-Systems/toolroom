import {
  PDFDocument,
  rgb,
  StandardFonts,
  type PDFFont,
  type PDFPage,
} from "@cantoo/pdf-lib";

import { saveDocument, type OutputFile } from "./document";

const INK = rgb(0.11, 0.1, 0.09);
const GREY = rgb(0.34, 0.33, 0.31);
const PALE = rgb(0.97, 0.965, 0.96);

const A4 = [595.28, 841.89] as [number, number];

/** Breaks text into lines that fit a width. */
const wrap = (text: string, font: PDFFont, size: number, width: number) =>
  text.split(" ").reduce<string[]>(
    (lines, word) => {
      const longer = `${lines[lines.length - 1]} ${word}`.trim();
      if (font.widthOfTextAtSize(longer, size) > width) lines.push(word);
      else lines[lines.length - 1] = longer;
      return lines;
    },
    [""],
  );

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

const CHAPTERS = [
  "Why we met",
  "What we heard",
  "What we agreed",
  "Who does what",
  "Next steps",
];

const SENTENCES = [
  "This handout is a sample, made on your device so you can try the tool.",
  "Its pages have no numbers, no header and no footer yet.",
  "The team looked at the last three months and found that most delays came from waiting for papers.",
  "Two people will collect open questions every Friday and answer them by Monday.",
  "Everything else stays as it is until the next meeting in spring.",
];

/** Makes a handout without page numbers, headers or footers. */
export const makePlain = async (): Promise<OutputFile> => {
  const { document, regular, bold } = await start("Sample handout");
  CHAPTERS.forEach((chapter, index) => {
    const page = document.addPage(A4);
    page.drawText(chapter, { x: 72, y: 730, size: 24, font: bold, color: INK });
    let y = 690;
    for (let part = 0; part < 5; part += 1) {
      const text = [0, 1, 2]
        .map((step) => SENTENCES[(index + part * 2 + step) % SENTENCES.length])
        .join(" ");
      for (const line of wrap(text, regular, 12, 451)) {
        page.drawText(line, { x: 72, y, size: 12, font: regular, color: INK });
        y -= 18;
      }
      y -= 12;
    }
  });
  return { name: "sample-handout.pdf", data: await saveDocument(document) };
};

const CLAUSES = [
  [
    "1. The work",
    "Sample Studio designs a website with up to eight pages for the client. Texts and photos come from the client.",
  ],
  [
    "2. Time",
    "Work starts on 4 May and ends by 30 June. If texts or photos are late, the end moves by the same number of days.",
  ],
  [
    "3. Price",
    "The price is 48,000. Half is due at the start and half when the website is finished.",
  ],
  [
    "4. Changes",
    "Two rounds of changes are part of the price. Further changes are agreed in writing before they begin.",
  ],
  [
    "5. Rights",
    "Once everything is paid, the client may use the design without a time limit.",
  ],
];

/** Makes an agreement between two made-up parties, with lines to sign on. */
export const makeAgreement = async (): Promise<OutputFile> => {
  const { document, regular, bold } = await start("Sample agreement");
  let page = document.addPage(A4);
  /** Writes one line. */
  const put = (
    text: string,
    x: number,
    y: number,
    { font = regular, size = 11.5, color = INK } = {},
  ) => page.drawText(text, { x, y, size, font, color });
  put("Service agreement", 72, 752, { font: bold, size: 24 });
  put("A sample. Names and amounts are made up.", 72, 730, {
    size: 10,
    color: GREY,
  });
  put("Between Sample Studio, 1 Demo Market, Sample City", 72, 696);
  put(
    "and Example Traders, 12 Example Street, Sample City (the client)",
    72,
    679,
  );
  let y = 640;
  for (const [title, text] of CLAUSES) {
    put(title, 72, y, { font: bold, size: 13 });
    y -= 20;
    for (const line of wrap(text, regular, 11.5, 451)) {
      put(line, 72, y);
      y -= 17;
    }
    y -= 16;
  }
  page = document.addPage(A4);
  put("Signatures", 72, 752, { font: bold, size: 18 });
  put("Both sides have read this agreement and accept it.", 72, 724);
  [
    ["For Sample Studio", 72],
    ["For the client", 320],
  ].forEach(([party, x]) => {
    const left = x as number;
    put(party as string, left, 672, { font: bold });
    ["Signature", "Name", "Date"].forEach((label, row) => {
      const at = 600 - row * 62;
      page.drawLine({
        start: { x: left, y: at },
        end: { x: left + 200, y: at },
        thickness: 0.8,
        color: INK,
      });
      put(label, left, at - 14, { size: 9, color: GREY });
    });
  });
  return { name: "sample-agreement.pdf", data: await saveDocument(document) };
};

/** Makes a form with every usual kind of field. */
export const makeForm = async (): Promise<OutputFile> => {
  const { document, regular, bold } = await start("Sample form");
  const form = document.getForm();
  const page: PDFPage = document.addPage(A4);
  /** Writes a label. */
  const put = (text: string, x: number, y: number, size = 10, font = regular) =>
    page.drawText(text, { x, y, size, font, color: INK });
  const look = {
    borderColor: GREY,
    borderWidth: 0.8,
    backgroundColor: PALE,
    textColor: INK,
    font: regular,
  };
  put("Library membership", 60, 760, 24, bold);
  put("A sample form. The library is made up.", 60, 740, 10);

  /** Adds a labelled text box. */
  const box = (
    key: string,
    label: string,
    [x, y, width, height]: [number, number, number, number],
    change?: (field: ReturnType<typeof form.createTextField>) => void,
  ) => {
    put(label, x, y + height + 5);
    const field = form.createTextField(key);
    change?.(field);
    field.addToPage(page, { x, y, width, height, ...look });
    if (!field.isCombed()) field.setFontSize(11);
  };
  box("name", "Full name", [60, 680, 300, 24], (field) =>
    field.enableRequired(),
  );
  box("birth", "Date of birth", [380, 680, 155, 24]);
  box("email", "Email", [60, 628, 300, 24]);
  box("phone", "Phone", [380, 628, 155, 24]);
  box("address", "Address", [60, 540, 475, 60], (field) =>
    field.enableMultiline(),
  );
  box(
    "card",
    "Old card number, if you have one",
    [60, 488, 240, 24],
    (field) => {
      field.setMaxLength(8);
      field.enableCombing();
    },
  );

  put("Branch", 330, 517);
  const branch = form.createDropdown("branch");
  branch.addOptions(["Central", "Riverside", "Hill Road", "Old Town"]);
  branch.select("Central");
  branch.addToPage(page, { x: 330, y: 488, width: 205, height: 24, ...look });
  branch.setFontSize(11);

  put("Membership", 60, 452, 11, bold);
  const kind = form.createRadioGroup("membership");
  ["Adult", "Student", "Family"].forEach((label, index) => {
    const x = 60 + index * 120;
    kind.addOptionToPage(label, page, {
      x,
      y: 426,
      width: 14,
      height: 14,
      ...look,
    });
    put(label, x + 20, 429, 11);
  });

  put("I would like to", 60, 392, 11, bold);
  ["Get news by email", "Join the reading group", "Help at events"].forEach(
    (label, index) => {
      const check = form.createCheckBox(`wish ${index + 1}`);
      check.addToPage(page, {
        x: 60,
        y: 366 - index * 24,
        width: 14,
        height: 14,
        ...look,
      });
      put(label, 80, 369 - index * 24, 11);
    },
  );
  box("notes", "Anything else?", [60, 220, 475, 60], (field) =>
    field.enableMultiline(),
  );
  put("Signature", 60, 130, 10);
  page.drawLine({
    start: { x: 60, y: 145 },
    end: { x: 300, y: 145 },
    thickness: 0.8,
    color: INK,
  });
  form.updateFieldAppearances(regular);
  return { name: "sample-form.pdf", data: await saveDocument(document) };
};

/** Made-up people of the sample payslips. The second value is the number of pages each one gets. */
const PEOPLE: readonly [string, number, string][] = [
  ["Asha Sample", 1, "Sales"],
  ["Ravi Example", 2, "Transport"],
  ["Meera Demo", 1, "Office"],
  ["Joseph Test", 1, "Sales"],
  ["Farah Model", 2, "Workshop"],
  ["Kiran Draft", 1, "Office"],
];

/** Makes the payslips of a small company in one file, as payroll programs print them. */
export const makePayslips = async (): Promise<OutputFile> => {
  const { document, regular, bold } = await start("Sample payslips");
  PEOPLE.forEach(([person, count, team], index) => {
    for (let part = 0; part < count; part += 1) {
      const page = document.addPage(A4);
      /** Writes one line. */
      const put = (
        text: string,
        x: number,
        y: number,
        size = 11,
        font = regular,
      ) => page.drawText(text, { x, y, size, font, color: INK });
      put("Sample Company", 56, 780, 18, bold);
      put(
        "Payslip for November 2026. All names and amounts are made up.",
        56,
        760,
      );
      if (part) {
        put("Notes to the payslip", 56, 715, 13, bold);
        put("Overtime is paid with the salary of the next month.", 56, 690);
        continue;
      }
      put("Employee ID:", 56, 715, 11, bold);
      put(`SC-${1041 + index * 7}`, 150, 715);
      put("Name:", 56, 697, 11, bold);
      put(person, 150, 697);
      put("Team:", 330, 715, 11, bold);
      put(team, 400, 715);
      put("Month:", 330, 697, 11, bold);
      put("November 2026", 400, 697);
      const pay = 32000 + index * 2750;
      [
        ["Basic pay", pay],
        ["Travel allowance", 1800],
        ["Provident fund", -Math.round(pay * 0.12)],
        ["Net pay", pay + 1800 - Math.round(pay * 0.12)],
      ].forEach(([text, amount], row) => {
        const y = 650 - row * 22;
        page.drawRectangle({
          x: 50,
          y: y - 7,
          width: 495,
          height: 22,
          color: row % 2 ? rgb(1, 1, 1) : PALE,
        });
        const font = row === 3 ? bold : regular;
        put(String(text), 56, y, 11, font);
        const written = Number(amount).toLocaleString("en-IN");
        put(written, 536 - font.widthOfTextAtSize(written, 11), y, 11, font);
      });
    }
  });
  return { name: "sample-payslips.pdf", data: await saveDocument(document) };
};

/** Makes a proposal of a few pages with headings, lists, a table and page numbers. */
export const makeProposal = async (): Promise<OutputFile> => {
  const { GOALS, PARTS, PLOTS, STEPS, SUBTITLE, TITLE } =
    await import("../_word/proposal");
  const { document, regular, bold } = await start("Sample proposal");
  const [left, right] = [70, A4[0] - 70];
  let page = document.addPage(A4);
  let y = 760;
  /** Goes down, and on to a new page at the end of one. */
  const move = (space: number) => {
    y -= space;
    if (y > 90) return;
    page = document.addPage(A4);
    y = 750;
  };
  /** Writes a text over as many lines as it needs. */
  const put = (text: string, size = 11, font = regular, indent = 0) =>
    wrap(text, font, size, right - left - indent).forEach((line) => {
      page.drawText(line, { x: left + indent, y, size, font, color: INK });
      move(size * 1.4);
    });
  put(TITLE, 24, bold);
  put(SUBTITLE);
  PARTS.forEach(([title, text], part) => {
    move(14);
    if (y < 180) move(200);
    put(title, 15, bold);
    y -= 4;
    put(text);
    y -= 6;
    /** Writes the entries of a list with their marks. */
    const list = (entries: readonly string[], mark: (at: number) => string) =>
      entries.forEach((entry, at) => {
        page.drawText(mark(at), { x: left + 14, y, size: 11, font: regular });
        put(entry, 11, regular, 32);
      });
    if (part === 0) list(GOALS, () => "\u2022");
    if (part === PARTS.length - 1) list(STEPS, (at) => `${at + 1}.`);
    if (part !== 1) return;
    const columns = [left, left + 220, left + 330, right];
    const top = y + 8;
    PLOTS.forEach((cells, row) => {
      const font = row ? regular : bold;
      cells.forEach((cell, column) => {
        const x =
          column === 1
            ? columns[2] - 6 - font.widthOfTextAtSize(cell, 11)
            : columns[column] + 6;
        page.drawText(cell, { x, y: top - 14 - row * 20, size: 11, font });
      });
    });
    const bottom = top - PLOTS.length * 20;
    const line = { thickness: 0.6, color: GREY };
    PLOTS.concat([[]]).forEach((_, row) =>
      page.drawLine({
        start: { x: left, y: top - row * 20 },
        end: { x: right, y: top - row * 20 },
        ...line,
      }),
    );
    for (const x of columns)
      page.drawLine({ start: { x, y: top }, end: { x, y: bottom }, ...line });
    y = bottom - 10;
  });
  document.getPages().forEach((own, index, all) => {
    const text = `Page ${index + 1} of ${all.length}`;
    const x = A4[0] / 2 - regular.widthOfTextAtSize(text, 9) / 2;
    own.drawText(text, { x, y: 40, size: 9, font: regular, color: GREY });
    own.drawText("Sample proposal, all names are made up", {
      x: left,
      y: 800,
      size: 9,
      font: regular,
      color: GREY,
    });
  });
  return { name: "sample-proposal.pdf", data: await saveDocument(document) };
};
