import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste or type your text in the left box, or open a text file.",
    "Pick a case: Sentence case, lower case, UPPER CASE, Capitalized Case or Title Case for writing, or camelCase, snake_case and others for code.",
    "Copy the result, download it, or press Use as input to change it again.",
    "Keep the box ticked to leave acronyms such as GST and brand names such as iPhone exactly as you wrote them.",
  ],
  sections: [
    {
      heading: "Which case to use",
      paragraphs: [
        "Sentence case capitalises only the first word of each sentence, plus the word `I`. It is the easiest to read and the usual choice for body text, email subject lines, buttons and many modern headlines. Title Case capitalises the main words of a heading and leaves short words such as `of` and `the` in lower case. Capitalized Case is blunter: every word starts with a capital, which suits names, labels and list items.",
        "UPPER CASE shouts and is hard to read in long passages, so keep it for short labels and acronyms. lower case is handy for tags, email addresses and as a clean starting point. aLtErNaTiNg and iNVERSE cASE are mostly for fun, memes and fixing text typed with Caps Lock on by mistake.",
      ],
      table: {
        caption: "The same text in each writing case",
        head: ["Case", "Result"],
        rows: [
          ["Sentence case", "`How to file your GST return on time`"],
          ["lower case", "`how to file your gst return on time`"],
          ["UPPER CASE", "`HOW TO FILE YOUR GST RETURN ON TIME`"],
          ["Capitalized Case", "`How To File Your GST Return On Time`"],
          ["Title Case", "`How to File Your GST Return on Time`"],
        ],
      },
    },
    {
      heading: "Fixing text typed in capitals",
      paragraphs: [
        "The most common reason people need a case converter is text typed with Caps Lock on, or a heading copied from a document that used capitals for style. Paste it and choose Sentence case: every sentence gets a capital at the start, the word `I` is fixed, and everything else drops to lower case.",
        "Each line is judged on its own. On a line that mixes upper and lower case, any word written with capitals inside it is taken as deliberate and kept, so `GST`, `NASA`, `iPhone` and `McDonald` survive Sentence, Capitalized and Title Case. On a line typed entirely in capitals there is nothing to tell an acronym from an ordinary word, so the whole line is lowered and you may need to put the acronyms back by hand. Untick the box to lower everything regardless. Proper nouns such as `Mumbai` or `Priya` can't be recognised either, so read sentence-case results once before you use them.",
      ],
    },
    {
      heading: "camelCase, snake_case and other programming cases",
      paragraphs: [
        "The code cases turn a phrase into a single name that programs accept: `user account id` becomes `userAccountId` in camelCase, `UserAccountId` in PascalCase, `user_account_id` in snake_case, `user-account-id` in kebab-case and `USER_ACCOUNT_ID` in CONSTANT_CASE. Dot and path case join the words with `.` and `/`. They also convert from one style to another: `parseHTTPResponse` splits into `parse`, `HTTP` and `Response` before it is joined again.",
        "Each line becomes its own name, so you can paste a column of spreadsheet headers or a list of field names and convert them all at once. Spaces, hyphens, underscores and punctuation all count as gaps between words, apostrophes are dropped, and blank lines are kept. For headings that follow a style guide, the [Title Case Converter](/tools/title-case-converter) applies APA, AP, Chicago or MLA rules.",
      ],
      table: {
        caption: "Where each programming case is used",
        head: ["Case", "Example", "Common in"],
        rows: [
          [
            "camelCase",
            "`orderTotal`",
            "JavaScript and Java variables, JSON keys",
          ],
          ["PascalCase", "`OrderTotal`", "Class and React component names"],
          ["snake_case", "`order_total`", "Python, Ruby and database columns"],
          ["kebab-case", "`order-total`", "URLs, CSS classes, file names"],
          [
            "CONSTANT_CASE",
            "`ORDER_TOTAL`",
            "Constants and environment variables",
          ],
        ],
      },
    },
    {
      heading: "Other languages and special letters",
      paragraphs: [
        "Accented letters change case correctly, so `café` becomes `CAFÉ`, and Greek and Cyrillic work too. Scripts that have no capital letters, such as Devanagari, Tamil, Arabic and Chinese, are left exactly as they are, so you can safely convert a page that mixes Hindi and English.",
      ],
    },
  ],
  useCases: [
    "Fixing a paragraph or heading typed with Caps Lock on.",
    "Turning shouty headings from a PDF or a spreadsheet into sentence case.",
    "Converting spreadsheet headers into snake_case database columns or camelCase JSON keys.",
    "Making product names and list items consistently capitalised.",
  ],
  faq: [
    {
      question: "How do I change capital letters to lower case?",
      answer:
        "Paste the text and choose lower case for everything in small letters, or Sentence case to keep a capital at the start of each sentence. The result appears instantly on the right.",
    },
    {
      question:
        "What is the difference between Title Case and Capitalized Case?",
      answer:
        "Capitalized Case capitalises every word. Title Case leaves short words such as a, of and the in lower case unless they start or end the title, which is how books and articles are usually titled.",
    },
    {
      question: "Will it keep acronyms like GST or brand names like iPhone?",
      answer:
        "Yes, as long as the line they are on also has lower-case letters. Words with capitals inside them are kept in Sentence, Capitalized and Title Case. Untick the option to lower them too.",
    },
    {
      question: "Can I convert a list of names to camelCase or snake_case?",
      answer:
        "Yes. In the code cases, every line is converted into its own name, so a pasted column of headers becomes a column of identifiers.",
    },
    {
      question: "Is my text uploaded?",
      answer:
        "No. The conversion runs in your browser, so nothing you paste is sent anywhere or kept after you close the page.",
    },
  ],
});
