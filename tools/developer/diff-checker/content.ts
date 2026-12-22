import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the old version under Original and the new one under Changed, or drop a file on each box.",
    "Read the result below. Removed lines are red, added lines are green, and the changed words are darker.",
    "Choose Side by side or Inline, whichever is easier to read.",
    "Tick Ignore spacing or Ignore capitals if those differences don't matter.",
    "Press Save as patch to keep the changes as a file that `git apply` understands.",
  ],
  sections: [
    {
      heading: "How the comparison works",
      paragraphs: [
        "The two texts are compared line by line to find the smallest set of lines that were added and removed. When a removed line sits next to an added one, the two are shown together and compared again word by word, so you can see that only a date or a price changed.",
        "Long stretches of equal lines are folded, with a few lines kept around each change so you know where you are. Click a fold to open it, or untick Fold equal lines to see everything.",
      ],
    },
    {
      heading: "Why are identical lines marked as different?",
      paragraphs: [
        "If two lines look the same but are marked, they differ in something you can't see. Often it is a space at the end, or a tab in place of spaces. Tick Ignore spacing to check: if the mark disappears, that was it.",
        "Text copied from a website, a PDF or a chat can also contain invisible characters or curly quotes. The [Unicode Inspector](/tools/unicode-inspector) shows them. Different line endings between Windows and Linux don't mark every line here. You get one short note about them instead.",
      ],
    },
    {
      heading: "Choosing the right kind of comparison",
      paragraphs: [
        "A line-by-line comparison is right for prose, code, contracts and configuration. For structured data it can mislead, because the same data can be written in a different order.",
      ],
      table: {
        caption: "Which comparison to use",
        head: ["You have", "Use"],
        rows: [
          ["Two drafts, contracts or source files", "This page"],
          [
            "Two JSON documents",
            "[JSON Diff](/tools/json-diff), which ignores the order of keys",
          ],
          [
            "Two CSV exports or price lists",
            "[CSV Compare](/tools/csv-compare), which matches rows by a column",
          ],
          [
            "Code on one long line",
            "Format both versions first, for example with the [HTML Formatter](/tools/html-formatter)",
          ],
        ],
      },
    },
    {
      heading: "Using the patch",
      paragraphs: [
        "A patch is a small text file that lists only the changes. Somebody who has the original can apply it with `patch original.txt changes.patch`. In a Git project, `git apply` works too when the file has the same name as the one you opened here and lies in the top folder; otherwise add `--directory` with its folder. The patch always contains the exact text, including any spacing and capitals you chose to ignore on screen.",
      ],
    },
  ],
  useCases: [
    "Checking what changed between two versions of a contract.",
    "Comparing a config file on a server with the one in the repository.",
    "Seeing what an editor or an AI assistant changed in your text.",
    "Sending a colleague only the changes, as a patch.",
  ],
  faq: [
    {
      question: "How do I compare two text files?",
      answer:
        "Drop one file on each box. The differences appear below straight away, with changed words highlighted.",
    },
    {
      question: "Can I compare Word or PDF documents?",
      answer:
        "Not directly, because this page compares plain text. Copy the text from both documents and paste it into the two boxes. Formatting such as bold isn't compared.",
    },
    {
      question: "Is my text uploaded or saved?",
      answer:
        "No. Both texts are compared by your browser and are gone when you close the page, so you can use it for contracts and private code.",
    },
    {
      question: "Is there a size limit?",
      answer:
        "There is no fixed limit. Files with tens of thousands of lines work when they are mostly alike. The page shows up to 3,000 rows, and stops with a message if two texts are too large and too different.",
    },
    {
      question: "How do I ignore spaces when comparing?",
      answer:
        "Tick Ignore spacing. Any amount of space then counts as one, and spaces at the start and end of a line don't count at all.",
    },
  ],
});
