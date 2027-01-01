import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your text or open a text file.",
    "Type what to find and what to replace it with. Add more rules to make several changes in one go.",
    "Tick Whole words only, Match case or Regular expressions if you need them.",
    "Check the count under each rule, then copy or download the result.",
  ],
  sections: [
    {
      heading: "Several replacements in one pass",
      paragraphs: [
        "Most editors replace one thing at a time. Here you can line up as many rules as you need, such as a company's old name, its old email domain and its old phone number, and every rule runs over the whole text, one after another. Each rule works on the result of the rules above it, so order matters when one rule's output contains another rule's search text. Under each rule you see how many matches it replaced, which makes a typo in a search term obvious straight away.",
        "With Match case off, `cat` also finds `Cat` and `CAT`. Keep capitals then gives each replacement the same capitals as the text it replaces, the way a careful editor would: replacing `cat` with `dog` turns `Cat` into `Dog` and `CAT` into `DOG`, and replacing `acme traders` with `globex supplies` turns `Acme Traders` into `Globex Supplies`. Tick Match case to find only the exact spelling and insert the replacement exactly as typed.",
        "Whole words only stops a search from matching inside longer words, so replacing `cat` leaves `category` and `education` alone. Unlike many tools, it knows the letters of every script, so it works the same for Hindi, Tamil or Marathi words as for English. In Chinese, Japanese and Thai, which put no spaces between words, leave it off.",
      ],
    },
    {
      heading: "Replacing line breaks, tabs and symbols",
      paragraphs: [
        "Type `\\n` for a line break and `\\t` for a tab, in either box. That covers some of the most common jobs: turn a column of items into a comma-separated list by finding `\\n` and replacing with `, `, or do the reverse by finding `, ` and replacing with `\\n`. In Find, `\\n` matches Windows, Mac and Linux line breaks alike. To find an actual backslash, type `\\\\`.",
        "Without regular expressions, every other character means itself. Brackets, dots, dollar signs and question marks need no escaping, so you can search for `$5.00 (approx.)` exactly as written.",
      ],
      table: {
        caption: "Common find and replace jobs",
        head: ["Job", "Find", "Replace with"],
        rows: [
          ["Column to comma list", "`\\n`", "`, `"],
          ["Comma list to column", "`, `", "`\\n`"],
          ["Tabs to spaces", "`\\t`", "Four spaces"],
          [
            "Swap date order (regex)",
            "`(\\d{2})/(\\d{2})/(\\d{4})`",
            "`$3-$2-$1`",
          ],
          ["Add a dash before every line (regex)", "`^`", "`- `"],
        ],
      },
    },
    {
      heading: "Regular expressions",
      paragraphs: [
        "Tick Regular expressions to use patterns in Find. Use `$1`, `$2` and so on for numbered groups in the replacement, `$<name>` for named groups, `$&` for the whole match and `$$` for a dollar sign. `^` and `$` match at the start and end of every line, not just the whole text. Patterns run in Unicode mode, so `.` matches a simple emoji such as 😀 as one character (a flag or an emoji with a skin tone is two or more), though it also means an unneeded backslash, such as `\\-` outside square brackets, is reported as an error.",
        "Rules run in a separate background process, and a pattern that takes longer than a second and a half is stopped rather than freezing your browser. To build and debug a pattern with live highlighting and an explanation of each part, use the [Regex Tester](/tools/regex-tester), then paste it here. For everyday cleanup, such as straightening quotes or removing hidden characters, the [Text Cleaner](/tools/text-cleaner) needs no rules at all.",
      ],
    },
  ],
  useCases: [
    "Updating a company name, address or phone number across a long document or template.",
    "Turning a column of values into a comma-separated list for an email or a query.",
    "Fixing a repeated spelling mistake or swapping British and American spellings.",
    "Reformatting dates or codes across an export with a regular expression.",
  ],
  faq: [
    {
      question: "Can I replace several different words at once?",
      answer:
        "Yes. Press Add another rule for each word or phrase. The rules run in order over the whole text, and each shows how many matches it replaced.",
    },
    {
      question: "How do I replace line breaks with commas?",
      answer:
        "Type \\n in Find and a comma followed by a space in Replace with. Every line break becomes a comma. Reverse the two boxes to split a list into lines.",
    },
    {
      question: "How do I avoid replacing part of a longer word?",
      answer:
        "Tick Whole words only. A match then has to stand on its own, with no letter or digit directly before or after it, in English and in Indian scripts alike.",
    },
    {
      question: "What does Keep capitals do?",
      answer:
        "When Match case is off, it copies the capitals of each match to its replacement, so replacing cat with dog gives Dog for Cat and DOG for CAT.",
    },
    {
      question: "Is my text sent to a server?",
      answer:
        "No. All replacements run in your browser, in a background process on your device. Nothing you paste or open is uploaded or stored.",
    },
  ],
});
