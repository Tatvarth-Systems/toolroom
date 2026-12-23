import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box. The report appears by itself.",
    "Read Good to know first. It lists what could cause trouble.",
    "Look up page sizes, fonts, limits and links in the sections below.",
    "Save attached files, or copy the whole report as text.",
  ],
  sections: [
    {
      heading: "Questions this page answers",
      paragraphs: [
        "Is this page really A4? Will the print shop have my font? Why can't I copy the text? Who made this file, and is something hidden in it? The answers are all in the PDF, but most viewers show only a few of them, spread over several windows.",
        "The inspector reads the file and puts everything on one page. It changes nothing, and links to a fitting tool where one can help.",
      ],
    },
    {
      heading: "Before you print",
      paragraphs: [
        "Three things cause most trouble at a print shop. Fonts that aren't in the file are replaced with similar ones, and lines break in other places. Pages of mixed sizes come out scaled or on the wrong paper. And limits on printing can stop the job altogether. You find all three in the report, with the pages they are on.",
      ],
      table: {
        caption: "What the state of a font means",
        head: ["State", "What happens elsewhere"],
        rows: [
          ["In the file", "Looks the same on every device"],
          [
            "Only the letters in use",
            "Looks the same, but new text can't be typed in this font",
          ],
          ["Not in the file", "Another font is used, and the look can change"],
        ],
      },
    },
    {
      heading: "Before you open or trust a file",
      paragraphs: [
        "A PDF can hold small programs, links that start something, and other files. Most of them are harmless: forms use scripts to add up numbers, and invoices carry their data as an attachment. Still, it is good to know before you click. All addresses behind links are listed in full, so you see where a button really leads.",
        "The report describes what is there. It isn't a virus scan, and it doesn't check whether a digital signature is valid. If you don't know the sender and the file asks you to do something, ask them first.",
        "To see what takes up the space in a large file, use the [PDF Size Analyzer](/tools/pdf-size-analyzer). To change or remove title, author and dates, open the [PDF Metadata Editor](/tools/pdf-metadata-editor).",
      ],
    },
  ],
  useCases: [
    "Designers who check a file before it goes to print.",
    "Developers who want to know what a program has written.",
    "Office staff who get an invoice with an attached data file.",
    "Anyone who received a PDF that behaves oddly.",
  ],
  faq: [
    {
      question: "How do I find out the page size of a PDF?",
      answer:
        "Drop it here and look under Pages. Sizes are given in millimeters with the name of the paper. If pages differ, each size is listed with its page numbers.",
    },
    {
      question: "How do I get files out that are attached to a PDF?",
      answer:
        "They are listed under Attached files with a button to save them. Several files come as a ZIP. They are saved exactly as they were put in.",
    },
    {
      question: "What does PDF/A mean?",
      answer:
        "It is a standard for files that should still open the same way in decades. The report shows whether the file claims to follow it. Whether it really does takes a special checking program.",
    },
    {
      question: "Why does it say that there is no text?",
      answer:
        "The pages are pictures, usually from a scanner. You can read them, but a computer sees only dots, so searching and copying don't work.",
    },
    {
      question: "Is the file sent anywhere for the check?",
      answer:
        "No. It is read by your browser on your device. Links in the file aren't opened either, only listed.",
    },
  ],
});
