import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop all PDFs that belong together onto the box.",
    "Put them in order. Counting goes from the top of the list to the bottom.",
    "Set the prefix, the first number and how many digits it has.",
    "Choose the place, and add a note such as CONFIDENTIAL if you need one.",
    "Press Add Bates numbers. Several files are saved together as a ZIP.",
  ],
  sections: [
    {
      heading: "What Bates numbers are for",
      paragraphs: [
        "A Bates number gives each page in a set of documents its own fixed name, such as ABC-000123. Lawyers use them when they hand over papers, auditors when they collect receipts, and archives when they sort records. Everyone can then point to exactly the same page, no matter which file it came from or how it was printed.",
        "The name goes back to the Bates machine, a hand stamp of the 1890s that moved on by one with each press. The principle is still the same: one count that never repeats and never skips.",
      ],
    },
    {
      heading: "Choosing a format",
      paragraphs: [
        "The prefix usually names the party or the case. Six or seven digits leave room for a large set, and the zeros in front keep files and lists in the right order when a computer sorts them. A suffix is rarely needed.",
        "When more papers arrive later, start with the number after the last one you used. The tool shows the first and last number of each file before you save, so gaps and repeats are easy to spot.",
      ],
      table: {
        caption: "Common formats for Bates numbers",
        head: ["Example", "Prefix", "Digits"],
        rows: [
          ["ABC000001", "ABC", "6"],
          ["SMITH-0000001", "SMITH-", "7"],
          ["2026-HR-00001", "2026-HR-", "5"],
        ],
      },
    },
    {
      heading: "Keeping track of the set",
      paragraphs: [
        "New files can carry their number range in the name, so you find page ABC-000123 without opening every one. The optional list is a CSV file with each document and its first and last number. It opens in any spreadsheet program and works as an index.",
        "Number copies and keep the originals untouched, because the stamp becomes part of the page. Take out pages that don't belong first, with [Delete PDF Pages](/tools/delete-pdf-pages): removing one later leaves a gap that someone will ask about. The documents are numbered in your browser and aren't uploaded, which matters for files under a duty of confidentiality.",
      ],
    },
  ],
  useCases: [
    "Law firms that prepare documents for the other side.",
    "Accountants who number receipts for an audit.",
    "HR and compliance teams that hand over a set of records.",
    "Archives that give scanned pages a permanent reference.",
  ],
  faq: [
    {
      question: "Can I number several PDFs in one run?",
      answer:
        "Yes. Add as many as you like and put them in order. The count goes on from the last page of one file to the first page of the next.",
    },
    {
      question: "How many digits should I use?",
      answer:
        "Six are enough for 999,999 pages. Use the same number of digits for the whole matter, so the order stays right.",
    },
    {
      question: "Can I add CONFIDENTIAL to each page as well?",
      answer:
        "Yes. Type it as the note and choose another place than the one of the number.",
    },
    {
      question: "Does every page need a number, even empty ones?",
      answer:
        "Usually yes. An empty page with a number shows that nothing is missing. The tool numbers every page of every file.",
    },
    {
      question: "How is this different from page numbers?",
      answer:
        "Page numbers count within one document and start again in the next. Bates numbers run through a whole set and carry a prefix, so each one exists only once.",
    },
  ],
});
