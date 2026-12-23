import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your brand color.",
    "Give it a name, such as `brand` or `primary`.",
    "Check the shades in the list and in the small sample card.",
    "Choose Tailwind CSS, CSS variables, Sass or JSON and copy the code.",
  ],
  sections: [
    {
      heading: "Your color stays exactly as it is",
      paragraphs: [
        "Many generators put the color you enter at step 500 and bend it to fit. Here it lands on the step that suits its lightness, without any change. The purple `#7c3aed` becomes 600, the darker blue `#1d4ed8` becomes 700 and the light yellow `#facc15` becomes 200. The other ten steps are then built around it.",
        "The step with your color is marked in the list, so you can see at a glance which class or variable is your real brand color.",
      ],
    },
    {
      heading: "What each step is for",
      paragraphs: [
        "The numbers are a habit rather than a rule, but following them makes a design easier to read for everybody on the team. Light steps are for areas, middle steps for things you click, dark steps for text. In dark mode the same scale is read from the other end.",
      ],
      table: {
        caption: "Common uses of the steps",
        head: ["Steps", "Typical use", "With white text"],
        rows: [
          ["50, 100", "Page sections, hover on white, alerts", "Not readable"],
          ["200, 300", "Borders, dividers, disabled parts", "Not readable"],
          ["400, 500", "Icons, charts, accents in dark mode", "Rarely enough"],
          ["600, 700", "Buttons, links, active items", "Usually enough"],
          ["800, 900, 950", "Headings, text, dark backgrounds", "Easy to read"],
        ],
      },
    },
    {
      heading: "How the shades are worked out",
      paragraphs: [
        "Mixing a color with white and black is quick, but the light shades turn chalky and the dark ones muddy. This tool works in OKLCH instead. It lowers the lightness in steps that look even, keeps the hue, and lets the color be strongest in the middle and softer at both ends.",
        "Each row shows how well black or white text can be read on it. For normal text the ratio should be at least 4.5:1. If you want to test two particular shades with each other, use the [Contrast Checker](/tools/contrast-checker).",
        "In Tailwind CSS 4, paste the code into your main CSS file below the import. Classes such as `bg-brand-600` and `text-brand-900` work right away. For version 3 there is a block for `tailwind.config.js`.",
      ],
    },
  ],
  useCases: [
    "Adding a brand color to a Tailwind CSS project.",
    "Building the color part of a design system.",
    "Finding a matching hover color, border and background for a button.",
    "Making a tinted grey that goes with the main color.",
  ],
  faq: [
    {
      question: "Why isn't my color at step 500?",
      answer:
        "Because it is lighter or darker than a typical 500. Moving it there would either change your color or leave too little room for the shades on one side.",
    },
    {
      question: "Should I export HEX or OKLCH?",
      answer:
        "HEX works everywhere, including older browsers and design apps. OKLCH is supported by all current browsers and is what Tailwind CSS 4 uses for its own colors. Both look the same here.",
    },
    {
      question: "How do I make a dark mode from the scale?",
      answer:
        "Swap the ends. Use 900 or 950 for backgrounds, 100 or 200 for text, and one step lighter for buttons, such as 400 or 500 instead of 600.",
    },
    {
      question: "Can I make a grey scale?",
      answer:
        "Yes. Enter a grey, or a grey with a slight tint such as #78716c. Neutral greys stay neutral, and tinted ones keep their warmth or coolness in every step.",
    },
  ],
});
