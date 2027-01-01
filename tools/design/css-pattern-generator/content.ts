import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose one of the eleven patterns.",
    "Set the two colors, the spacing and the thickness.",
    "Lower the opacity until the pattern stays in the background.",
    "Copy the CSS, or save an SVG tile or a PNG.",
  ],
  sections: [
    {
      heading: "What the code looks like",
      paragraphs: [
        "Dots, lines, stripes, checks and solid grids can be drawn with CSS gradients alone, so you get two or three short lines. For waves, zigzag, honeycomb and the others, gradients would need long and fragile tricks. There the tool writes a tiny SVG straight into the CSS. It is about 300 characters long and needs no extra file.",
        "Both kinds stay sharp on every screen and repeat without a seam. The label above the code tells you which one you have.",
      ],
      table: {
        caption: "Patterns and what they are good for",
        head: ["Pattern", "Character", "Often used for"],
        rows: [
          [
            "Dots, grid",
            "Technical, tidy",
            "App backgrounds, notebooks, canvases",
          ],
          [
            "Stripes, lines",
            "Active, directional",
            "Notices, disabled areas, progress bars",
          ],
          ["Waves, polka dots", "Friendly, soft", "Food, children, crafts"],
          ["Zigzag, triangles", "Bold, retro", "Posters, headers, packaging"],
          [
            "Honeycomb, plus signs",
            "Precise, modern",
            "Science, health, technology",
          ],
        ],
      },
    },
    {
      heading: "Keeping a pattern quiet",
      paragraphs: [
        "A pattern behind text is there to be felt, not read. Pick two shades of the same color, keep the opacity below about 20%, and give the text a plain area if it is longer than a headline. High contrast stripes and tight grids can flicker while scrolling and are unpleasant for people who are prone to migraine.",
        "Spacing changes the mood more than color does. Small spacing looks like fabric or paper, large spacing looks like a graphic. Try the extremes first and then settle in between. Look at the result at arm's length: if your eye keeps going back to the pattern, make it lighter.",
      ],
    },
    {
      heading: "Using the files elsewhere",
      paragraphs: [
        "The SVG tile is one repeat of the pattern without a background color. In Illustrator you can drag it into the swatches. Figma opens it as a drawing you can edit. The PNG is a finished area in the size you choose, ready for slides, a print shop or an image fill in Figma.",
        "Patterns also combine well with a soft [gradient](/tools/gradient-generator) underneath. If you would rather have something irregular, try the [Noise Texture Generator](/tools/noise-texture-generator).",
      ],
    },
  ],
  useCases: [
    "Making an empty page or a login screen look less bare.",
    "Marking disabled or reserved areas with diagonal stripes.",
    "Printing dot grid or squared paper for notes.",
    "Designing wrapping paper, labels or slide backgrounds.",
  ],
  faq: [
    {
      question: "Will I see lines between the tiles?",
      answer:
        "Lines run past the edge of the tile, so they join up. At some browser zoom levels, sizes are rounded and a hairline can show for a moment. Spacing in whole, even pixels keeps that rare.",
    },
    {
      question: "How do I use the CSS?",
      answer:
        "Paste the lines into the rule for the element you want to fill, for example body or .hero. The element needs a height, either from its content or from CSS.",
    },
    {
      question: "Can I print graph paper with this?",
      answer:
        "Yes. Choose Grid and save a PNG. For 5 mm squares at 300 dots per inch, use a spacing of 59 pixels. An A4 page at that resolution is 2480 × 3508 pixels, which you can enter under Other size.",
    },
    {
      question: "Why is the pattern missing in my email newsletter?",
      answer:
        "Many email programs ignore CSS backgrounds, and some block SVG. Use the PNG as an ordinary image there, or do without a pattern.",
    },
  ],
});
