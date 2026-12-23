import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Corners for ordinary boxes or Blob for organic shapes.",
    "Move the slider, or untick the box to set each corner on its own.",
    "For a blob, drag the four handles along the edges or press Surprise me.",
    "Copy the CSS. Blobs can also be saved as an SVG file.",
  ],
  sections: [
    {
      heading: "Pixels or percent",
      paragraphs: [
        "With pixels, corners look the same on a small button and on a wide banner. With percent, they grow with the box, and sideways and upwards separately. That is why `50%` turns a square into a circle but a wide button into an ellipse.",
        "For a pill shape, use a pixel value that is far too large, such as `999px`. Browsers shrink corners that don't fit, all by the same factor, until they just touch. The ends become perfect half circles whatever the width.",
      ],
      table: {
        caption: "Common shapes",
        head: ["Shape", "Value", "Works on"],
        rows: [
          ["Card", "20px", "Any box"],
          ["Pill", "999px", "Any box"],
          ["Circle", "50%", "Squares only"],
          ["Tab", "24px 24px 0 0", "Boxes that sit on a line"],
          ["Chat bubble", "28px 28px 28px 4px", "Messages"],
        ],
      },
    },
    {
      heading: "Rounded boxes inside rounded boxes",
      paragraphs: [
        "A picture inside a card often looks slightly wrong, and the reason is usually the radius. If both have the same one, the gap gets thicker at the corners. The curves need a common center, which means the inner radius is the outer radius minus the space between them.",
        "A card with 20 pixels and a gap of 12 pixels therefore needs 8 pixels inside. If the gap is as large as the radius or larger, the inner corners should be square. The tool does this sum for every corner and shows both boxes.",
      ],
    },
    {
      heading: "How a blob works",
      paragraphs: [
        "Each corner can have two radii, one sideways and one up or down. In CSS they are separated by a slash: `30% 70% 40% 60% / 70% 40% 60% 30%`. If the two curves on every side add up to exactly 100%, no straight line is left and the box turns into a smooth blob.",
        "The four handles mark the points where two curves meet, so the sum is always right. Blobs work well as frames for portraits: put the rule on the image itself. Behind text, a blob filled with a [gradient](/tools/gradient-generator) looks livelier than a flat one. The SVG has the same outline and can be used in Figma, Illustrator or Canva.",
      ],
    },
  ],
  useCases: [
    "Matching the corners of an image to the card around it.",
    "Making pill buttons, tabs and chat bubbles.",
    "Cropping a profile photo into an organic shape.",
    "Drawing blob shapes for a poster or a slide background.",
  ],
  faq: [
    {
      question: "Why don't the corners of my image change?",
      answer:
        "The radius is probably on the element around the image. Either set it on the image itself or add overflow: hidden to the element around it.",
    },
    {
      question: "In which order are the four values written?",
      answer:
        "Clockwise from the top left: top left, top right, bottom right, bottom left. With two values, the first is for top left and bottom right, the second for the other two.",
    },
    {
      question: "Can I animate a blob?",
      answer:
        "Yes. Browsers can move smoothly between two border-radius values. Copy two blobs, use them as steps of a CSS animation and let it run slowly, about ten seconds for each direction.",
    },
    {
      question: "Does border-radius work on tables?",
      answer:
        "Not if the table uses border-collapse: collapse. Set it to separate with border-spacing: 0, or put the table into a rounded box with overflow: hidden.",
    },
  ],
});
