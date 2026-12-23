import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter a base color, such as the main color of your logo.",
    "Choose a harmony, which decides how the other colors relate to it.",
    "Lock the colors you want to keep and press Surprise me to replace the rest.",
    "Copy single colors, the code for all five, or a link to the palette.",
  ],
  sections: [
    {
      heading: "What the harmonies do",
      paragraphs: [
        "A harmony is a rule for walking around the color wheel. Colors that sit close together feel calm. Colors from opposite sides pull at each other, which draws attention. None of them is right or wrong, so try a few with your own base color and see which one matches the mood of your project.",
      ],
      table: {
        caption: "Which harmony fits which job",
        head: ["Harmony", "Turn on the wheel", "Works well for"],
        rows: [
          [
            "Analogous",
            "25° and 50° to each side",
            "Calm pages, wellness, nature",
          ],
          ["Complementary", "180°", "One strong call to action"],
          [
            "Split complementary",
            "150° and 210°",
            "Contrast with less tension",
          ],
          ["Triadic", "120° and 240°", "Playful brands, illustrations"],
          ["Square", "90°, 180° and 270°", "Charts and categories"],
          ["Single hue", "None", "Dashboards and quiet layouts"],
        ],
      },
    },
    {
      heading: "Why these colors look even",
      paragraphs: [
        "Many palette tools turn the hue in HSL. That gives a glaring yellow next to a heavy blue, even though both have the same lightness on paper. This one turns the hue in OKLCH, a color space modelled on human vision, so the colors in a palette have a similar weight.",
        "If a color would be too vivid for a normal screen, it is toned down until it fits. Your base color itself is never changed, so a brand color stays exactly as it is. You can still adjust each of the five by hand under Fine-tune each color.",
      ],
    },
    {
      heading: "From palette to finished design",
      paragraphs: [
        "Five colors aren't five equal partners. A useful rule of thumb is 60, 30 and 10: a quiet color for most of the area, a second one for sections and cards, and the strongest for the few things people should click. If everything is colorful, nothing stands out, so leave plenty of white, off-white or dark grey around the palette.",
        "Next, make sure that text stays readable on them. The [Color Contrast Grid](/tools/color-contrast-grid) checks all pairs at once. For hover states, borders and backgrounds you will need lighter and darker versions, which the [Color Scale Generator](/tools/color-scale-generator) makes from any single color.",
      ],
    },
  ],
  useCases: [
    "Finding colors that go with an existing logo.",
    "Choosing a look for a new website, shop or presentation.",
    "Trying ideas with a client and sending the result as a link.",
    "Picking distinct colors for an illustration or a wedding invitation.",
  ],
  faq: [
    {
      question: "How do I choose a base color?",
      answer:
        "Use the main color of your logo if you have one. If you are starting fresh, press Surprise me until you see something you like, then lock it.",
    },
    {
      question: "How does the link to a palette work?",
      answer:
        "The five HEX codes are written into the link after the # sign. Browsers don't send that part to a server, and nothing is stored online, so the link works for as long as the page exists.",
    },
    {
      question: "Can I use the palettes commercially?",
      answer:
        "Yes, for any project and without credit. Color combinations aren't checked against existing brands, so look at your competitors before you settle on one.",
    },
    {
      question: "Can I open the palette in Figma or Illustrator?",
      answer:
        "Yes. Press SVG swatches and import the file. You get five squares with their HEX codes, which you can pick colors from.",
    },
    {
      question: "Why does a grey base give only greys?",
      answer:
        "Grey has no hue, so there is nothing to turn. Enter a color with at least a slight tint, or choose Single hue for a set of neutral greys.",
    },
  ],
});
