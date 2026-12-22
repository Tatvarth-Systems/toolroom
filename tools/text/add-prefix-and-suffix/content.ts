import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your lines, or open a text file.",
    "Type what to add at the start of each line in Prefix and at the end in Suffix, or pick a numbering style.",
    "Leave Skip blank lines on to keep empty lines empty, or turn it off to change every line.",
    "To undo a prefix, suffix or numbering, switch to Remove. Then copy or download the result.",
  ],
  sections: [
    {
      heading: "Add the same text to every line at once",
      paragraphs: [
        "Many small jobs come down to adding the same text to the start or end of hundreds of lines. Turning product slugs into full links means putting `https://example.com/products/` in front of each one. A list for a Markdown document needs `- ` before every item. Lines of an SQL insert need a comma at the end, and HTML list items need `<li>` before and `</li>` after. Type the prefix and suffix once and every line gets them, with spaces exactly as you typed.",
        "Type `\\t` in either box for a tab, which is useful for pasting into a spreadsheet as two columns: the prefix in one column and your line in the next. Line endings stay as they were, so a file from Windows keeps its Windows line breaks.",
      ],
      table: {
        caption: "Common prefixes and suffixes",
        head: ["Job", "Prefix", "Suffix", "Line becomes"],
        rows: [
          [
            "Full links from slugs",
            "`https://example.com/p/`",
            "",
            "`https://example.com/p/silk-saree`",
          ],
          ["Markdown bullets", "`- `", "", "`- silk-saree`"],
          ["HTML list items", "`<li>`", "`</li>`", "`<li>silk-saree</li>`"],
          ["Quoted lines for code", '`"`', '`",`', '`"silk-saree",`'],
          ["Commented-out code lines", "`// `", "", "`// silk-saree`"],
        ],
      },
    },
    {
      heading: "Numbering lines",
      paragraphs: [
        "Pick a numbering style to put `1.`, `1)`, `(1)` or `#1` in front of each line, before any prefix. Start at sets the first number, so you can continue a list that began elsewhere, and Pad with zeros writes `01`, `02` … `10` so the numbers line up and sort correctly as text. Blank lines are skipped by default and don't take a number, so paragraphs separated by empty lines are numbered 1, 2, 3 without gaps.",
      ],
    },
    {
      heading: "Removing prefixes, suffixes, bullets and numbers",
      paragraphs: [
        "Switch to Remove to do the reverse. The prefix is taken off any line that starts with it, and the suffix off any line that ends with it; lines without them are left alone. Remove bullets and list numbers also strips the markers that lists copied from Word, PDFs, websites and chat apps bring with them: bullets such as `•`, `-`, `*` and `–`, numbers such as `1.`, `2)`, `(3)` and `#4`, and letters such as `a)` or `b.`. Indents are kept, so nested lists keep their shape.",
        "A marker is only removed when a space follows it, so lines that start with a year or a measurement, such as `2024 was good` or `3.5 kg`, stay as they are. A capital letter followed by a dot, such as `I.` or `A.`, is left alone too, because it is more often the start of a sentence than a list marker.",
        "To join the cleaned lines into one comma-separated list or an SQL list, use the [List Converter](/tools/list-converter). For changes in the middle of lines, use [Find and Replace](/tools/find-and-replace).",
      ],
    },
  ],
  useCases: [
    "Turning a list of product slugs or IDs into full URLs.",
    "Making Markdown or HTML lists from plain lines.",
    "Numbering questions, steps or names for a handout.",
    "Removing bullets and numbers from a list copied out of Word or a PDF.",
  ],
  faq: [
    {
      question: "How do I add text to the beginning of every line?",
      answer:
        "Paste your lines and type the text in Prefix. It is added to the start of every line that isn't blank. Type in Suffix to add text to the end as well.",
    },
    {
      question: "How do I number lines?",
      answer:
        "Choose a numbering style such as 1. 2. 3. Set Start at to begin at another number and tick Pad with zeros for 01, 02 and so on. Blank lines aren't numbered.",
    },
    {
      question: "How do I remove bullet points or numbers from a list?",
      answer:
        "Switch to Remove and keep Remove bullets and list numbers ticked. Bullets and numbers such as 1., 2) and (3) are taken off the start of every line.",
    },
    {
      question: "Can I add a tab instead of a space?",
      answer:
        "Yes. Type \\t in the Prefix or Suffix box for a tab. Pasted into a spreadsheet, the text on each side of the tab goes into its own column.",
    },
  ],
});
