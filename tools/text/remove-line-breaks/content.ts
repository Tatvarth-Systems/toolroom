import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste text copied from a PDF, an email, a website or a chat, or open a text file.",
    "Choose Keep paragraphs to join lines but keep blank-line gaps, or Join into one line to remove every break.",
    "Keep Rejoin hyphenated words on to mend words that were split across two lines.",
    "Copy the joined text or download it, then paste it where you need it.",
  ],
  sections: [
    {
      heading: "Why text from a PDF has line breaks everywhere",
      paragraphs: [
        "A PDF stores text the way it is laid out on the page, line by line, not as flowing paragraphs. When you copy from it, each line on the page arrives with its own line break, so a paragraph pasted into an email, a form or a document stays chopped into short lines. Old emails wrapped at a fixed width, subtitles and text copied from some websites have the same problem.",
        "Removing the breaks by hand means pressing Delete and Space at the end of every line. This tool does it for the whole text at once: lines inside a paragraph are joined with a space, and the empty lines between paragraphs are kept so your text keeps its shape.",
      ],
    },
    {
      heading: "Keeping paragraphs and lists intact",
      paragraphs: [
        "With Keep paragraphs, an empty line marks the end of a paragraph. Several empty lines in a row become one, and everything between them is joined. Lines that start with a bullet such as `•` or `-`, or a number such as `1.` or `2)`, stay on their own line, so lists survive. Untick Keep list items to join them too.",
        "Some PDFs don't leave an empty line between paragraphs. Tick New line after each sentence end and the tool starts a new line whenever a line ends with a full stop, question mark, exclamation mark, colon, semicolon or closing bracket or quote and the next one starts with a capital or a number. That guess is right for most documents but can also split a paragraph where a line happened to end with a sentence, so check the result. Join into one line ignores all of this and gives one continuous line, which suits spreadsheet cells, form fields and search boxes.",
      ],
    },
    {
      heading: "Words broken across two lines",
      paragraphs: [
        "Justified text in books and papers often breaks long words with a hyphen at the end of a line, such as `infor-` followed by `mation`. With Rejoin hyphenated words on, a line that ends in a letter and a hyphen is joined to the next without a space, and when the next line starts with a small letter the hyphen is removed, giving `information`. When the next line starts with a capital, as in `Jean-` and `Paul`, the hyphen is kept.",
        "The one case it can't tell apart is a genuinely hyphenated word that happens to break at its hyphen, such as `well-` and `known`, which becomes `wellknown`. These are rare, but search the result for compound words if accuracy matters. Untick the option to keep every hyphen and join with a space instead.",
      ],
      table: {
        caption: "How lines are joined",
        head: ["Line ends with", "Next line starts with", "Result"],
        rows: [
          ["`brown`", "`fox`", "`brown fox`"],
          ["`infor-`", "`mation`", "`information`"],
          ["`Jean-`", "`Paul`", "`Jean-Paul`"],
          ["Anything", "`• item` or `1. item`", "Kept on its own line"],
          ["Anything", "An empty line", "New paragraph"],
        ],
      },
    },
    {
      heading: "Spaces and other languages",
      paragraphs: [
        "Tidy spaces collapses repeated spaces and trims each line before joining, so you don't get double spaces where the breaks were. For Chinese, Japanese and Thai, which are written without spaces between words, untick Put a space where breaks were so the lines join directly. For deeper cleanup, such as curly quotes, invisible characters or leftover Markdown symbols, run the result through the [Text Cleaner](/tools/text-cleaner), and for stray double spaces alone use [Remove Extra Spaces](/tools/remove-extra-spaces).",
      ],
    },
  ],
  useCases: [
    "Students pasting quotes and passages from PDF papers into notes and essays.",
    "Office staff copying paragraphs from scanned or exported PDFs into Word or email.",
    "Turning a multi-line address or list into a single line for a form or spreadsheet cell.",
    "Cleaning up subtitles or chat transcripts into readable paragraphs.",
  ],
  faq: [
    {
      question: "How do I remove line breaks from PDF text?",
      answer:
        "Copy the text from the PDF, paste it here and keep Keep paragraphs selected. Lines inside each paragraph are joined with spaces, and words split with a hyphen at the end of a line are mended.",
    },
    {
      question: "Can I keep my paragraphs while removing line breaks?",
      answer:
        "Yes. Keep paragraphs is the default: empty lines between paragraphs are kept and only the breaks inside each paragraph are removed.",
    },
    {
      question: "How do I turn several lines into one line?",
      answer:
        "Choose Join into one line. Every line break and empty line is removed and the text becomes one continuous line, with a space where each break was.",
    },
    {
      question: "Why are some words joined together without a hyphen?",
      answer:
        "Rejoin hyphenated words treats a hyphen at the end of a line as a word break. Untick it if your text has many real hyphenated words that fall at line ends.",
    },
    {
      question: "Is the text I paste stored?",
      answer:
        "No. The lines are joined in your browser and nothing is uploaded or saved, so you can use it with private documents.",
    },
  ],
});
