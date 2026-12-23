import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a ready-made glass style.",
    "Choose a background for the preview, or open your own picture.",
    "Adjust the blur, tint and edge.",
    "Check the note about readable text, then copy the CSS.",
  ],
  sections: [
    {
      heading: "What makes it look like glass",
      paragraphs: [
        "Frosted glass scatters light, so things behind it turn into soft patches of color. In CSS, `backdrop-filter: blur()` does this to everything behind an element. Four small additions make it convincing: a see-through tint, a bit of extra color, a thin bright edge and a light shadow.",
        "The effect needs something to blur. On a plain white page, a glass panel is just a pale box. It works on top of photos, colorful shapes or a [mesh gradient](/tools/mesh-gradient-generator).",
      ],
      table: {
        caption: "What each setting is for",
        head: ["Setting", "Too low", "Too high"],
        rows: [
          ["Blur", "Shapes behind disturb the text", "Looks like a flat color"],
          ["Tint opacity", "Text gets lost", "No longer looks like glass"],
          ["Color boost", "Dull and grey", "Garish patches"],
          [
            "Bright edge",
            "Panel melts into the page",
            "Looks like a drawn box",
          ],
        ],
      },
    },
    {
      heading: "The problem with text on glass",
      paragraphs: [
        "A panel that looks great over your sample photo may be unreadable over the next one. Blur doesn't solve that. It removes detail, but a dark photo stays dark. Only the tint protects the text.",
        "This tool therefore checks the worst case. It puts pure black and pure white behind your panel and measures the lowest contrast the text can have. With black text on a white tint, you need at least 46% opacity to reach the 4.5:1 that the accessibility guidelines ask for. White text on a black tint needs 54%. If your panel always sits over the same calm background, you can go lower.",
      ],
    },
    {
      heading: "Browsers and settings",
      paragraphs: [
        "All current browsers support the blur. Safari needed the `-webkit-` line before version 18, so the code contains both. A browser that knows neither shows the tint without blur, which is another reason not to make it too thin.",
        "Some people turn transparency off in their system settings, because it distracts them or makes reading harder. The last part of the code gives them a solid panel. Not every browser passes that setting on yet, and those that don't simply skip it.",
        "Blur is work for the graphics chip. A menu and a few cards are fine. Dozens of glass panels in a long scrolling list can stutter on cheap phones.",
      ],
    },
  ],
  useCases: [
    "Placing a login box or a card on top of a photo.",
    "Building a sticky menu bar with the page shining through.",
    "Showing controls over a video or a map.",
    "Checking if an existing glass design has readable text.",
  ],
  faq: [
    {
      question: "Why is there no blur on my page?",
      answer:
        "Check three things. The background must be see-through, there must be something behind the element, and no parent should have its own filter, opacity below 1 or backdrop-filter. In those cases the element only sees what is inside that parent.",
    },
    {
      question: "What is the difference between filter and backdrop-filter?",
      answer:
        "filter: blur() blurs the element itself, including its text. backdrop-filter: blur() only changes what lies behind it and leaves the text sharp.",
    },
    {
      question: "Is my own picture uploaded?",
      answer:
        "No. It is only shown in the preview on your device and is gone when you close the page.",
    },
    {
      question: "How much blur is good?",
      answer:
        "Between 10 and 20 pixels suits most cards. Use more if the background has small, busy details, and less for narrow bars.",
    },
  ],
});
