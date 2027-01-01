import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste the text to repeat: a single word, a line or a whole paragraph.",
    "Choose Number of times and set how many copies, or To a length and set the exact number of characters.",
    "Pick what goes between copies: a new line, a space, nothing, a comma, a blank line or your own separator.",
    "Tick Number each copy if you need numbered lines, then copy or download the result.",
  ],
  sections: [
    {
      heading: "Text of an exact length for testing",
      paragraphs: [
        "The most practical use of repeated text is testing. Before a form, a database column or a layout goes live, you need to know what happens with text that is exactly at the limit, one character over it, and far beyond it. Choose To a length, enter 255, and you get exactly 255 characters to paste into a field with a 255-character limit; try 256 to see whether the field cuts the text, shows an error, or quietly accepts it and breaks something later.",
        "Characters are counted the way people see them, so an emoji such as 👍🏽 or a Hindi letter with its vowel sign such as `ते` counts as one character, and a copy that doesn't fit whole is cut at a character boundary rather than in the middle of an emoji. Many systems count differently: a database may count bytes and JavaScript counts UTF-16 units, so that same emoji can be 1, 4 or 8 long depending on who is counting. Repeating an emoji or Hindi text to a length is a quick way to find a field that counts one way in the browser and another on the server. To see all of those counts for any text, use the [Character Counter](/tools/character-counter).",
      ],
      table: {
        caption: "Common lengths worth testing",
        head: ["Field or limit", "Characters"],
        rows: [
          ["SMS (one part, plain text)", "160"],
          ["Old database text column", "255"],
          ["X post", "280"],
          ["Instagram caption", "2,200"],
          ["Large text field or textarea", "10,000"],
        ],
      },
    },
    {
      heading: "Repeating a number of times",
      paragraphs: [
        "Number of times gives you that many copies with your separator between them, never after the last one. New line puts each copy on its own line, useful for test rows, a column of identical values for a spreadsheet, or a list you'll edit afterwards. Comma makes a ready list such as `TBD, TBD, TBD`, and Nothing joins copies directly, which is handy for long strings with no spaces that show whether a layout wraps or overflows.",
        "Choose Custom to type your own separator; `\\n` stands for a new line and `\\t` for a tab, so `\\t` makes tab-separated values that paste across spreadsheet cells. Number each copy adds `1.`, `2.`, `3.` in front of each one. For different text on each line, such as a prefix plus a running number, use [Add Prefix and Suffix](/tools/add-prefix-and-suffix) instead.",
      ],
    },
    {
      heading: "Limits and privacy",
      paragraphs: [
        "The result is made in your browser, so even a large one appears instantly and nothing is uploaded. To keep the page responsive the repeater stops at 2,000,000 characters and tells you if it did. That is far more than almost any form accepts; for realistic paragraphs rather than one repeated sentence, use the [Lorem Ipsum Generator](/tools/lorem-ipsum-generator).",
        "Please don't use repeated text to flood chats, comment sections or other people's inboxes. Most platforms treat it as spam, and it gets accounts limited or banned.",
      ],
    },
  ],
  useCases: [
    "Testing a form or database field at, just over and far beyond its character limit.",
    "Making long unbroken strings to check how a layout wraps or overflows.",
    "Filling a column with the same value before pasting into a spreadsheet.",
    "Writing out practice lines or a word many times for a lesson.",
  ],
  faq: [
    {
      question: "How do I repeat text an exact number of characters?",
      answer:
        "Choose To a length and enter the number. Copies are added until the text is exactly that long, and the last copy is cut at a whole character.",
    },
    {
      question: "Can I repeat text without spaces or new lines?",
      answer:
        "Yes. Set Between copies to Nothing and the copies are joined directly, like testtesttest. Choose Custom to put any separator of your own between them.",
    },
    {
      question: "How many times can I repeat text?",
      answer:
        "Up to 1,000,000 times and a result of 2,000,000 characters, which keeps the page responsive. Emoji and Hindi letters with signs take the room of several characters, so they stop earlier. The summary says if the result was stopped at that limit.",
    },
    {
      question: "Does an emoji count as one character?",
      answer:
        "Yes. Characters are counted as you see them, so an emoji or a Hindi letter with its vowel sign is one character, and copies are never cut in the middle of one.",
    },
  ],
});
