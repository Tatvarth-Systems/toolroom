import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a value in pixels or in rem. The other field follows.",
    "Change the root font size if your page doesn't use 16px.",
    "For a whole file, paste your CSS in the box below.",
    "Choose the direction, check the result and copy it.",
  ],
  sections: [
    {
      heading: "What a rem is",
      paragraphs: [
        "One rem is the font size of the page itself, the `html` element. Browsers start with 16 pixels, so 1rem is 16px, 1.5rem is 24px and 0.875rem is 14px. To get from pixels to rem, divide by 16. To go back, multiply.",
        "The point of rem is respect for the reader. Many people with weaker eyesight set a larger font size in their browser. Text in rem grows with that setting, text in pixels ignores it. Zooming enlarges both.",
      ],
      table: {
        caption: "Common sizes with a root of 16px",
        head: ["Pixels", "Rem", "Typical use"],
        rows: [
          ["12px", "0.75rem", "Small print"],
          ["14px", "0.875rem", "Labels, captions"],
          ["16px", "1rem", "Body text"],
          ["24px", "1.5rem", "Subheading, padding"],
          ["32px", "2rem", "Heading"],
          ["48px", "3rem", "Large heading, section spacing"],
        ],
      },
    },
    {
      heading: "What to convert and what to leave",
      paragraphs: [
        "Font sizes should always be in rem. Spacing around text and the width of text columns benefit too, because the proportions stay right when the text grows. Hairline borders, shadows and small icons may stay in pixels. That is why the converter leaves values up to 1px alone, and you can raise that limit.",
        "It also skips comments, text in quotes, file addresses and class names such as `p-16px`. Percentages, em and all other units stay as they are.",
      ],
    },
    {
      heading: "Two traps",
      paragraphs: [
        "Some projects set the root to 62.5%, so that 1rem equals 10px and the sums get easier. If yours does, enter 10 as the root size. Add third-party components with care, though, since they usually expect 16 and will look too small.",
        "Media queries play by their own rule. There, 1rem always means the size set in the browser, normally 16px, no matter what your page sets. If you tick the option for media queries, the converter takes that into account, even with a root of 10.",
        "If a size should also change with the width of the screen, use the [CSS Clamp Generator](/tools/clamp-generator) instead of several media queries.",
      ],
    },
  ],
  useCases: [
    "Turning the pixel values of a Figma design into rem.",
    "Making an old stylesheet respect the reader's font size.",
    "Finding out how large 0.8125rem really is.",
    "Moving a project away from the 62.5% trick.",
  ],
  faq: [
    {
      question: "How many rem is 16px?",
      answer:
        "Exactly 1rem, as long as neither the page nor the visitor has changed the root font size.",
    },
    {
      question: "What is the difference between em and rem?",
      answer:
        "em depends on the font size of the element or its parent, so nested elements can multiply it. rem always looks at the root of the page and stays predictable.",
    },
    {
      question: "Can I convert Sass or Less files?",
      answer:
        "Yes, values written with px are found there as well. Sums such as $gap * 2px need a look by hand, because the converted number may no longer make sense in the formula.",
    },
    {
      question: "Why are there up to four decimals?",
      answer:
        "Because 13px is 0.8125rem. Shorter numbers would be off by a fraction of a pixel, and the extra digits cost nothing.",
    },
  ],
});
