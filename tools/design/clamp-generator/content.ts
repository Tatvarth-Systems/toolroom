import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a ready-made size or enter one for small and one for large screens.",
    "Set the screen widths where growing starts and stops.",
    "Move the width slider to see the size anywhere in between.",
    "Read the zoom check and copy the CSS.",
  ],
  sections: [
    {
      heading: "How clamp() works",
      paragraphs: [
        "`clamp()` takes three values: a lower limit, a wish and an upper limit. The browser uses the wish as long as it lies between the limits. If the wish contains `vw`, one hundredth of the screen width, the size follows the screen without a single media query.",
        "The tricky part is the wish. For a heading that should be 32px on a phone 360px wide and 64px on a screen 1280px wide, it is `1.2174rem + 3.4783vw`. The first number shifts the line, the second sets how steeply it climbs. This page does the sums and draws the line.",
      ],
      table: {
        caption: "That heading at different widths",
        head: ["Screen", "Size"],
        rows: [
          ["320px", "32px, the lower limit"],
          ["768px", "46.19px"],
          ["1024px", "55.1px"],
          ["1440px", "64px, the upper limit"],
        ],
      },
    },
    {
      heading: "Zoom is where many fluid sizes fail",
      paragraphs: [
        "When people zoom in, the page acts as if the screen had become narrower. Fluid text then gets smaller while it is being enlarged, and part of the zoom is lost. With extreme values, the text hardly grows at all. Accessibility rules (WCAG 1.4.4) want text to reach twice its size.",
        "A simple rule helps: the largest size should be at most 2.5 times the smallest. That is enough for browsers that zoom in up to 500%, such as Chrome, Edge and Firefox. Safari on a Mac stops at 300%, where only 1.5 times is always enough. The zoom check goes through all common screens and tells you when text can't reach 200%. Never use `vw` alone for text either, because then zooming has no effect.",
      ],
    },
    {
      heading: "More than font sizes",
      paragraphs: [
        "Spacing gains even more. Forty-eight pixels between sections feel right on a phone and stingy on a large monitor. A fluid value for margins, gaps and the edge of the page saves many media queries. Body text should change only a little, such as from 16 to 18px.",
        "If a card appears in a wide column here and a narrow one there, the screen is the wrong measure. Switch to Container. The code then uses `cqi`, one hundredth of the container's width. For that to work, a parent needs `container-type: inline-size`.",
        "For a complete set of matching sizes, start with the [Type Scale Generator](/tools/type-scale-generator).",
      ],
    },
  ],
  useCases: [
    "Making a large page title fit on phones.",
    "Replacing three media queries for section spacing with one line.",
    "Turning two sizes from a design file into one CSS value.",
    "Checking whether fluid text can still be enlarged enough.",
  ],
  faq: [
    {
      question: "Why does the code use rem and not px?",
      answer:
        "With rem, the text also reacts to the font size people set in their browser. You can switch to px, but for text that isn't a good idea.",
    },
    {
      question: "Can a size get smaller on large screens?",
      answer:
        "Yes. Enter a larger value for small screens than for large ones. The code then subtracts, and the limits are put in the right order.",
    },
    {
      question: "Which browsers support clamp()?",
      answer:
        "All current ones. Chrome, Edge, Firefox and Safari have all had it since spring 2020. The cqi unit is newer and reached the last of them in early 2023.",
    },
    {
      question: "Which screen widths should I choose?",
      answer:
        "360 and 1280 work for most sites. If your content stops growing at a certain width, use that as the upper end, so that text and layout come to rest together.",
    },
  ],
});
