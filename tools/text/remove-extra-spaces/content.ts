import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your text into the left box, or open a text file.",
    "Keep the options you need: collapse repeated spaces, trim each line, fix no-break spaces and choose what happens to blank lines.",
    "Check the clean text on the right; the line below says how many characters were removed.",
    "Copy the result or download it as a text file.",
  ],
  sections: [
    {
      heading: "Where extra spaces come from",
      paragraphs: [
        "Double spaces creep in from many places. Some people type two spaces after a full stop out of habit. Text copied from a PDF often has runs of spaces where columns or justified lines were. Spreadsheet exports pad cells with spaces, and web pages and emails leave no-break spaces behind that look normal but behave differently. Forms, databases and search boxes then treat `Priya  Sharma` and `Priya Sharma` as different values, and a stray space at the end of a password or a code can stop it from matching.",
        "This tool fixes all of these in one pass. It never changes letters, numbers or punctuation unless you ask it to remove a space before punctuation, so it is safe for names, addresses and figures.",
      ],
    },
    {
      heading: "What each option does",
      paragraphs: [
        "Collapse repeated spaces and tabs turns any run of spaces or tabs inside a line into a single space. Trim the ends of each line removes spaces and tabs at the start and end of every line, and drops blank lines at the very beginning and end of the text. If you untick trimming, indentation at the start of each line is kept and only the gaps after it are collapsed, which suits code and nested lists.",
        "Make no-break spaces ordinary replaces no-break, thin and other special spaces with a normal space. They are common in text copied from websites, Word and PDFs, and they are a frequent reason why a search or a spreadsheet formula fails to find a value that is clearly there. Remove spaces before , . ! ? fixes the French-style or careless `word ,` and `word !` into `word,` and `word!`, including before closing brackets.",
      ],
      table: {
        caption: "What the options change, with an example",
        head: ["Option", "Before", "After"],
        rows: [
          ["Collapse repeated spaces", "`Total:   ₹ 500`", "`Total: ₹ 500`"],
          [
            "Trim the ends of each line",
            "`   Dear customer,   `",
            "`Dear customer,`",
          ],
          ["Spaces before punctuation", "`shipped .`", "`shipped.`"],
          ["Blank lines: at most one", "Three empty lines", "One empty line"],
        ],
      },
    },
    {
      heading: "Blank lines and paragraphs",
      paragraphs: [
        "A single empty line is usually how paragraphs are separated, so the default keeps one blank line wherever there were several. Choose Remove all to close every gap, which is handy for lists that should have one item on each line, or Keep as they are to leave the layout alone and fix only the spaces within lines. Lines that hold nothing but spaces count as blank.",
        "If the problem is line breaks in the middle of sentences, as in text copied from a PDF or an email, use [Remove Line Breaks](/tools/remove-line-breaks) instead, which joins broken lines back into paragraphs. To find hidden characters such as zero-width spaces, which this tool leaves alone, use the [Unicode Inspector](/tools/unicode-inspector).",
      ],
    },
  ],
  useCases: [
    "Tidying text copied from PDFs, emails and web pages before reusing it.",
    "Cleaning names and addresses before importing them into a spreadsheet or CRM.",
    "Removing double spaces after full stops from an old manuscript or document.",
    "Squeezing a list with irregular blank lines into one item per line.",
  ],
  faq: [
    {
      question: "How do I remove double spaces from text?",
      answer:
        "Paste the text and keep Collapse repeated spaces and tabs ticked. Every run of two or more spaces becomes a single space, and the cleaned text appears on the right.",
    },
    {
      question: "Will it remove the spaces between words?",
      answer:
        "No. A single space between words is always kept. Only the extra ones go, along with spaces at the ends of lines if trimming is on.",
    },
    {
      question: "Can I remove all blank lines?",
      answer:
        "Yes. Set Blank lines to Remove all and every empty line, including ones that only contain spaces, is removed so each line of text follows the last.",
    },
    {
      question: "Does it work with tabs?",
      answer:
        "Yes. Tabs inside a line are turned into a single space along with any spaces next to them. Tabs at the ends of a line are removed when trimming is on.",
    },
    {
      question: "Is my text kept anywhere?",
      answer:
        "No. Everything happens in your browser. The text is not uploaded or stored, and it is gone when you close the tab.",
    },
  ],
});
