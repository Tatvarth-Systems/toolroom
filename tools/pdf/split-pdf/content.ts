import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box. If it has a password, type it when asked.",
    "Choose how to split it: every few pages, page ranges, bookmarks or file size.",
    "Check the page pictures. The number on each page tells you which new file it goes to.",
    "Press Split PDF. One new file is saved as it is, several come together in a ZIP.",
  ],
  sections: [
    {
      heading: "Four ways to cut a PDF",
      paragraphs: [
        "Most splitting jobs are one of four. Pick the one that fits, and the preview shows the outcome before anything is saved.",
      ],
      table: {
        caption: "Which way to split",
        head: ["Way", "Good for", "Example"],
        rows: [
          [
            "Every few pages",
            "Scans where each document has the same length",
            "40 two-page forms in one scan become 20 files with `2`",
          ],
          [
            "Page ranges",
            "Parts of different length",
            "`1-3, 4-9, 10-` gives three files",
          ],
          [
            "Bookmarks",
            "Books, manuals and reports with chapters",
            "A file for each chapter, named after it",
          ],
          [
            "File size",
            "Email and portals with a limit",
            "A 38 MB file becomes parts below 10 MB",
          ],
        ],
      },
    },
    {
      heading: "Splitting by size, honestly",
      paragraphs: [
        "Some tools divide the size by the number of pages and hope for the best. Here each part is really built and measured, and pages are added until one more would go over your limit. The parts have different numbers of pages because pages differ: a scan can weigh a hundred times as much as a page of text.",
        "A single page can be larger than the limit on its own. It then gets its own file, and you can see its size in the list.",
      ],
    },
    {
      heading: "Ranges can overlap",
      paragraphs: [
        "With page ranges, a page may go to several files: `1-5, 5-9` puts page 5 into both. Each part between commas is one file, so a file always holds one run of pages. If you want a single file with pages from different places, use [Extract PDF Pages](/tools/extract-pdf-pages). To put the same cover page in front of every part, join it on with [Merge PDF](/tools/merge-pdf).",
        "Pages that no range mentions are left out. They stay plain in the preview, so a gap in your ranges is easy to spot.",
      ],
    },
    {
      heading: "What the new files contain",
      paragraphs: [
        "Every part holds only its own pages. A link to a page that went elsewhere is removed, and so is the hidden content of that page. A simple splitter can leave that page inside the file, where it takes up space and can be recovered.",
        "Text stays searchable, form fields stay filled in and pictures keep their quality. The parts have no password, even if the original had one.",
      ],
    },
  ],
  useCases: [
    "Offices that scan a stack of forms at once and need a file for each person.",
    "Anyone whose attachment is over the limit of an email service or portal.",
    "Students who want one chapter of a textbook on their phone, not all 900 pages.",
    "Accountants who separate a year of statements into months.",
  ],
  faq: [
    {
      question: "How do I save every page as a separate PDF?",
      answer:
        "Choose Every few pages and leave the number at 1. You get a ZIP with one file for each page, named after its page number.",
    },
    {
      question: "Can I split a PDF into two halves?",
      answer:
        "Yes. For a file of 20 pages choose Every few pages and type 10, or use the ranges 1-10, 11-20.",
    },
    {
      question: "Why does splitting by bookmarks find nothing?",
      answer:
        "Bookmarks are the outline that PDF readers show beside the pages. Many files, scans above all, have none, even when they have a printed table of contents. Use page ranges for those.",
    },
    {
      question: "How do I open the ZIP file?",
      answer:
        "Windows, macOS, Android and iOS open ZIP files without extra software. You can also save each part separately from the list under the button.",
    },
    {
      question: "Is my file sent to a server?",
      answer:
        "No. The PDF is read and cut on your device by your browser, and the new files are saved straight to your downloads.",
    },
  ],
});
