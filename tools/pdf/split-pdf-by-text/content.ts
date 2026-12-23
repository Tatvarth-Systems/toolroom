import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF that holds all payslips, invoices or letters.",
    "Choose a label that was found in the file, such as Employee ID, or type your own.",
    "No label? Draw a box around the text instead, or name a text that only first pages have.",
    "Read through the list of file names and pages, and change the name pattern if you like.",
    "Press Split PDF to save all files together in a ZIP.",
  ],
  sections: [
    {
      heading: "For files that were printed in one go",
      paragraphs: [
        "Payroll, billing and school programs like to put everybody into one long PDF. Sending each person their own part means finding where it starts, cutting it out and typing a file name, over and over. This tool reads the pages and does it in one step.",
        "It looks for the text that tells the documents apart. When that text changes, a new file starts. A payslip that runs over two pages stays in one piece, because a page without the text goes with the page before it.",
      ],
      table: {
        caption: "Three ways to find where a document starts",
        head: ["Way", "Example", "Good when"],
        rows: [
          [
            "By a label",
            "`Employee ID: SC-1041`",
            "The text you need has a word in front of it or above it",
          ],
          [
            "By a place on the page",
            "A name at the top right of every letter",
            "All documents share one layout and there is no label",
          ],
          [
            "By a first page",
            "`Tax invoice` or `Page 1 of`",
            "Only the first page of each document has a heading",
          ],
        ],
      },
    },
    {
      heading: "File names that say what is inside",
      paragraphs: [
        "The pattern `{text}` names each file after what was found, so you get `SC-1041.pdf` and not `part-17.pdf`. Write more around it if you want: `Payslip November {text}` or `{number} {text}`, where the number counts the files.",
        "Signs that file systems refuse are replaced, so invoice 2026/014 becomes `2026-014.pdf`. If two files would get the same name, the second one gets a number.",
      ],
    },
    {
      heading: "Look at the list before you send anything",
      paragraphs: [
        "Payslips and invoices are private, and a page in the wrong file ends up with the wrong person. The list shows every file with its pages before you save, and it names the pages on which nothing was found. Compare the number of files with the number of people you expect.",
        "Each file holds only its own pages. Nothing of the other documents stays hidden in it. To lock the files before sending them, add a password with [Protect PDF](/tools/protect-pdf).",
      ],
    },
    {
      heading: "When the text can't be found",
      paragraphs: [
        "A scan is a picture and has no text to look for. Run it through [OCR PDF](/tools/ocr-pdf) first, and check the names afterwards, since OCR can misread a digit. If every document has the same number of pages, [Split PDF](/tools/split-pdf) with a fixed page count is simpler.",
      ],
    },
  ],
  useCases: [
    "Payroll offices that send each employee their own payslip every month.",
    "Shops and accountants with one export that holds a month of invoices.",
    "Schools that print all report cards or admit cards into one file.",
    "Banks, landlords and clubs that mail the same letter to many people.",
  ],
  faq: [
    {
      question: "How do I split a PDF of payslips by employee?",
      answer:
        "Open the file, choose the label in front of the employee number or name, and check the list. You get one PDF for each employee, named after that number or name.",
    },
    {
      question: "What happens to payslips with two pages?",
      answer:
        "Pages in a row with the same text go into one file. A second page without the text joins the page before it.",
    },
    {
      question:
        "The pages of one customer are spread over the file. Can I join them?",
      answer:
        "Yes. Turn on Join pages with the same text, even when they are apart. All pages of that customer then land in one file, in their old order.",
    },
    {
      question: "Can it send the files by email?",
      answer:
        "No. The tool only makes the files. A mail merge in your email or office program can attach them by name.",
    },
    {
      question: "Do the payslips leave my computer?",
      answer:
        "No. The pages are read and split by your browser, and the ZIP is saved straight to your downloads.",
    },
  ],
});
