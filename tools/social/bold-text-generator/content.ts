import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the words you want in bold.",
    "Compare the eight versions. Bold without serifs looks most natural in apps.",
    "Press Copy beside the one you want.",
    "Paste it into your post, bio or message.",
  ],
  sections: [
    {
      heading: "Bold where there is no bold button",
      paragraphs: [
        "Facebook posts, Instagram captions and posts on X give you a plain box and nothing else. Pressing Ctrl+B does nothing there. Only the longer posts of X Premium subscribers have bold and italics of their own. What does work is pasting letters that are bold by nature. Unicode has them for mathematics, where a bold v and a normal v mean different things. This page exchanges every letter from A to Z, in both sizes, and every digit.",
        "There are two main families. Letters without serifs look close to the fonts of phone apps, so a single bold word blends into the sentence. Letters with serifs look like print, which suits a quote or a title. Both have bold digits, which makes them useful for prices, dates and phone numbers that people should notice.",
      ],
    },
    {
      heading: "Use the real bold where you can",
      paragraphs: [
        "Some apps have formatting of their own, and it is the better choice, since the words stay normal letters. In WhatsApp, put an asterisk on both sides, or let the [WhatsApp Text Formatter](/tools/whatsapp-text-formatter) do it. Email programs, documents and blog editors have a button. Reserve these letters for places that offer nothing.",
      ],
      table: {
        caption: "How to get bold text in different places",
        head: ["Place", "Way"],
        rows: [
          ["WhatsApp", "`*word*`"],
          ["Email, Google Docs, Word", "Ctrl+B, or Cmd+B on a Mac"],
          ["Markdown, Discord, Reddit", "`**word**`"],
          [
            "Facebook posts, Instagram, X, LinkedIn",
            "Copy bold letters from here",
          ],
        ],
      },
    },
    {
      heading: "Three things that bold letters break",
      paragraphs: [
        "Reading aloud comes first. Software for blind people may announce each letter as mathematical bold, which turns a sentence into a puzzle. Then there is search: if a job title or a product exists only in bold letters, people who search for it in normal letters may miss it. And finally the count: on X, each bold letter uses two of the 280 characters.",
        "None of this matters much for one or two words in a longer post. It does for a whole paragraph. A good habit is to highlight the part that readers would underline on paper, and to write names, links and hashtags in plain letters. A hashtag in bold letters is a different tag, and may not be linked at all.",
        "If you write whole posts with several highlights, the [LinkedIn Text Formatter](/tools/linkedin-text-formatter) is more convenient. It has a writing box with buttons, so only the words you select turn bold.",
      ],
    },
  ],
  useCases: [
    "Shops putting a price or a closing date in bold in a Facebook post.",
    "Job seekers marking a skill in a profile text.",
    "Event organisers highlighting the place and time.",
    "Writers who want a bold title above a plain text post.",
  ],
  faq: [
    {
      question: "How do I make text bold on Facebook?",
      answer:
        "A normal Facebook post has no bold button. Type your words here, copy the bold version and paste it into the post. In some groups, Facebook offers formatting of its own, which is the better choice there.",
    },
    {
      question: "Can I make bold letters with accents or in Hindi?",
      answer:
        "No. Unicode has bold forms only for the letters A to Z, the Greek alphabet and digits, and this tool leaves Greek as it is. Letters such as é or न stay as you typed them.",
    },
    {
      question: "Will everyone see the bold letters?",
      answer:
        "Nearly all current phones and computers show them. Very old devices may show empty boxes instead, so don't write anything vital only in bold letters.",
    },
    {
      question: "Which bold is the best for a bio?",
      answer:
        "Bold without serifs. It is close to the letters that apps use, stays readable at small sizes and has bold digits as well.",
    },
  ],
});
