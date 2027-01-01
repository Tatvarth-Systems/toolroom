import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a picture onto the box, choose one, or paste it.",
    "Type your words in the text box below the picture.",
    "Drag the text to its place, and its dot to make it larger or smaller.",
    "Choose font, color and what lies behind the letters.",
    "Press Add text for another one, then Download.",
  ],
  sections: [
    {
      heading: "Text that can be read on any photo",
      paragraphs: [
        "Photos are light in one place and dark in another, so plain letters get lost somewhere. That is why new texts start in white with a dark outline, which stays readable everywhere. It isn't always the prettiest choice, and there are three others.",
        "A shadow is quieter and works on photos that are fairly even, such as sky, sea or a wall. A box behind the text is the safest option for small print and busy backgrounds. Nothing at all is best when the photo has an empty area in a clear tone, and looks the most professional there.",
      ],
      table: {
        caption: "What to put behind the letters",
        head: ["Setting", "Good for"],
        rows: [
          ["Outline", "Large, short words on any photo"],
          ["Shadow", "Titles on calm backgrounds"],
          ["Box", "Prices, small print, busy backgrounds"],
          ["Nothing", "Empty, even areas"],
        ],
      },
    },
    {
      heading: "Small rules that help",
      paragraphs: [
        "Say one thing. A picture in a feed is looked at for a second or two, which is enough for about six words. If you need more, make the main words large and put the rest in a second, smaller text.",
        "Look for the calm part of the photo and write there, not across a face. Leave some room to the edge, since many apps cut a strip off or lay buttons over it. The nine dots under Move to put a text exactly in a corner or in the middle, always at the same distance.",
        "Check the size on a phone. Hold it at arm's length: what you can't read then, others won't read either.",
      ],
    },
    {
      heading: "Fonts and languages",
      paragraphs: [
        "There are eight fonts: a plain one, a classic one with serifs, a typewriter, a heavy one for headlines and four kinds of handwriting. The first three cover Latin, Greek and Cyrillic letters, the others mainly Latin ones. For letters that a font doesn't have, such as Tamil, Arabic, Chinese and others, as well as for emoji, the browser takes a font from your device. The text then looks right, but may look a little different on another device while you edit. In the saved picture it is fixed.",
      ],
    },
  ],
  useCases: [
    "Writing a price and a phone number on a product photo.",
    "Making a greeting or an invitation from a family photo.",
    "Putting a quote on a landscape for a post.",
    "Labelling the parts in a photo for a lesson or a manual.",
  ],
  faq: [
    {
      question: "Can I add several texts with different fonts?",
      answer:
        "Yes, as many as you like. Each has its own font, size, color and angle. Click a text on the picture to change it.",
    },
    {
      question: "How do I write several lines?",
      answer:
        "Press Enter in the text box. The buttons beside the font align the lines to the left, to the middle or to the right.",
    },
    {
      question: "Can I change the text after I saved the picture?",
      answer:
        "Not in the saved file, because the letters are part of the picture then. While this page is open you can go on editing and save again. Keep the original photo for later.",
    },
    {
      question: "Can I write on a picture vertically?",
      answer:
        "Yes. Set Angle to 90 or -90 degrees. Any other angle works too, for example for a slanted sale sign.",
    },
    {
      question: "Does the text get blurry?",
      answer:
        "No. It is drawn at the full number of pixels of your picture. Around sharp letters a JPG can show faint dots, so choose PNG when the text is small.",
    },
  ],
});
