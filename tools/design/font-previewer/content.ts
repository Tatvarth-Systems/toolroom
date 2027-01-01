import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or two font files, or start with the fonts of your device.",
    "Choose which font is for the heading and which for the body text.",
    "Adjust size, line height and spacing, and type your own words.",
    "Look at single letters and sizes, then copy the CSS.",
  ],
  sections: [
    {
      heading: "Look before you install",
      paragraphs: [
        "A font shop shows a font at its best: large, with well-chosen words, on a lovely background. Your project looks different. Here you see the font with your own headline, in the size you need, next to the body font it has to get along with.",
        "The files are opened in your browser only. They aren't uploaded or installed, and they are gone when you close the page. So you can look through a whole folder of trial fonts without cluttering your computer.",
      ],
    },
    {
      heading: "What makes a good pair",
      paragraphs: [
        "Two fonts work together if they are clearly different or closely related. A serif heading above a plain sans serif is the classic. Two similar sans serifs, however, look like a mistake. If you are unsure, use one family in two weights, which hardly ever goes wrong.",
        "Compare the height of the small letters. If the x of one font is much taller than that of the other, the same size in pixels looks uneven, and you have to correct one of them. For body text, check the Letters view as well: can you tell a capital I, a small l and a 1 apart?",
      ],
      table: {
        caption: "Good starting values",
        head: ["Setting", "Heading", "Body text"],
        rows: [
          ["Size", "32 to 60px", "16 to 20px"],
          ["Line height", "1.05 to 1.25", "1.5 to 1.7"],
          ["Letter spacing", "-0.03 to 0em", "0em"],
          ["Line length", "Up to 30 letters", "50 to 75 letters"],
        ],
      },
    },
    {
      heading: "Missing characters and variable fonts",
      paragraphs: [
        "Many free fonts lack the rupee sign, accents or proper quotation marks. The browser then quietly borrows them from another font, and one letter in the middle of a word looks odd. For TTF, OTF and WOFF files, the page lists what is missing, including characters from your own text.",
        "A variable font holds many weights in one file, sometimes also widths or slants. If yours does, you will see a slider for each of them. WOFF2 files don't reveal such details here, but they are displayed like all others.",
      ],
    },
    {
      heading: "Before you publish",
      paragraphs: [
        "Being able to open a font doesn't mean you may use it. Desktop licenses often exclude websites, and trial versions exclude nearly everything. Look for a web license or an open one, such as the SIL Open Font License.",
        "For websites, WOFF2 is the best format because it is by far the smallest. The copied code expects your files in a folder called fonts. To build a full set of sizes for the pair, go on to the [Type Scale Generator](/tools/type-scale-generator).",
      ],
    },
  ],
  useCases: [
    "Comparing trial fonts for a logo or a website.",
    "Finding a body font that suits a brand's heading font.",
    "Checking whether a font has ₹, € or accented letters.",
    "Seeing what a font file from an old project looks like.",
  ],
  faq: [
    {
      question: "Are my font files uploaded?",
      answer:
        "No. Your browser reads them from your device, and nothing is sent anywhere. That also makes the page suitable for fonts under a strict license.",
    },
    {
      question: "Why can't I open a .ttc file?",
      answer:
        "It is a collection of several fonts in one file. Some browsers show only the first of them and others none, so this page doesn't open it. Font editors and some free converters can split it into single files.",
    },
    {
      question: "Can I try Google Fonts?",
      answer:
        "Yes. Download the family from Google Fonts, unpack it and drop the TTF files here. The page doesn't load fonts from other servers itself.",
    },
    {
      question: "Why does a font of my device look different for others?",
      answer:
        "Georgia or Palatino aren't installed everywhere. If one is missing, the next font in the list is used. An uploaded web font looks the same for everybody.",
    },
  ],
});
