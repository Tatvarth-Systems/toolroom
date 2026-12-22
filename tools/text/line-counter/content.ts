import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a list, a log or any text into the box, or open a file from your device.",
    "Read the totals: all lines, lines with text, blank lines, unique lines and repeats.",
    "Choose whether capitals and spaces at the ends of a line matter when looking for repeats.",
    "Check the table of repeated lines to see which entries appear more than once and where.",
  ],
  sections: [
    {
      heading: "How lines are counted",
      paragraphs: [
        "A line is everything between two line breaks. Windows, Mac and Linux line endings are all understood, so a file saved on any system gives the same total. A line break at the very end of the text closes the last line rather than starting a new, empty one. That matches what code editors show and what the `wc -l` command reports for a file that ends with a newline.",
        "Blank lines are counted separately. A line that holds only spaces or tabs looks empty, so it counts as blank too. The With text figure is the one to use when you want to know how many entries a list really has, such as email addresses, product codes or names.",
      ],
    },
    {
      heading: "Unique lines and repeats",
      paragraphs: [
        "Unique is the number of different lines with text, and Repeats is how many lines copy one that came before. In a list of 100 email addresses with 7 repeats, there are 93 different addresses. The table below the totals shows each repeated line, how many times it appears and the line numbers, so you can find and fix them in the original file.",
        "Two options decide what counts as the same line. Ignore capitals treats `Rahul@example.com` and `rahul@example.com` as one, which is right for email addresses and most names. Ignore spaces at the ends catches entries that differ only by a stray space after copying from a spreadsheet. When you are ready to remove the repeats rather than count them, use the [Remove Duplicate Rows](/tools/remove-duplicate-rows) tool for table data.",
      ],
      table: {
        caption: "What each total means for a sample list",
        head: ["Total", "Counts", "In a list of 6 entries and 2 empty lines"],
        rows: [
          ["Lines", "Every line, blank or not", "8"],
          ["With text", "Lines that hold something", "6"],
          ["Blank", "Empty lines and lines of spaces", "2"],
          ["Unique", "Different lines with text", "4 when 2 entries repeat"],
          ["Repeats", "Lines that copy an earlier one", "2"],
        ],
      },
    },
    {
      heading: "Longest and shortest line",
      paragraphs: [
        "The longest and shortest lines are shown with their line number and length in characters. That helps when a system rejects an import because one value is too long, when subtitle or caption lines must stay under a width, or when you want to spot a truncated entry at the bottom of a list. The average length covers lines with text only, so blank lines don't drag it down.",
        "Lengths count characters as you see them, so emoji and letters in Indian scripts count once each. To check every line against a fixed limit, the [Character Counter](/tools/character-counter) has a per-line table that marks lines over the limit.",
      ],
    },
  ],
  useCases: [
    "Checking how many entries a mailing list, product list or export really has.",
    "Finding repeated lines in a list before importing it somewhere else.",
    "Counting lines in a log, a CSV file or a block of code without opening an editor.",
    "Finding the longest line before an import with a field length limit.",
  ],
  faq: [
    {
      question: "Are blank lines included in the line count?",
      answer:
        "The Lines total includes them, the same way an editor numbers them. The With text figure leaves them out, and Blank shows how many there were.",
    },
    {
      question: "Why does my editor show one more line than this counter?",
      answer:
        "If your text ends with a line break, many editors show an empty line after it. This counter treats that final break as the end of the last line, as the wc -l command does.",
    },
    {
      question: "Can I count lines in a large file?",
      answer:
        "Yes. Open the file and it is read on your device, never uploaded. Files with hundreds of thousands of lines work on a typical computer; the counts update a moment after the file loads.",
    },
    {
      question: "How do I count unique lines only?",
      answer:
        "Read the Unique figure. Tick Ignore capitals if Apple and apple should count as the same line, and keep Ignore spaces at the ends on to skip stray spaces.",
    },
  ],
});
