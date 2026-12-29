import { defineContent } from "@/catalog/types";

import { shoeChart } from "./logic";

export const content = defineContent({
  howTo: [
    "Choose women, men or children.",
    "Say what you know: a US, UK or European size, or the length of your foot.",
    "Pick the size, and read the others beside it.",
    "Compare the foot length shown with your own foot before you order.",
  ],
  sections: [
    {
      heading: "US, UK and EU sizes side by side",
      paragraphs: [
        "A UK size is one below the US men's size. For women the gap is two, so a US women's 8 is a UK 6 and an EU 39. European numbers are the same for everyone, and so are UK numbers at most brands.",
      ],
      table: {
        caption: "Adult shoe sizes and the foot length they fit",
        head: ["UK", "US women", "US men", "EU", "Foot"],
        rows: shoeChart("women")
          .slice(1)
          .map((size) => [
            String(size.uk),
            String(size.us),
            String(size.uk + 1),
            String(size.eu),
            `${(size.length / 10).toFixed(1)} cm`,
          ]),
      },
    },
    {
      heading: "How to measure your foot",
      paragraphs: [
        "Stand on a sheet of paper with your heel against a wall and your weight on both feet. Mark the tip of the longest toe, which isn't always the big one, and measure from the wall to the mark. Do both feet and use the longer one. Feet swell a little during the day, so measure in the afternoon.",
        "One UK or US size is a third of an inch, about 8.5 mm. One EU size is two thirds of a centimetre, about 6.7 mm. Half a centimetre is therefore more than half a size.",
      ],
      formula: [
        "UK size = 3 × Foot length in inches − 23",
        "EU size = 1.5 × Foot length in cm + 2",
      ],
    },
    {
      heading: "Why charts disagree",
      paragraphs: [
        "EU steps are shorter than UK steps, so the numbers can't line up. By the formula, a UK 8 is EU 41.4. Shops round that up to 42, and so does this page. When you start from an EU size, a neighbouring UK or US size may fit just as well.",
        "Brands add their own habits. The formula gives US women's sizes as UK plus 2, and the UK retailer Next does the same. Nike's chart adds 2.5, so its US women's 8 is a UK 5.5. That is why there is a second US row for women. Nike also prints larger EU numbers for men, with 42.5 for a UK 8.",
      ],
    },
    {
      heading: "Children's sizes",
      paragraphs: [
        "Children's UK and US sizes run up to 13.5 and start again at 1. US sizes carry a letter to keep them apart: 10C is a small child's shoe and 1Y a school child's. A child's US size is about half a size above the UK one.",
        "The sizes here fit the foot as it is. Leave some room to grow, and measure again every few months. To turn other lengths into inches, use the [length converter](/tools/length-converter), and for the rest of the wardrobe there is the [clothing size converter](/tools/clothing-size-converter).",
      ],
    },
  ],
  useCases: [
    "Ordering trainers from a shop abroad.",
    "Reading the box of shoes marked only in EU sizes.",
    "Buying shoes as a present when you only have a foot length.",
    "Adding a size chart to a small online shop.",
  ],
  faq: [
    {
      question: "What is a US women's 8 in EU size?",
      answer:
        "EU 39 and UK 6, for a foot of about 24.5 cm. At Nike and some other sports brands a women's 8 is a UK 5.5, and still EU 39.",
    },
    {
      question: "What is EU 42 in US men's?",
      answer:
        "About a US 9, which is a UK 8. Some brands call the same shoe EU 42.5, so compare the length in centimetres too.",
    },
    {
      question: "How do I turn a men's size into a women's size?",
      answer:
        "Add 1 to 1.5 to the US men's number. A men's 7 is a women's 8 by the standard and an 8.5 at many sports brands. UK and EU sizes don't change.",
    },
    {
      question: "Which sizes do India and Australia use?",
      answer:
        "India uses UK sizes. Australia and New Zealand use UK sizes for men and children, and US sizes for women.",
    },
    {
      question: "Should I go up or down if I am between sizes?",
      answer:
        "Up, in most cases. A shoe that is a little long can take an insole or a thicker sock. A shoe that is too short can't be fixed.",
    },
  ],
});
