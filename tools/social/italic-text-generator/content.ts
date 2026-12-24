import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write or paste the words you want in italics.",
    "Pick the plain slant for posts, or the one with serifs for a bookish look.",
    "Press Copy next to it.",
    "Paste the words back into your sentence.",
  ],
  sections: [
    {
      heading: "What italics are for",
      paragraphs: [
        "Italics change the tone of a word without shouting. They mark titles of books, films and songs, words from another language, a thought, or the one word you would stress when speaking. `I never said she took it` means something else depending on which word leans. Social apps leave you with capitals or asterisks for that, and both feel louder than they should.",
        "This page writes your words with the slanted letters of Unicode. They were added for mathematics, where variables are set in italics, and they stay slanted wherever you paste them, because the slant is part of the character.",
      ],
    },
    {
      heading: "Two slants, and a small h with a story",
      paragraphs: [
        "The clean slant has no serifs and matches the look of phone apps. The other one has serifs and resembles a printed novel. Both exist in bold as well, and one row adds an underline for titles.",
        "Look closely at the serif version and you may notice that the `h` comes from elsewhere. When Unicode added the italic alphabet, a slanted `h` already existed as the sign for Planck's constant in physics, `ℎ`. So the place in the alphabet was left empty, and everyone uses the physicist's letter. This generator does the same, while simpler ones leave a hole or a box in the middle of the word.",
        "There are no italic digits in Unicode. A year or a price stays upright, and the note under each row reminds you.",
      ],
    },
    {
      heading: "When to leave it plain",
      paragraphs: [
        "Slanted letters aren't letters to every program. A screen reader may skip them, and a search for a book title won't find one written this way. If the title is the point of your post, write it once in plain letters too. In apps with real formatting, use that: `_word_` in WhatsApp, or Ctrl+I in email and documents.",
        "One or two words, a title or a short quote are the right length. For emphasis that should be seen from afar, the [Bold Text Generator](/tools/bold-text-generator) is the better tool, and for a name with more swing, try the [Cursive Text Generator](/tools/cursive-text-generator).",
      ],
      table: {
        caption: "What usually goes in italics",
        head: ["What", "Example"],
        rows: [
          ["Titles", "𝘛𝘩𝘦 𝘎𝘶𝘪𝘥𝘦"],
          ["Foreign words", "𝘧𝘦𝘳𝘯𝘸𝘦𝘩"],
          ["Stress", "I 𝘯𝘦𝘷𝘦𝘳 said that"],
          ["Thoughts", "𝘕𝘰𝘵 𝘢𝘨𝘢𝘪𝘯, she thought."],
        ],
      },
    },
  ],
  useCases: [
    "Book and film reviewers writing titles in captions.",
    "Writers sharing a line of dialogue or a thought.",
    "Language teachers setting foreign words apart.",
    "Anyone who wants to stress a word without capitals.",
  ],
  faq: [
    {
      question: "How do I write in italics on Instagram?",
      answer:
        "Instagram has no italic button for captions or bios. Copy the slanted letters from here and paste them where you need them.",
    },
    {
      question: "Why are my numbers not slanted?",
      answer:
        "Unicode has no italic digits, so no generator can make them. They stay upright, which is easy to overlook in a short line.",
    },
    {
      question: "What is the difference between italic and cursive?",
      answer:
        "Italic letters lean but keep their shape. Cursive letters look like handwriting with loops. They are separate alphabets in Unicode.",
    },
    {
      question: "Do slanted letters count as normal characters?",
      answer:
        "They count as characters, but on X each one uses two instead of one. Instagram and other apps may also count them double.",
    },
  ],
});
