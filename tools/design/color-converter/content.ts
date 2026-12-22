import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste a color, such as `#ea580c`, `rgb(234 88 12)` or `tomato`.",
    "Or open the color picker. In Chrome and Edge on a computer you can also pick a color from anywhere on your screen.",
    "Lower the opacity if you need a see-through color.",
    "Press Copy next to the format you need.",
  ],
  sections: [
    {
      heading: "Which color format should you use?",
      paragraphs: [
        "They all describe the same color, so the choice depends on where it goes. HEX is the one to send to other people, because every design app and every browser reads it. HSL is easy to adjust by hand. OKLCH is the best choice for building a set of shades, since its lightness matches what you see.",
        "You don't have to say what you are pasting. The format is recognised, with or without the `#`, in the older style with commas and in the newer one with spaces.",
      ],
      table: {
        caption: "The same orange in each format",
        head: ["Format", "Value", "Good for"],
        rows: [
          ["HEX", "`#ea580c`", "Sharing, design apps, CSS"],
          ["RGB", "`rgb(234 88 12)`", "Code that works with channels"],
          ["HSL", "`hsl(20.5 90.2% 48.2%)`", "Quick changes by hand"],
          [
            "OKLCH",
            "`oklch(0.646 0.194 41.1)`",
            "Shades, themes, Tailwind CSS 4",
          ],
          ["HSV", "`hsv(20.5, 94.9%, 91.8%)`", "Color pickers in design apps"],
          ["CMYK", "`cmyk(0%, 62%, 95%, 8%)`", "A first idea for print"],
        ],
      },
    },
    {
      heading: "Why HSL lightness can mislead you",
      paragraphs: [
        "Pure yellow and pure blue both have a lightness of 50% in HSL. On a white page the yellow almost disappears, while the blue is easy to read. HSL does simple sums on the red, green and blue values and ignores how our eyes work.",
        "OKLCH was made to fix that. It gives the yellow a lightness of 0.968 and the blue 0.452. When you keep that first number the same and change only the hue, the colors look equally bright. That is why the [Color Scale Generator](/tools/color-scale-generator) works in OKLCH.",
      ],
    },
    {
      heading: "Why printed colors look different",
      paragraphs: [
        "A screen shines, while ink only reflects light. Bright greens, blues and oranges on a screen often have no match in ink. The CMYK values here come from the standard formula, which doesn't know your printer, ink or paper, so treat them as a starting point.",
        "For business cards, packaging or a banner, ask the print shop for its color profile and convert the file with that profile in your design app. If a brand color has to be exact, ask for a printed sample or a spot color.",
      ],
    },
  ],
  useCases: [
    "Turning a HEX code from a brand guide into RGB or HSL for a stylesheet.",
    "Moving older CSS colors to OKLCH for a Tailwind CSS 4 theme.",
    "Finding out which color a website or a picture on your screen uses.",
    "Reading a color out loud by its closest CSS name.",
  ],
  faq: [
    {
      question: "How do I convert HEX to RGB by hand?",
      answer:
        "Split the six digits into three pairs and turn each pair from base 16 into a normal number. In #ea580c, ea is 234, 58 is 88 and 0c is 12, so the color is rgb(234 88 12).",
    },
    {
      question: "What do eight digits in a HEX code mean?",
      answer:
        "The last two are the opacity. 00 is invisible, 80 is about half and ff is solid. All current browsers understand eight-digit HEX codes in CSS.",
    },
    {
      question: "Why is there no Pick from screen button in my browser?",
      answer:
        "Your browser doesn't offer that feature to websites. It works in Chrome, Edge and other Chromium browsers on a computer. Elsewhere, use the color picker or paste a value.",
    },
    {
      question: "Why did my OKLCH color change a little?",
      answer:
        "OKLCH can describe colors that ordinary screens can't show. Such a color is replaced with the most vivid one that fits, with the same lightness and hue.",
    },
    {
      question: "Can I get a Pantone number?",
      answer:
        "No. Pantone's color books are licensed, and a match should be made with a printed swatch under good light. A print shop can help you find the closest one.",
    },
  ],
});
