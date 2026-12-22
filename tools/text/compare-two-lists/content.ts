import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the first list into List A and the second into List B, one item per line, or open a file for each.",
    "If your items are separated by commas, semicolons or tabs, change Items separated by.",
    "Choose what to show: items only in A, only in B, in both lists, or every item once.",
    "Copy or download the result. Each tab shows how many items it holds.",
  ],
  sections: [
    {
      heading: "Four answers from one comparison",
      paragraphs: [
        "Comparing two lists usually means asking one of four questions, and this tool answers all of them at once. Only in A lists items in the first list that the second doesn't have: invoices that weren't paid, students who didn't submit, products missing from the new catalogue. Only in B is the reverse. In both is the overlap, such as customers who bought in both months. All, no repeats merges the two lists into one with every item listed once.",
        "Items keep the order they appear in, A first, so you can match the result against your source. Tick Sort results A to Z to order them instead, with numbers inside text in natural order so `INV-2` comes before `INV-10`.",
      ],
      table: {
        caption:
          "Comparing List A (apple, banana, cherry) with List B (cherry, date, apple)",
        head: ["Show", "Result", "Also called"],
        rows: [
          ["Only in A", "`banana`", "A minus B, difference"],
          ["Only in B", "`date`", "B minus A"],
          [
            "In both",
            "`apple`, `cherry`",
            "Intersection, common items, matches",
          ],
          [
            "All, no repeats",
            "`apple`, `banana`, `cherry`, `date`",
            "Union, merged list",
          ],
        ],
      },
    },
    {
      heading: "When are two items the same?",
      paragraphs: [
        "Items match when their text is the same. Spaces before and after an item are ignored by default, since lists copied from spreadsheets and emails often carry them, and letters in different Unicode forms count as the same. Capitals matter unless you tick Ignore case, which you will want for email addresses and codes typed by different people: with it on, `INV-1041` in one list matches `inv-1041` in the other.",
        "An item repeated inside one list is counted once; the summary under the result says how many repeats each list had, which is often the first sign of a data entry problem. Blank lines are skipped. For lists that come as a single line, such as `red, green, blue` pasted from a document, choose Commas or new lines, or Commas, semicolons, tabs or lines to split on every common separator.",
      ],
    },
    {
      heading: "Lists, tables and documents",
      paragraphs: [
        "This tool compares items regardless of where they sit in each list, which is what you need for sets of names, codes, emails or IDs. To compare two versions of a document line by line and see what was added, removed or changed in place, use the [Diff Checker](/tools/diff-checker). To compare two spreadsheets or CSV exports row by row on a key column, use [CSV Compare](/tools/csv-compare). And to clean one list on its own, [Remove Duplicate Lines](/tools/remove-duplicate-lines) shows exactly which entries repeat.",
        "Both lists stay in your browser. Nothing is uploaded, which matters when the lists are customer emails, phone numbers or employee IDs.",
      ],
    },
  ],
  useCases: [
    "Finding which invoices from the sales register are missing from the payments list.",
    "Checking which students on the class list haven't submitted an assignment.",
    "Comparing this month's subscribers with last month's to see who joined and who left.",
    "Merging two keyword or contact lists into one without repeats.",
  ],
  faq: [
    {
      question: "How do I find items that are in both lists?",
      answer:
        "Paste one list into List A and the other into List B, then choose In both. Every item that appears in both lists is shown once, ready to copy.",
    },
    {
      question: "How do I find what is missing from a list?",
      answer:
        "Put the complete list in List A and the list to check in List B, then choose Only in A. Those are the items List B is missing.",
    },
    {
      question: "Does the order of items matter?",
      answer:
        "No. Items are matched wherever they appear in each list. To compare two texts line by line in order, use the Diff Checker instead.",
    },
    {
      question: "Can I compare comma-separated lists?",
      answer:
        "Yes. Set Items separated by to Commas or new lines, or to the option that also splits on semicolons and tabs, and paste each list as it is.",
    },
    {
      question: "Are my lists uploaded?",
      answer:
        "No. The comparison runs in your browser and nothing is sent anywhere or stored, so it is safe for customer and staff data.",
    },
  ],
});
