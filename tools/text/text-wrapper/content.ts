import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the text to wrap: an email, a commit message, a README or a comment block.",
    "Choose a line width, such as 72 for email and commit messages or 80 for code.",
    "Leave Re-flow paragraphs on to refill short lines, or turn it off to only break lines that are too long.",
    "Copy the wrapped text or download it.",
  ],
  sections: [
    {
      heading: "What hard wrapping is and when you need it",
      paragraphs: [
        "Most apps wrap long lines on screen for you, which is called soft wrapping: the text itself is one long line, and the window decides where it breaks. Some places need the line breaks written into the text, called hard wrapping. Plain-text emails are traditionally wrapped at 72 characters, Git commit message bodies at 72 so they read well in a terminal, and code comments, READMEs and documentation at 80 or 100 to match the project's style. Fixed-width output such as receipts printed on narrow printers and text for old systems also needs a set number of characters per line.",
        "This tool breaks lines at spaces so that no line is longer than the width you choose, counting every character including the indent and quote marks. Characters are counted as people see them, so an emoji or an accented letter counts as one.",
      ],
    },
    {
      heading: "Paragraphs, quotes, lists and code are kept",
      paragraphs: [
        "Wrapping a whole message shouldn't wreck its layout. Paragraphs separated by an empty line are wrapped separately and stay apart. Lines quoted in an email reply, starting with `>` or `> >`, keep their quote marks on every wrapped line. List items starting with `-`, `*`, `•` or a number such as `1.` start a new line, and their wrapped lines are indented under the text so the list still reads as a list. Blocks fenced with three backticks, as in Markdown and many commit messages, are left exactly as they are, because breaking code changes its meaning.",
        "With Re-flow paragraphs on, lines in the same paragraph are joined first and then wrapped again, so a text that was wrapped at 100 can be rewrapped at 72 without ragged short lines. Lines that are clearly short on purpose, such as `Regards,` before a name, are not joined to the next; a longer line of an address can be. Turn it off to keep every existing line break and only split lines that are too long. Runs of spaces inside a line become one either way, so columns lined up with spaces shift. Off is safer for poetry, addresses and lists without markers.",
      ],
      table: {
        caption: "Common line widths",
        head: ["Width", "Used for"],
        rows: [
          ["50", "Git commit subject lines, narrow columns"],
          ["72", "Plain-text email, Git commit message bodies"],
          ["80", "Code, terminal output, many style guides"],
          ["100", "Code in projects with wider style rules"],
        ],
      },
    },
    {
      heading: "Long words and links",
      paragraphs: [
        "A single word longer than the whole line, usually a web address, can't be wrapped at a space. By default it goes on a line of its own and is left whole, so the link still works when clicked or copied, and the summary tells you how many such lines there are. Tick Cut words longer than a line to split them at exactly the width instead, which suits fixed-width output where no line may be longer.",
        "To do the opposite and join wrapped lines back into flowing paragraphs, for example text copied from a PDF or an old email, use [Remove Line Breaks](/tools/remove-line-breaks). To break text into separate parts that each fit a limit, such as posts in a thread, use the [Text Splitter](/tools/text-splitter).",
      ],
    },
  ],
  useCases: [
    "Wrapping a Git commit message body at 72 characters.",
    "Preparing plain-text versions of newsletters and emails.",
    "Rewrapping comments, READMEs and documentation to a project's line width.",
    "Formatting text for receipt printers and other fixed-width output.",
  ],
  faq: [
    {
      question: "How do I wrap text at 80 characters?",
      answer:
        "Paste your text and choose 80 under Line width. Lines are broken at spaces so none is longer than 80 characters, and paragraphs stay apart.",
    },
    {
      question: "What width should a commit message use?",
      answer:
        "The common convention is a subject line of about 50 characters and a body wrapped at 72. Wrap the body here at 72 and keep the subject short.",
    },
    {
      question: "Will it break my code blocks or lists?",
      answer:
        "No. Blocks between three backticks are left as they are, and list items keep their bullets with wrapped lines indented under the text.",
    },
    {
      question: "How do I unwrap text instead?",
      answer:
        "Use Remove Line Breaks, which joins the lines of each paragraph back together and mends words split with a hyphen at the end of a line.",
    },
  ],
});
