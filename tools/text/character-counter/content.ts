import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type in the box, paste your text, or open a `.txt` file.",
    "Read the character total, with and without spaces, alongside words, lines and bytes.",
    "Pick a limit, such as an X post or a meta description, or set your own, to see how much room is left.",
    "If you are over, the part past the limit is highlighted so you know exactly what to cut.",
    "Tick Check each line to count a list of headlines or titles one line at a time.",
  ],
  sections: [
    {
      heading: "What counts as a character",
      paragraphs: [
        "A character here is what you would point at on the screen: a letter, a digit, a space, a punctuation mark or an emoji. Behind the scenes many of these are stored as more than one piece. The 👍🏽 emoji is a thumb plus a skin tone, and the Hindi syllable `स्ते` is four code points joined together, yet each one is a single character to a reader, and this counter counts it once.",
        "Characters (with spaces) includes every space, tab and line break, which is how most forms, platforms and assignment briefs count. Without spaces leaves all of those out, which some publishers and translation agencies use for pricing. The breakdown below the totals splits the rest into letters, digits, punctuation and symbols, and emoji, so you can see what your text is made of.",
      ],
    },
    {
      heading: "Why two tools can disagree about the same text",
      paragraphs: [
        "Plain English text gives the same count almost everywhere. Differences appear with emoji, accented letters and Indian scripts, because software can count three different things: characters as people see them, Unicode code points, or the 16-bit units JavaScript uses. An HTML form field with `maxlength` counts those 16-bit units, so an emoji takes two of its places.",
        "That is why the counter also shows bytes. The UTF-8 byte count is the size of the text when saved to a file or a database column. English letters take one byte each, `₹` takes three and most emoji take four. If a database or an API has a byte limit rather than a character limit, the byte figure is the one to watch.",
      ],
      table: {
        caption: "How the same text is measured in different ways",
        head: ["Text", "Characters", "JavaScript length", "UTF-8 bytes"],
        rows: [
          ["`hello`", "5", "5", "5"],
          ["`₹500`", "4", "4", "6"],
          ["`👍🏽`", "1", "4", "8"],
          ["`नमस्ते`", "3", "6", "18"],
        ],
      },
    },
    {
      heading: "Character limits you can check against",
      paragraphs: [
        "The limit list covers the places people most often write to a fixed length: page titles and meta descriptions for Google, posts on X, Bluesky, Threads, Instagram and LinkedIn, YouTube titles and descriptions, Google Ads headlines and descriptions, and app store listings. Choose one and the counter shows how much room is left, or how far over you are, with the overflowing words highlighted.",
        "Google does not cut search titles and descriptions at a fixed number of characters. It cuts them by width on the screen, so a title full of wide letters such as `W` is cut sooner than one with narrow letters. Treat 60 and 155 as safe targets rather than hard rules. X also counts some characters as two, such as emoji and Chinese or Japanese letters, and every link as 23, so check such posts in the [Social Post Character Counter](/tools/social-post-character-counter), which counts the way each platform does.",
        "For text messages, where the encoding changes the limit, use the [SMS Character Counter](/tools/sms-character-counter). For word limits on essays and articles, the [Word Counter](/tools/word-counter) adds reading time and sentence counts.",
      ],
    },
    {
      heading: "Checking many lines at once",
      paragraphs: [
        "Ad platforms and app stores often want a batch of short lines: fifteen headlines, a set of subject lines, a list of product titles. Tick Check each line and every line gets its own count in a table, with any line over the chosen limit marked in red and the number of extra characters beside it. Paste your whole list once instead of checking each line separately.",
      ],
    },
  ],
  useCases: [
    "Marketers fitting ad headlines, meta descriptions and captions into each platform's limit.",
    "Students checking application and scholarship answers that set a character limit.",
    "App developers trimming store titles, subtitles and short descriptions.",
    "Developers checking how many bytes a string takes before saving it to a database.",
    "Translators and writers who quote or bill by characters without spaces.",
  ],
  faq: [
    {
      question: "Does the character count include spaces?",
      answer:
        "The main Characters total includes spaces, tabs and line breaks. The Without spaces figure beside it leaves them all out, so you can use whichever your form or client asks for.",
    },
    {
      question: "How many characters can an X post have?",
      answer:
        "A standard X post can have 280 characters. X counts emoji and Chinese, Japanese and Korean letters as two, and every link as 23, so a post with those fills up faster than this counter's plain total suggests.",
    },
    {
      question:
        "Why does an emoji count as one character here but two elsewhere?",
      answer:
        "This counter counts characters as you see them. Programs that measure JavaScript length, including HTML forms with maxlength, count most emoji as two and some as more. Both figures are shown, so you can match the one your platform uses.",
    },
    {
      question: "Is my text sent anywhere?",
      answer:
        "No. Counting happens in your browser and nothing you type or open is uploaded or saved. You can check this in your browser's network panel.",
    },
    {
      question: "Can I count characters in Hindi or other Indian languages?",
      answer:
        "Yes. Conjuncts and vowel signs are joined to their letter, so a syllable like स्ते counts as one character, the way a reader sees it. The byte count shows the larger stored size.",
    },
  ],
});
