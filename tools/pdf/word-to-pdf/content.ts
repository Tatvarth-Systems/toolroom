import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a .docx file onto the box. Older .doc files have to be saved as .docx first.",
    "Look through the pages. What you see is what goes into the PDF.",
    "Press Save as PDF. Your browser's print window opens.",
    "Choose Save as PDF as the printer and save the file.",
  ],
  sections: [
    {
      heading: "When you don't have Word, or don't want to upload",
      paragraphs: [
        "If you have Word, its own Save as PDF gives the best result, because nobody knows the format better. This tool is for all other moments: a computer without Office, a shared or borrowed laptop, or a contract, payslip or medical letter that shouldn't go to a stranger's server.",
        "The document is opened and drawn by your browser. The PDF is made by the browser as well, through its print window, so the text in it stays real text. You can search it, copy from it and have it read aloud, and Hindi and other scripts come out with their letters joined correctly.",
      ],
    },
    {
      heading: "What is carried over",
      paragraphs: [
        "The tool is still in beta, and Word files can hold almost anything. Letters, reports, applications and contracts usually come out well. The more a document looks like a poster, the more you should check.",
      ],
      table: {
        caption: "How parts of a Word document come out",
        head: ["Part", "In the PDF"],
        rows: [
          [
            "Text, headings, lists, colours, links",
            "Kept, with the sizes and spacing of the document",
          ],
          [
            "Tables and pictures",
            "Kept. Long tables go over several pages, with their header row repeated",
          ],
          [
            "Headers, footers, page numbers",
            "Kept, including a different first page or even pages",
          ],
          ["Footnotes", "Moved to the end of their section"],
          ["Tracked changes", "Shown as accepted. Comments are left out"],
          [
            "Text boxes, SmartArt, charts",
            "May move, look different or be missing",
          ],
        ],
      },
    },
    {
      heading: "Why lines can end in other places",
      paragraphs: [
        "A Word file doesn't store finished pages. It stores text, fonts and rules, and each program lays the pages out again. If your device lacks a font of the document, the browser takes a similar one with slightly wider or narrower letters, and a line or a page can end earlier or later.",
        "Calibri and Cambria come with Office, so phones, Chromebooks and many Macs don't have them. If the page breaks matter, set the document in Arial, Times New Roman or Georgia first, or put page breaks where you need them.",
      ],
    },
    {
      heading: "In the print window",
      paragraphs: [
        "Choose Save as PDF or Save to PDF as the printer. Leave the scale at 100% and turn headers and footers off if your browser adds its own date or address. On an iPhone or iPad, open the preview with two fingers and share it as a file.",
        "The tool sets the paper size from the document. If your browser doesn't take it over, choose the same size there, such as A4 or Letter. Afterwards you can join the PDF with others in [Merge PDF](/tools/merge-pdf) or add a password with [Protect PDF](/tools/protect-pdf).",
      ],
    },
  ],
  useCases: [
    "Students who hand in work as PDF and only have a phone or a Chromebook.",
    "Job seekers who send a CV that has to look the same everywhere.",
    "Offices that turn contracts and letters into PDF without sending them to a website.",
    "Anyone who only wants to look at a .docx file and has no Office.",
  ],
  faq: [
    {
      question: "Is my Word file uploaded?",
      answer:
        "No. Your browser opens the document, draws the pages and makes the PDF. The file stays on your device.",
    },
    {
      question: "Why does a print window open?",
      answer:
        "Browsers can make very good PDFs, but only through printing. The upside is a PDF with real text and sharp letters in every script. Nothing is printed on paper if you choose Save as PDF.",
    },
    {
      question: "Can I convert an old .doc file?",
      answer:
        "Not directly. The format from before 2007 is quite different. Open the file in Word, Google Docs or LibreOffice, save it as .docx, and drop that here.",
    },
    {
      question: "Does it work with documents from Google Docs or LibreOffice?",
      answer:
        "Yes, if you download or save them as .docx. Both can also save as PDF by themselves, which is simpler if you have the document open there.",
    },
    {
      question: "The PDF looks different from Word. What can I do?",
      answer:
        "Check the font first, since a missing font is the usual reason. For documents with many text boxes or a complicated layout, use Word's own Save as PDF.",
    },
  ],
});
