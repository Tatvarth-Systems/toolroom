import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your PDF onto the box. If it has a password, type it in.",
    "Choose whether Word should keep the pages or get one running text.",
    "Look at the preview and compare it with the PDF.",
    "Download the Word file and open it in Word, Google Docs or LibreOffice.",
  ],
  sections: [
    {
      heading: "What happens to your PDF",
      paragraphs: [
        "A PDF doesn't know what a paragraph is. It only says which letters stand at which place on the page. To make a document that you can edit, this tool looks at the gaps, sizes and edges and works out which lines belong together, what is a heading and where a table starts.",
        "That is why the Word file gets real headings, lists and tables, not loose lines or text boxes. You can add a sentence and the rest moves along. It also means the tool has to guess, and it can guess wrong, so look through the preview before you rely on it.",
      ],
    },
    {
      heading: "What you get in Word",
      paragraphs: [
        "Simple pages such as letters, contracts, reports and theses come out best. Brochures, magazines and forms with many boxes need more work afterwards.",
      ],
      table: {
        caption: "How parts of a PDF arrive in the Word file",
        head: ["In the PDF", "In Word"],
        rows: [
          [
            "Paragraphs and headings",
            "Text with its size, bold and italic, and Word's heading styles",
          ],
          ["Lists", "Dots become a Word list. Typed numbers stay as they are"],
          ["Tables", "Tables with the same columns. Merged cells are split"],
          ["Pictures", "Pictures at the same size, on a line of their own"],
          [
            "Headers, footers, page numbers",
            "Word headers and footers, if they repeat on most pages",
          ],
          ["Two or more columns", "One column, in reading order"],
          [
            "Fill-in fields",
            "Left out. Flatten the PDF first to keep what was typed in",
          ],
          ["Colours, drawings, charts made of lines", "Left out"],
        ],
      },
    },
    {
      heading: "Scans need one step more",
      paragraphs: [
        "If your PDF came from a scanner or a phone camera, its pages are photos of text. The Word file then only gets those photos. Run the PDF through [OCR PDF](/tools/ocr-pdf) first, which reads the words, and convert the file that you get there.",
        "A quick test is to select a word in the PDF with the mouse. If you can't mark single words, it is a scan.",
        "Filled-in forms are a similar case. What was typed into the fields lies above the page, and [Flatten PDF](/tools/flatten-pdf) turns it into normal text first.",
      ],
    },
    {
      heading: "Do you need Word at all?",
      paragraphs: [
        "To write a date on a form or cover a line, change the PDF itself with the [PDF Editor](/tools/pdf-editor), because every conversion costs some of the layout. If you only want the words, [PDF to Text](/tools/pdf-to-text) is quicker, and for bank statements and price lists [PDF to Excel](/tools/pdf-to-excel) gives you cells to calculate with.",
        "When you are done in Word, [Word to PDF](/tools/word-to-pdf) takes you back.",
      ],
    },
  ],
  useCases: [
    "People who have lost the Word file of their CV and only have the PDF.",
    "Offices that need to change a few clauses of an old contract.",
    "Students who quote longer parts of a paper and want clean paragraphs.",
    "Teachers who adapt a worksheet that was only shared as a PDF.",
  ],
  faq: [
    {
      question: "Is my PDF sent to a server?",
      answer:
        "No. Your browser reads the pages and writes the Word file on your own device. That makes it usable for contracts, payslips and other papers that shouldn't be uploaded.",
    },
    {
      question: "Will the Word file look exactly like the PDF?",
      answer:
        "No. It keeps the text, its order and most of its look, but not every detail of the page. The preview shows you what you get before you download it.",
    },
    {
      question: "Why is the font different?",
      answer:
        "The file names the same font if it is a common one, such as Arial, Calibri or Times New Roman. Other fonts are replaced by a similar one, because the letters inside a PDF can't be used in Word.",
    },
    {
      question: "Does it work with Hindi?",
      answer:
        "Mostly. If the PDF holds Hindi as Unicode, most of the text arrives in Word, but some PDFs, among them those saved by Chrome, don't say in the usual way what their joined letters stand for. Letters can then be missing, so check words with half letters and the sign ि. Old fonts such as Kruti Dev store English letters instead, and the tool tells you when it finds that.",
    },
    {
      question: "Can I convert only some pages?",
      answer:
        "Yes. Type the pages you want, such as 2-5, and the document is made again with only those.",
    },
  ],
});
