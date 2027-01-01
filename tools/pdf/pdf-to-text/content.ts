import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your PDF onto the box. The text appears as soon as the pages are read.",
    "Choose how to write it: paragraphs, line by line, like the page, or Markdown.",
    "Type a page range if you only need a part, such as 12-30.",
    "Tick the box for repeated headers and footers to drop them in a long document.",
    "Copy the text, or download it as a .txt or .md file.",
  ],
  sections: [
    {
      heading: "Why text copied from a PDF falls apart",
      paragraphs: [
        "A PDF doesn't know what a sentence is. It stores small groups of letters and the exact spot where each one is printed. When you select and copy, your viewer has to guess the rest, so you get a line break after every line, words cut in half by hyphens, and two columns mixed into one.",
        "This tool looks at where the letters stand. It joins lines that belong to one paragraph, puts words back together that were split at the end of a line, and reads the left column to its end before it starts the right one.",
      ],
    },
    {
      heading: "Four ways to write the same page",
      paragraphs: [
        "Which form is best depends on what happens to the text next. An essay should come out as paragraphs, while a poem or program code needs its line breaks. Switching between the four is instant, so try them on your own file.",
      ],
      table: {
        caption: "What each form is good for",
        head: ["Form", "Best for", "What it does"],
        rows: [
          [
            "Paragraphs",
            "Articles, letters, books",
            "Joins lines, mends split words and puts a tab where text jumps to another column",
          ],
          [
            "Line by line",
            "Poems, code, quoting by line",
            "Keeps every line break of the page",
          ],
          [
            "Like the page",
            "Forms, receipts, price lists",
            "Fills gaps with spaces, to be read in a font with letters of equal width",
          ],
          [
            "Markdown",
            "Notes, wikis, AI chats",
            "Adds headings, lists, bold and italic text, links and tables",
          ],
        ],
      },
    },
    {
      heading: "Markdown for notes and AI chats",
      paragraphs: [
        "Markdown marks a heading with # and a list with a dash, so the structure survives as plain characters. Note apps such as Obsidian understand it, and AI chats follow a long document better when they can see where its sections start. PDFs rarely say what is a heading, so the tool goes by letter size: text larger than the body becomes a heading, and the largest size becomes the top level.",
        "Tables are written with a header row and one line per entry. If a table is what you came for, [PDF to Excel](/tools/pdf-to-excel) gives you more control over its columns.",
      ],
    },
    {
      heading: "When there is no text to take",
      paragraphs: [
        "A scan or a photo saved as a PDF shows words but holds only a picture, so the tool finds nothing and names those pages. A quick test: if you can't select a single word in your PDF viewer, there is no text in the file. [OCR PDF](/tools/ocr-pdf) reads the words from such pages.",
        "Hindi and Marathi PDFs often store letters in the order they are drawn, which turns कि into िक when you copy. The tool notices this and puts the letters back in order. Text set in old fonts such as Kruti Dev is stored as English letters and has to be converted afterwards.",
      ],
    },
  ],
  useCases: [
    "Quoting a journal article set in two columns without fixing every line.",
    "Giving an AI chat a report as Markdown instead of a messy paste.",
    "Moving an old manual into a wiki or a notes app.",
    "Counting the words of a chapter that you only have as a PDF.",
  ],
  faq: [
    {
      question: "Is my PDF uploaded to convert it?",
      answer:
        "No. Your browser opens the file and reads the text on your own device. That makes it suitable for contracts, medical reports and other papers you wouldn't send to a website.",
    },
    {
      question: "Why does the tool say that my file has no text?",
      answer:
        "The pages are pictures, which is normal for scans and phone photos. Only text recognition (OCR) can turn a picture of words into words. Run the file through OCR PDF first, then come back with the new one.",
    },
    {
      question: "Why do I get strange symbols instead of letters?",
      answer:
        "Some programs save a font without the list that says which shape is which letter. The page looks right, but copied text is nonsense in most programs. Hindi in PDFs made by Chrome is a special case: a few programs can read its joined letters, but this tool loses some of them. It warns you when it finds such letters, and [OCR PDF](/tools/ocr-pdf) can read the page instead.",
    },
    {
      question: "Are the headings in the Markdown always right?",
      answer:
        "Mostly, but check them. They are guessed from the size of the letters, so a large quote can become a heading, and a heading that is only bold stays bold text.",
    },
    {
      question: "Does it keep pictures?",
      answer:
        "No, only words, links and tables. Words that are part of a picture, such as labels in a photographed chart, are left out too.",
    },
  ],
});
