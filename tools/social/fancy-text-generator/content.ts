import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste a name, a bio or a short line.",
    "Scroll through the styles, or pick a group such as Letters or Bubbles.",
    "Press Copy next to the style you like.",
    "Paste it into your bio, post, chat or game.",
  ],
  sections: [
    {
      heading: "Not fonts, but other letters",
      paragraphs: [
        "When you change a font in a document, the letters stay the same and only their look changes. Most apps for posts and chats don't offer that. The styles here take another road. Unicode, the list of characters that all devices share, holds many extra alphabets made for mathematics, phonetics and East Asian typesetting. This page swaps your letters for their twins in those alphabets, and since they are characters like any others, they survive copying and pasting.",
        "That also explains the gaps. Unicode has bold digits but no italic ones, and small raised letters for nearly every letter except `q`. If a style has no form for a letter you typed, the letter stays as it is, and a note under the row tells you which ones. Hindi, Arabic and other alphabets have no such twins at all.",
      ],
    },
    {
      heading: "Which style for what",
      paragraphs: [
        "Bold and italic without serifs are the easiest to read and look at home in most apps. Cursive and gothic suit a name or a title, but tire the eye after a few words. Bubbles and boxes work as headings in a bio. Glitch text piles accents above and below each letter, which can spill into the lines around it, and some games and apps strip it out.",
      ],
      table: {
        caption: "Where each kind of style fits",
        head: ["Style", "Good for", "Watch out for"],
        rows: [
          [
            "Bold, italic",
            "Highlights in posts and bios",
            "Digits stay plain in italics",
          ],
          ["Cursive, gothic", "Names, titles", "Hard to read in long lines"],
          [
            "Bubbles, boxes",
            "Short headings",
            "Dark boxes for A, B, O and P can show as emoji",
          ],
          [
            "Lines",
            "Old prices, jokes",
            "Lines may sit unevenly in some fonts",
          ],
          ["Glitch", "Usernames, spooky posts", "Often removed by apps"],
        ],
      },
    },
    {
      heading: "Before you put it in your profile",
      paragraphs: [
        "Styled letters come at a price. A screen reader, which blind people use to have text read aloud, may spell out each letter with its mathematical name or say nothing. Search often fails too: someone who types your name in normal letters may not find a profile written in cursive. Keep your name, your shop's name and your hashtags plain, and use a style for decoration.",
        "Each styled letter can also count double. On X, a bold letter uses two characters, so a bio fills up faster. If you see empty boxes on an older phone, its fonts lack these letters. And if you ever need the normal text again, the [Fancy Text Remover](/tools/fancy-text-remover) brings it back.",
      ],
    },
  ],
  useCases: [
    "Creators giving a bio a heading that stands out.",
    "Players choosing a stylish name for a game.",
    "Students decorating a group name or a status.",
    "Shops marking a sale in a post without a picture.",
  ],
  faq: [
    {
      question: "Can I use these fonts on Instagram?",
      answer:
        "Yes, in bios, captions and comments. The name field may refuse some characters, and usernames accept only plain letters, digits, dots and underscores.",
    },
    {
      question: "Why do I see squares or question marks?",
      answer:
        "The device has no font with those characters. It happens mostly on older phones and with rare styles. Try bold or italic, which nearly all devices can show.",
    },
    {
      question: "Are the styles free to use?",
      answer:
        "Yes. They are ordinary Unicode characters, so there is no font license to buy, and you can use them anywhere text is accepted.",
    },
    {
      question: "Does the page save what I type?",
      answer:
        "No. The styles are made in your browser as you type, and nothing is sent or stored.",
    },
  ],
});
