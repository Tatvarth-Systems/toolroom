import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your colors, one per line. Add a name in front if you like, such as `Rust: #c2410c`.",
    "Find the text color on the left and the background along the top.",
    "Choose Body text to hide every pair that is too weak.",
    "Save the table as CSV for your brand guide.",
  ],
  sections: [
    {
      heading: "Why test the whole palette",
      paragraphs: [
        "A brand guide usually shows colors side by side and leaves the rest to luck. Then somebody puts the brand green on the brand red, and nobody can read it. A palette of six colors has 15 pairs, and checking them one by one is work that people skip.",
        "The sample palette on this page shows how it tends to go. Only 5 of its 15 pairs are good enough for body text. Mustard on dark ink is excellent at 11.41:1, while mustard on paper reaches a mere 1.46:1. Rust and teal look very different, but they are almost equally dark, so text in one on the other scores 1.05:1.",
      ],
    },
    {
      heading: "How to read the cells",
      paragraphs: [
        "Each cell shows the pair as it would look, with the ratio and the strictest level it reaches in WCAG 2.2, the accessibility guidelines for the web. The diagonal is empty, because a color has no contrast with itself.",
      ],
      table: {
        caption: "Labels in the grid",
        head: ["Label", "Ratio", "Use it for"],
        rows: [
          ["AAA", "7:1 or more", "Anything, including long texts"],
          ["AA", "4.5:1 or more", "Text of every size"],
          ["Large only", "3:1 or more", "Headings from 24px, icons, borders"],
          ["Fail", "Below 3:1", "Decoration without a meaning"],
        ],
      },
    },
    {
      heading: "What to do with a weak palette",
      paragraphs: [
        "You don't have to throw colors away. Most palettes only lack a very dark and a very light neutral. Add both, and nearly every brand color has a partner that works.",
        "If a particular pair has to work, open it in the [Contrast Checker](/tools/contrast-checker), which suggests the closest shade that passes. Or create a full set of light and dark versions with the [Color Scale Generator](/tools/color-scale-generator) and paste the ones you like in here.",
        'Then write the good pairs into your brand guide as a short list. People follow "white on teal, ink on mustard" far more often than a page of rules.',
      ],
    },
  ],
  useCases: [
    "Adding a table of allowed color pairs to a brand guide.",
    "Checking the CSS variables of a website or a theme in one go.",
    "Choosing text and background colors for charts, badges and labels.",
    "Showing a client why two brand colors shouldn't be combined.",
  ],
  faq: [
    {
      question: "Which formats can I paste?",
      answer:
        "HEX, RGB, HSL, OKLCH and CSS color names, one per line. Lines such as --brand: #c2410c; from a stylesheet work as they are, and so do Sass variables.",
    },
    {
      question: "Does it matter which color is the text?",
      answer:
        "Not for the ratio, which is the same both ways. It can matter for the look, since thin light text on a dark background seems bolder than the reverse.",
    },
    {
      question: "How many colors can I test?",
      answer:
        "Up to 16, which gives 120 different pairs. With more than that, the table becomes too wide to be useful.",
    },
    {
      question: "What about see-through colors?",
      answer:
        "They are treated as solid, because their contrast depends on what lies behind them. Work out the mixed color first, for example with the color picker on your screen, and enter that.",
    },
  ],
});
