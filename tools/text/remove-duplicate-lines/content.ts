import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your list with one item on each line, or open a text or CSV file.",
    "Choose the result: each line once, only lines that never repeat, or only the lines that repeat.",
    "Decide whether `Priya@example.com` and `priya@example.com` count as the same by ticking Ignore case.",
    "Copy or download the clean list, and check the table below it to see which lines repeated and where.",
  ],
  sections: [
    {
      heading: "How duplicates are found",
      paragraphs: [
        "Two lines count as duplicates when they hold the same text. By default, spaces and tabs at the start or end of a line are ignored, because they are invisible and almost always an accident of copying, so `rahul@example.com` and `rahul@example.com ` count as one. Untick Ignore spaces at line ends if those spaces matter, for example in code. Capital letters matter unless you tick Ignore case, which suits email addresses, usernames and tags. Letters typed in different Unicode forms, such as an `é` made of an `e` and an accent mark, are always treated as the same.",
        "Blank lines are never counted as duplicates. They stay where they are, so a list split into sections keeps its gaps, unless you tick Remove blank lines. The order of your list never changes: every line that stays keeps its place. To put the result in order as well, copy it into [Sort Lines](/tools/sort-lines), which can also drop duplicates while it sorts.",
      ],
    },
    {
      heading: "Keep the first copy or the last",
      paragraphs: [
        "When a line repeats, one copy stays. First copy keeps the earliest one, which is right for most lists. Last copy keeps the latest, which matters when a list is a log or history and the most recent entry should decide where the line sits. With Ignore case or the spaces option on, the copy that stays is written exactly as it was, so you choose whose spelling survives by choosing first or last.",
      ],
      table: {
        caption:
          "The three results for the list apple, banana, apple, cherry, banana, apple",
        head: ["Result", "Output", "Good for"],
        rows: [
          [
            "Each line once",
            "`apple`, `banana`, `cherry`",
            "Cleaning a mailing list or a list of tags",
          ],
          [
            "Only lines that never repeat",
            "`cherry`",
            "Finding entries that appear just once, such as one-off orders",
          ],
          [
            "Only repeated lines",
            "`apple`, `banana`",
            "Spotting double entries, such as students registered twice",
          ],
        ],
      },
    },
    {
      heading: "See which lines repeated and where",
      paragraphs: [
        "Under the result, a table lists every line that appears more than once, how many times, and the line numbers where each copy sits, with the most repeated lines first. That makes it easy to go back to the original file and find out why something was entered twice, rather than silently losing the extra copies.",
        "This tool works on whole lines of text. If your data is a table with columns, such as a CSV export, use [Remove Duplicate Rows](/tools/remove-duplicate-rows), which can match on chosen columns. To find what two separate lists have in common or what one is missing, use [Compare Two Lists](/tools/compare-two-lists).",
      ],
    },
  ],
  useCases: [
    "Cleaning an email or phone list before sending a campaign, so nobody gets two messages.",
    "Finding students, customers or orders that were entered twice.",
    "Removing repeated keywords, hashtags or tags before pasting them into a CMS.",
    "Tidying log lines or file lists to see each distinct entry once.",
  ],
  faq: [
    {
      question: "How do I remove duplicate lines but keep the order?",
      answer:
        "Paste your list and keep Each line once selected. Repeats are removed and every remaining line stays in its original position. Nothing is sorted.",
    },
    {
      question: "Can it treat upper and lower case as the same?",
      answer:
        "Yes. Tick Ignore case and lines such as Apple and apple count as duplicates. The copy that stays is written exactly as it was in your list.",
    },
    {
      question: "How do I find only the lines that are duplicated?",
      answer:
        "Choose Only repeated lines to get one copy of each line that appears more than once. The table below also shows how many times and on which lines.",
    },
    {
      question: "Is there a limit on list size?",
      answer:
        "There is no fixed limit. Lists of hundreds of thousands of lines work, limited only by your device's memory, because nothing is uploaded or processed on a server.",
    },
  ],
});
