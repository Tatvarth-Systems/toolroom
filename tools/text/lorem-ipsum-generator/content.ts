import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose how much text you need and in what unit: paragraphs, sentences, words or list items.",
    "Pick lorem ipsum, or Hindi placeholder text to test Devanagari fonts and layouts.",
    "Choose plain text, HTML or Markdown, and for paragraphs, how long they should be.",
    "Copy the text or download it. Press New text for a different version with the same settings.",
  ],
  sections: [
    {
      heading: "What lorem ipsum is and why designers use it",
      paragraphs: [
        "Lorem ipsum is scrambled Latin taken from Cicero's De finibus bonorum et malorum, written in 45 BC, and it has been the standard filler text in printing, publishing and web design for decades. Because the words look like real language but can't be read, people reviewing a layout look at the type, spacing and structure instead of getting distracted by what the text says. It also has a natural mix of short and long words, so lines break and paragraphs fill out the way real copy would.",
        "Placeholder text is useful anywhere content isn't ready yet: website and app mockups, brochure and presentation templates, theme demos, and testing how a CMS, a card layout or an email template copes with long and short content. Replace it with real copy before anything goes live; search engines and readers treat leftover lorem ipsum as a sign of an unfinished page.",
      ],
    },
    {
      heading: "Hindi placeholder text for Devanagari layouts",
      paragraphs: [
        "Latin filler tells you nothing about how a design handles Hindi. Devanagari has a headline that joins letters, vowel signs above and below the line, and conjunct letters, so text in Hindi needs more line height and often a different font size than English. Choose Hindi and the generator builds sentences from everyday Hindi words, ending each with a danda `।`, so you can check fonts, line spacing, truncation and buttons with realistic Devanagari text before the real translations arrive.",
        "The Hindi sentences are random strings of real words and carry no meaning, just like lorem ipsum. That keeps reviewers focused on the layout, and it means nothing in the placeholder can be mistaken for final copy.",
      ],
    },
    {
      heading: "Paragraphs, words, lists, HTML and Markdown",
      paragraphs: [
        "Paragraphs come in three lengths: short (two to four sentences), medium (four to seven) and long (seven to eleven), with sentences of six to fifteen words and an occasional comma. Words gives an exact word count, handy for checking a heading or a field at a precise length, and Sentences gives an exact number of sentences in one block. List items makes short entries for menus, feature lists and navigation.",
        "Choose HTML to get each paragraph wrapped in `<p>` tags, or list items in a `<ul>`, ready to paste into a page or a template. Markdown writes list items with `-` so they paste straight into a README, a docs site or a CMS that uses Markdown. Untick Start with Lorem ipsum dolor sit amet if the familiar opening would make a mockup look obviously fake.",
      ],
      table: {
        caption: "Common amounts of placeholder text",
        head: ["Need", "Setting"],
        rows: [
          ["A blog post body", "5 paragraphs, medium"],
          ["A product card description", "2 sentences"],
          ["A page or SEO title", "8 words"],
          ["A feature list", "6 list items"],
          ["A long article to test scrolling", "20 paragraphs, long"],
        ],
      },
    },
    {
      heading: "Made on your device",
      paragraphs: [
        "The text is put together in your browser from built-in word lists, so it appears instantly and works offline. To count the words in your real copy once it's written, use the [Word Counter](/tools/word-counter). For realistic names, addresses and other sample records rather than filler text, use the [Mock Data Generator](/tools/mock-data-generator).",
      ],
    },
  ],
  useCases: [
    "Filling website, app and email mockups before the real copy is written.",
    "Testing how a template handles long and short paragraphs.",
    "Checking Hindi fonts and line spacing with Devanagari placeholder text.",
    "Creating HTML paragraphs or Markdown lists for theme demos and docs.",
  ],
  faq: [
    {
      question: "What does lorem ipsum mean?",
      answer:
        "Nothing, on purpose. It comes from a passage by Cicero, but the words are cut and scrambled so the text can't be read and doesn't distract from the design.",
    },
    {
      question: "Can I get lorem ipsum in HTML?",
      answer:
        "Yes. Choose HTML under Format. Paragraphs are wrapped in p tags and list items in a ul list, ready to paste into a page or template.",
    },
    {
      question: "Is there Hindi dummy text?",
      answer:
        "Yes. Choose Hindi to get placeholder sentences made of everyday Hindi words in Devanagari, ending with a danda, for testing fonts and layouts.",
    },
    {
      question: "How do I get an exact number of words?",
      answer:
        "Set How many to the number you need and choose Words. You get exactly that many words, starting with Lorem ipsum unless you untick it.",
    },
  ],
});
