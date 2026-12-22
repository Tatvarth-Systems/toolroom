import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the text color and the background color.",
    "Read the ratio and look at the preview, which uses your colors.",
    "If it fails, press Use next to one of the suggested colors.",
    "Copy the new HEX code from the color box.",
  ],
  sections: [
    {
      heading: "What the contrast ratio means",
      paragraphs: [
        "The ratio compares how much light two colors give off. It runs from 1:1, where both are the same, to 21:1 for black on white. The order doesn't matter: white on blue has the same ratio as blue on white.",
        "The minimums come from the Web Content Accessibility Guidelines, WCAG for short. Level AA is what most laws, tenders and company policies ask for. AAA is stricter and worth aiming for in long texts.",
      ],
      formula: ["ratio = (lighter + 0.05) ÷ (darker + 0.05)"],
      table: {
        caption: "Minimum contrast in WCAG 2.2",
        head: ["What", "AA", "AAA"],
        rows: [
          ["Normal text", "4.5:1", "7:1"],
          ["Large text: 24px, or 18.66px bold", "3:1", "4.5:1"],
          ["Icons, input borders and other controls", "3:1", "No rule"],
          ["Logos, decoration and disabled buttons", "No rule", "No rule"],
        ],
      },
    },
    {
      heading: "How the suggested colors are found",
      paragraphs: [
        "A failing color rarely needs replacing. Usually it only has to be a bit darker or lighter. The tool moves the lightness in tiny steps in both directions, keeps the hue, and stops at the first color that passes. White with the orange `#ea580c` reaches only 3.55:1, for example. The slightly darker `#cf4b00` passes and still looks like the same brand.",
        "Ratios are always rounded down here. A pair at 4.499 shows as 4.49 and fails, because the guidelines don't allow rounding up.",
      ],
    },
    {
      heading: "Mistakes that are easy to miss",
      paragraphs: [
        "Grey text on white is the most common one. `#777777` looks fine on a good monitor but reaches just 4.47:1. The lightest grey that passes is `#767676`. Placeholder text in forms has to pass too, and so does text on a hover color.",
        "For text on a photo or a gradient, test the spot where the contrast is lowest. A dark layer between the picture and the text helps. And don't rely on color alone: a red border says nothing to somebody who can't tell red from green, so add an icon or a few words.",
        "To test a whole brand palette in one go, use the [Color Contrast Grid](/tools/color-contrast-grid).",
      ],
    },
  ],
  useCases: [
    "Checking button, link and form colors before a website goes live.",
    "Fixing contrast errors that Lighthouse or an accessibility audit reported.",
    "Making slides and posters that can be read from the back of the room.",
    "Finding a darker version of a brand color that works for text.",
  ],
  faq: [
    {
      question: "What is a good contrast ratio?",
      answer:
        "At least 4.5:1 for normal text and 3:1 for large text and icons. For long articles or older readers, aim for 7:1 or more.",
    },
    {
      question: "What counts as large text?",
      answer:
        "Text from 18 points, which is 24 CSS pixels, or from 14 points, about 18.66 pixels, when it is bold. Everything smaller needs the higher ratio.",
    },
    {
      question: "Does my logo have to pass?",
      answer:
        "No. WCAG makes an exception for logos and for text that is pure decoration. The same colors in a button or a heading do have to pass.",
    },
    {
      question: "Is a page accessible if every color passes?",
      answer:
        "Contrast is only one part of it. Keyboard use, labels, headings and text alternatives for images matter just as much, and a color tool can't check those.",
    },
    {
      question: "Does this tool use APCA?",
      answer:
        "No. It uses the WCAG 2 formula, which current laws and audits refer to. APCA is a newer method that isn't part of a finished standard.",
    },
  ],
});
