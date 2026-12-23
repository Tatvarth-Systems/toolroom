import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your PDF onto the box to see all its pages.",
    "Click the pages you want. Hold Shift and click to pick a whole run, or type pages such as `1-3, 7`.",
    "Press Odd or Even to pick every second page.",
    "Turn on Save each page as its own file if you need them apart.",
    "Press Extract pages to save the result.",
  ],
  sections: [
    {
      heading: "Send the page, not the document",
      paragraphs: [
        "Somebody asks for page 4 of your bank statement, and the easy way is to send all twelve pages. It is also a good way to share far more than you meant to. Extracting takes the pages that were asked for and leaves the rest with you.",
        "The new file holds the chosen pages and nothing else. Links, bookmarks and form fields that point to other pages are taken out, together with the content behind them, so a curious reader can't dig up the pages you left out.",
      ],
    },
    {
      heading: "Two ways to choose, always in step",
      paragraphs: [
        "Clicking is easiest when you know a page by its look, and typing when you know its number. The box and the pictures follow each other: click three pages and their numbers appear, type a range and the pages light up.",
        "The page numbers are the position in the file, starting at 1. In books and reports the number printed on the page is often different, because the cover and contents aren't counted. The pictures help you check.",
      ],
      table: {
        caption: "What you can type",
        head: ["Text", "Pages"],
        rows: [
          ["`5`", "Only page 5"],
          ["`2-6`", "Pages 2 to 6"],
          ["`10-`", "Page 10 to the end"],
          ["`-3`", "The first three pages"],
          ["`last`", "The last page"],
          ["`1, 4-5, last`", "All of these together"],
        ],
      },
    },
    {
      heading: "The order of the new file",
      paragraphs: [
        "Pages come out in the order of the original, however you clicked them. If you typed `7, 1-3` and want page 7 first, turn on Keep the order I typed. For more than that, [Reorder PDF Pages](/tools/reorder-pdf-pages) lets you drag pages around.",
      ],
    },
    {
      heading: "Extract, split or delete?",
      paragraphs: [
        "These three overlap. Extract when you want a few pages out of many. Use [Delete PDF Pages](/tools/delete-pdf-pages) when you want nearly all of them, because marking the two that must go is less work. Use [Split PDF](/tools/split-pdf) when every page should end up in some file.",
      ],
    },
  ],
  useCases: [
    "Sending one page of a statement or contract instead of the whole document.",
    "Teachers who hand out a single worksheet from a workbook.",
    "Keeping only the front sides of a two-sided scan with the Odd button.",
    "Saving a ticket or invoice out of a long booking confirmation.",
  ],
  faq: [
    {
      question: "How do I save just one page of a PDF?",
      answer:
        "Open the file here, click the page and press Extract pages. The new PDF holds that page only, with its text still selectable.",
    },
    {
      question: "Does the original file change?",
      answer:
        "No. The tool reads your file and saves a new one next to it. The original stays as it was.",
    },
    {
      question: "Can someone recover the pages I left out?",
      answer:
        "Not from the new file. It is built from the chosen pages, and the content of the others isn't copied into it. If a chosen page mentions something private, that is still there, of course.",
    },
    {
      question: "Can I extract pages as pictures?",
      answer:
        "This tool saves PDF pages, which stay sharp at any size. Pictures for a chat or a website need a converter from PDF to images instead.",
    },
  ],
});
