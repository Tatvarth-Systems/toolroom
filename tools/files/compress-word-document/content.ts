import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your .docx file, or several at once.",
    "Choose For printing if the document goes on paper, or a smaller setting for sending.",
    "Press Make smaller.",
    "Open the copy, check the pictures, and send it.",
  ],
  sections: [
    {
      heading: "It is almost always the pictures",
      paragraphs: [
        "A thousand pages of plain text fit into a few megabytes. If a report, thesis or application has 40 MB, it holds photos or scans in full size. Dragging a corner in Word makes a picture look smaller on the page, but the file keeps all of it.",
        "Here, every picture is brought down to what its size on the page needs. Words, headings, tables, page breaks and the table of contents aren't touched, so page numbers stay the same.",
      ],
    },
    {
      heading: "How many pixels a page needs",
      paragraphs: [
        "A photo across a whole A4 page with normal margins is about 16 cm wide. These are the widths it gets.",
        "Smaller pictures get fewer pixels in the same proportion. A picture that has fewer than this already keeps the ones it has, since adding pixels would only make the file larger without making it sharper.",
      ],
      table: {
        caption: "Pixels for a picture 16 cm wide",
        head: ["Setting", "Width", "Looks"],
        rows: [
          ["For printing", "About 1,390 pixels", "Sharp on paper"],
          ["For screens", "About 940 pixels", "Good on screen, fine on paper"],
          ["Smallest", "About 600 pixels", "Good at 100%, soft when enlarged"],
        ],
      },
    },
    {
      heading: "Scans with small print",
      paragraphs: [
        "A scanned certificate or contract is a picture as well, even if it shows text. Take the setting for printing, and zoom in on the smallest letters before you send the file. If a scan fills the whole document, a PDF is the better container. [Images to PDF](/tools/images-to-pdf) puts scans together without Word.",
      ],
    },
    {
      heading: "If it is still too large",
      paragraphs: [
        "The result shows what is left. Embedded fonts can take several megabytes: in Word for Windows, you turn them off in the options under Save. Embedded Excel tables carry the whole workbook, so paste them as a picture or a plain table instead.",
        "Many offices accept a PDF too. Turn the document into one with [Word to PDF](/tools/word-to-pdf), which also makes sure that it looks the same everywhere.",
      ],
    },
  ],
  useCases: [
    "Uploading a thesis or an assignment to a portal with a limit.",
    "Mailing a report with photos of a building site.",
    "Sending an application with scanned certificates.",
    "Shrinking templates that a whole team uses.",
  ],
  faq: [
    {
      question: "Does the layout change?",
      answer:
        "No. Pictures keep their place and size on the page. Only the number of pixels behind them changes.",
    },
    {
      question: "Does Word have this built in?",
      answer:
        "Yes, the desktop versions do: click a picture, then Compress Pictures. This page is for you if you have no desktop Word, or want to do several files in one go.",
    },
    {
      question: "Do comments and tracked changes survive?",
      answer:
        "Yes, everything but the pictures is copied as it is. To take comments and names out, use the [Office Metadata Remover](/tools/office-metadata-remover).",
    },
    {
      question: "Why did my file hardly shrink?",
      answer:
        "Its pictures fit the page already, or it has none. Then the page says so and gives you nothing worse than what you had.",
    },
  ],
});
