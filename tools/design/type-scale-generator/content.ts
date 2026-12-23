import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Set the size of your body text and pick a ratio.",
    "Choose how many larger and smaller sizes you need.",
    "Look at the sizes on a sample page, for desktop and phone.",
    "Copy the code for CSS, Tailwind, Sass or a design tool.",
  ],
  sections: [
    {
      heading: "One size, one ratio",
      paragraphs: [
        "A type scale replaces dozens of guessed font sizes with a short list. You start with the body text and multiply by the same number again and again. With 16px and a ratio of 1.25, you get 20, 25, 31.25, 39.06 and 48.83px. Dividing gives the small sizes for captions and labels.",
        "Because every step has the same relation to the next, headings look like a family. It also ends discussions: a new heading takes one of the existing sizes, and nobody invents 27px.",
      ],
    },
    {
      heading: "Choosing the ratio",
      paragraphs: [
        "The names come from music, where the same ratios describe the distance between two notes. For design, only the effect counts: a small ratio is calm and suits screens full of information, a large one is dramatic and needs room.",
      ],
      table: {
        caption: "Ratios and what they suit",
        head: ["Ratio", "Fourth step from 16px", "Good for"],
        rows: [
          ["1.125", "25.63px", "Dashboards, apps, dense tables"],
          ["1.2", "33.18px", "Shops, documentation, phones"],
          ["1.25", "39.06px", "Most websites and blogs"],
          ["1.333", "50.52px", "Magazines, landing pages"],
          ["1.618", "109.66px", "Posters and portfolios"],
        ],
      },
    },
    {
      heading: "Why phones need their own scale",
      paragraphs: [
        "A heading of 49px looks elegant on a laptop and fills a phone with two words. The body text, on the other hand, should hardly shrink at all. So the phone gets a smaller ratio with the same base size. Large headings then come down a lot and small text stays readable.",
        "Between the two, the sizes grow smoothly with the width of the screen. The code uses `clamp()` for that, without any media queries. If you want other screen widths, build single sizes with the [CSS Clamp Generator](/tools/clamp-generator).",
      ],
    },
    {
      heading: "Line height belongs to it",
      paragraphs: [
        "Large text needs less space between its lines than small text. The code therefore suggests a line height for each size: 1.6 for 16px, 1.3 for 32px and 1.1 from 51px on. Fonts with tall letters may need a little more, so trust your eyes on the sample page.",
        "Keep the list short. Three to five sizes above the body text are plenty for most sites.",
      ],
    },
  ],
  useCases: [
    "Setting up the typography of a new website or app.",
    "Replacing a mess of font sizes in an old project.",
    "Creating text styles for a Figma or Penpot file.",
    "Adding your own sizes to a Tailwind CSS theme.",
  ],
  faq: [
    {
      question: "Do I have to use exact decimals?",
      answer:
        "No. Tick the option to round to whole pixels if you like tidy numbers. Nobody will see the difference between 39.06 and 39 pixels.",
    },
    {
      question: "Which size should the body text have?",
      answer:
        "16px is a safe start. Long articles read well at 18 to 20px. Go below 16px only for secondary text, not for paragraphs people should read.",
    },
    {
      question: "Will the Tailwind code replace the built-in sizes?",
      answer:
        "Sizes with the same name are replaced, such as text-lg or text-2xl. All others remain, so you may end up with a mix if your scale has fewer steps than Tailwind's.",
    },
    {
      question: "How do I assign the sizes to h1, h2 and so on?",
      answer:
        "Pick by looks. A common choice is the fourth step for h1, the third for h2 and the second for h3. Skipping a step between h1 and h2 makes the page title stand out more.",
    },
  ],
});
