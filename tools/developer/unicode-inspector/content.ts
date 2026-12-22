import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the text or open the file that causes trouble.",
    "Look at the marked text. Every hidden or unusual character is shown as a label where it stands.",
    "Check the table for its name, how often it occurs, and its line and column.",
    "Tick what should be cleaned, then copy or download the clean text.",
  ],
  sections: [
    {
      heading: "When text looks right but doesn't work",
      paragraphs: [
        "A password is refused, two equal names don't match in a spreadsheet, or a compiler complains about a line that looks perfect. Often the reason is a character you can't see. Text copied from websites, PDFs, chats and word processors brings them along.",
        "The most common one is the no-break space. It looks like a space, but to a program it is a different character. Next is the zero-width space, which takes up no room at all.",
      ],
    },
    {
      heading: "What the page looks for",
      paragraphs: [
        "Red labels mark characters that are invisible or could mislead you. Yellow ones are ordinary typography that only causes trouble in code and data.",
      ],
      table: {
        caption: "Hidden and confusing characters",
        head: ["Kind", "Example", "Typical trouble"],
        rows: [
          [
            "Invisible",
            "Zero-width space, U+200B",
            "Search and comparison fail",
          ],
          [
            "Special space",
            "No-break space, U+00A0",
            "Code doesn't compile, numbers stay text",
          ],
          [
            "Typographic",
            "Curly quotes and long dashes",
            "Commands and JSON break",
          ],
          ["Look-alike", "Cyrillic а in an English word", "Fake web addresses"],
          [
            "Text direction",
            "Right-to-left override, U+202E",
            "Code or file names read differently from what they are",
          ],
          [
            "Damaged",
            "Replacement character, U+FFFD",
            "Part of the text was lost earlier",
          ],
        ],
      },
    },
    {
      heading: "Messages hidden in plain sight",
      paragraphs: [
        "Unicode has a set of tag characters that no screen shows. They can carry a whole sentence inside an innocent text, and have been used to slip instructions to AI assistants. If the text contains such a message, it is shown in full.",
        "Look-alike letters are another trick. The Cyrillic а and the Latin a are drawn the same but are different characters. They are reported only when a word mixes them with Latin letters, so ordinary Russian or Greek text isn't flagged.",
      ],
    },
    {
      heading: "Cleaning without breaking anything",
      paragraphs: [
        "Not every invisible character is a mistake. The zero-width joiner holds family emoji together, and joiners shape letters in Hindi, Persian and other scripts. Those are recognised and left alone.",
        "Removing invisible characters and changing special spaces is safe for most text, so both are ticked at first. Quotes and dashes are up to you: straighten them for code, keep them for an article. Marks that set the text direction are removed together with invisible characters, so untick that option for text that mixes Arabic or Hebrew with English.",
      ],
    },
    {
      heading: "Why one emoji can count as eight",
      paragraphs: [
        "What you see as one character may be stored as several. A family emoji can be three people and two joiners, and JavaScript counts it as eight. The four counts on the page show the difference, which explains why a text is refused as too long. For the bytes behind each letter, try [Text to Binary](/tools/text-to-binary).",
      ],
    },
  ],
  useCases: [
    "Fixing code copied from a blog post or a chat.",
    "Finding out why two equal-looking values don't match.",
    "Checking a link or a name for look-alike letters.",
    "Cleaning text before importing it into a database.",
  ],
  faq: [
    {
      question: "How do I find invisible characters in text?",
      answer:
        "Paste the text on this page. Each invisible character appears as a small label at its exact place, and the table names it.",
    },
    {
      question: "How do I remove zero-width spaces?",
      answer:
        "Keep Remove invisible characters ticked and copy the clean text. Joiners that emoji and scripts such as Hindi need stay in place.",
    },
    {
      question: "What is U+00A0?",
      answer:
        "The no-break space. It looks like a normal space but stops a line from breaking there. Many programs don't treat it as a space, which causes confusing errors.",
    },
    {
      question: "Can this tell whether text was written by AI?",
      answer:
        "No. Curly quotes, long dashes and special spaces also come from word processors and websites. They prove nothing about who wrote a text.",
    },
    {
      question: "Why should I replace curly quotes?",
      answer:
        "In articles you shouldn't. In code, JSON and terminal commands only straight quotes work, and curly ones cause errors.",
    },
    {
      question: "Is my text sent anywhere?",
      answer:
        "No. It is checked by your browser on your device, so passwords and private code never leave it.",
    },
  ],
});
