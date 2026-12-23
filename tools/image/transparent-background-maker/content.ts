import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a logo, a drawing or a product photo onto the box.",
    "The color at the edges disappears at once. Raise the tolerance if traces are left, lower it if too much goes.",
    "Click enclosed areas, such as the inside of an O, to clear them too.",
    "Tidy up with Erase and Bring back.",
    "Download the PNG, or put a new color behind it.",
  ],
  sections: [
    {
      heading: "How a color becomes see-through",
      paragraphs: [
        "The page reads the color along the edges of your picture and follows it inward until it meets something else. White inside your logo is therefore safe, even though it has the same color as the paper around it. Click it if you want it gone, or let the color disappear in the whole picture.",
        "The border between logo and background is the hard part. Its dots are a mixture of both, and a simple eraser leaves a pale rim that shows up on a dark page. Here the share of the old background is worked out for each of these dots and removed from its color. Curves stay smooth, on light and on dark pages.",
      ],
    },
    {
      heading: "Finding the right tolerance",
      paragraphs: [
        "Tolerance says how far a shade may be from the chosen color. A clean PNG needs very little. A JPG has faint specks around letters, and a photo has shadows, so both need more. Move the slider until the background is empty, and stop there.",
      ],
      table: {
        caption: "Where to begin",
        head: ["Picture", "Tolerance", "Also useful"],
        rows: [
          ["Logo as PNG", "5 to 15%", "Click enclosed areas"],
          ["Logo as JPG or screenshot", "15 to 25%", "Erase for single specks"],
          ["Product on white paper", "15 to 35%", "Bring back for light parts"],
          [
            "Drawing or stamp on paper",
            "25 to 45%",
            "Remove in the whole picture",
          ],
          [
            "Gray and white squares painted into the file",
            "10 to 20%",
            "Both colors are found by themselves",
          ],
        ],
      },
    },
    {
      heading: "When color isn't enough",
      paragraphs: [
        "This method needs a background that differs from the subject. A white cup on a white table has no border to follow, and no slider will find one. Photograph light things on a colored sheet of paper and dark ones on white. Even light without hard shadows does more than any setting.",
        "People in front of a real scene are a case for [Remove Background](/tools/remove-background), which knows what a person looks like. For a signature, the [Signature Extractor](/tools/signature-extractor) also evens out the paper and can change the ink.",
        "Tick Cut off empty edges before you save a logo. Without the empty space around it, the logo is easy to line up in a letter or on a website. If you still have the logo as SVG, use that, since it is see-through already and sharp at every size.",
      ],
    },
  ],
  useCases: [
    "Putting a logo on a colored website, a slide or a T-shirt.",
    "Preparing product pictures for a shop or a catalog.",
    "Making stickers from drawings.",
    "Repairing a downloaded PNG with painted gray and white squares.",
  ],
  faq: [
    {
      question: "How do I remove the white background from a logo?",
      answer:
        "Drop the logo. White at the edges is removed at once. Click the white inside letters such as O or A if it should go too, and download the PNG.",
    },
    {
      question: "Why is my saved picture white again?",
      answer:
        "JPG can't store see-through parts. Save as PNG or WebP. Some programs also show see-through areas in white, although they are empty.",
    },
    {
      question: "Can I remove two colors?",
      answer:
        "Yes. Click any further color in the picture. Each one is listed below it and can be taken off the list again.",
    },
    {
      question:
        "My downloaded PNG shows gray and white squares. Can that be fixed?",
      answer:
        "Yes, if the squares are really part of the picture. Both colors are found at the edges and removed. Check light gray parts of the subject afterwards.",
    },
    {
      question: "Can I work on many logos at once?",
      answer:
        "Yes. The colors are found for each picture, the tolerance is the same for all, and you save them as one ZIP.",
    },
    {
      question: "Does the picture lose quality?",
      answer:
        "Not as PNG. Only the background and the dots right at its border change.",
    },
  ],
});
