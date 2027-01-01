import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the text with styled letters.",
    "The plain version appears beside it.",
    "Tick the option for digits if ² or ① should become 2 or 1 as well.",
    "If the page notices upside-down text, press Turn it back.",
    "Copy the plain text or download it.",
  ],
  sections: [
    {
      heading: "Why styled letters cause trouble",
      paragraphs: [
        "A name such as `𝓐𝓷𝓪𝔂𝓪` looks like a name to you. To a computer it is five mathematical signs. That is why it can't be found by searching for Anaya, lands at the end of a sorted list, breaks an import into a customer database, and leaves a gap when a screen reader reads it aloud. People run into this when they copy a profile, collect sign-ups from a form or receive a post in which every heading is bold.",
        "This tool looks up each styled letter and puts the normal one in its place. It knows bold, italic, cursive, gothic, typewriter, double-struck and wide letters, small capitals, raised and lowered letters, and letters in circles and boxes. It also takes off lines through or below words, and the piles of accents known as glitch or Zalgo text.",
      ],
    },
    {
      heading: "What it leaves alone",
      paragraphs: [
        "A careless cleaner does harm. Taking away every accent turns `résumé` into `resume` and damages names in Vietnamese or Yoruba. This one keeps accents that belong to a letter, and removes marks only when three or more pile up on it. In glitch text the real accents go with the pile, so check such words. Hindi, Tamil, Arabic and Chinese stay as they are, and so do emoji.",
        "Small digits need a decision. In `m²` the raised 2 carries a meaning, and `m2` would be wrong in a text about flats. Digits like ², ₂ and ① therefore stay, unless you tick the box. The same caution applies to phonetics: a few signs of the phonetic alphabet are the same characters as small capitals, so don't run pronunciations through this tool.",
      ],
      table: {
        caption: "Before and after",
        head: ["Fancy", "Plain"],
        rows: [
          ["𝗕𝗼𝗹𝗱 𝘁𝗲𝘅𝘁", "Bold text"],
          ["𝓒𝓾𝓻𝓼𝓲𝓿𝓮", "Cursive"],
          ["Ⓑⓤⓑⓑⓛⓔ", "Bubble"],
          ["ꜱᴍᴀʟʟ ᴄᴀᴘꜱ", "small caps"],
          ["ｗｉｄｅ", "wide"],
        ],
      },
    },
    {
      heading: "Hidden characters, too",
      paragraphs: [
        "Styled text often travels with things you can't see: characters without width, empty cells that hold lines open, or spaces that aren't quite spaces. They make two texts that look alike count as different. The first option takes them out, and it is on from the start. Joiners inside emoji and Indian scripts are kept, since they are needed there.",
        "To see exactly which characters a text contains, open the [Unicode Inspector](/tools/unicode-inspector). For text from an AI assistant or a PDF, with Markdown signs and curly quotes, the [Text Cleaner](/tools/text-cleaner) offers more steps.",
      ],
    },
  ],
  useCases: [
    "Recruiters and sales teams cleaning names before an import.",
    "Moderators who need to search or filter posts.",
    "Editors turning a decorated post into an article.",
    "People with screen readers who want to hear what a bio says.",
  ],
  faq: [
    {
      question: "How do I turn fancy text into normal text?",
      answer:
        "Paste it into the left box. The normal letters appear on the right at once, ready to copy.",
    },
    {
      question: "Can it read text in a picture?",
      answer:
        "No, it works with characters only. For a picture or a scan, save it as a PDF and use OCR PDF, which reads the words and makes them selectable.",
    },
    {
      question: "Will it change my emoji or accents?",
      answer:
        "No. Emoji, accents and letters of other alphabets are kept. The exceptions are letters in dark boxes or circles, such as the blood group signs A and B or the metro sign, which count as styled letters, and accents under a pile of glitch marks.",
    },
    {
      question: "Is it safe for customer data?",
      answer:
        "The text is changed in your browser and isn't sent anywhere, so names and addresses stay on your device.",
    },
  ],
});
