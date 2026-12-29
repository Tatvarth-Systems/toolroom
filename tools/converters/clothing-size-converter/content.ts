import { defineContent } from "@/catalog/types";

import { MEN, WOMEN } from "./logic";

export const content = defineContent({
  howTo: [
    "Choose the clothes: women's, or men's jackets, shirts or trousers.",
    "If you know your size in one country, pick the country and the size.",
    "If not, switch to measurements and enter them in centimetres or inches.",
    "Compare the body measurements shown with the shop's own chart before you buy.",
  ],
  sections: [
    {
      heading: "Women's dress sizes by country",
      paragraphs: [
        "A US size is four below the UK one, so a US 8 is a UK 12. Australia and New Zealand use the UK numbers. In the rest of Europe the number depends on where the label was made.",
      ],
      table: {
        caption: "Women's sizes and body measurements in centimetres",
        head: [
          "US",
          "UK",
          "France",
          "Germany",
          "Italy",
          "Bust",
          "Waist",
          "Hips",
        ],
        rows: WOMEN.map((size) =>
          [
            size.us,
            size.uk,
            size.fr,
            size.de,
            size.it,
            size.bust,
            size.waist,
            size.hips,
          ].map(String),
        ),
      },
    },
    {
      heading: "There is more than one “EU” size",
      paragraphs: [
        "This catches out most people who shop abroad. A UK 12 is a 40 in France and Spain, a 38 in Germany, the Netherlands and Scandinavia, and a 44 in Italy. British and American shops that print “EU” usually mean the French number. A German shop means its own.",
        "So a dress marked 40 can be a UK 12 or a UK 14. Look at the country of the brand, or go by the centimetres.",
      ],
      formula: [
        "Italian size ≈ Bust in cm ÷ 2",
        "French size = Italian size − 4",
        "German size = Italian size − 6",
      ],
    },
    {
      heading: "Men's suits, shirts and trousers",
      paragraphs: [
        "Men's sizes are body measurements, so they convert neatly. A suit in the US and UK carries the chest in inches. Europe uses half the chest in centimetres, which works out as the inch size plus 10. Trousers are sold by the waist in inches, and the European number is that plus 16. Shirts go by the collar, in inches or in centimetres.",
      ],
      table: {
        caption: "Men's jackets, with the trousers most suits pair them with",
        head: [
          "Jacket, US and UK",
          "Jacket, Europe",
          "Trousers, US and UK",
          "Trousers, Europe",
        ],
        rows: MEN.trousers.map((size, index) => [
          String(MEN.jacket[index].inches),
          String(MEN.jacket[index].eu),
          String(size.inches),
          String(size.eu),
        ]),
      },
    },
    {
      heading: "How to measure",
      paragraphs: [
        "Bust or chest: around the fullest part, under the arms. Waist: the narrowest part, usually just above the navel. Hips: the widest part. Neck: around the base, with one finger under the tape. Keep the tape level and don't pull it tight.",
        "If your measurements point to different sizes, buy for the largest and have the rest taken in. The page does that for you and tells you which part decided it.",
      ],
    },
    {
      heading: "How exact is this?",
      paragraphs: [
        "The country numbers are settled. The centimetres are not. The figures here come from the chart that the UK retailer Next publishes, and another British brand allows 3 cm more at the bust for the same size. Cheaper brands and luxury labels vary more. Treat the result as a starting point and trust the shop's own chart over this one.",
        "For shoes, see the [shoe size converter](/tools/shoe-size-converter).",
      ],
    },
  ],
  useCases: [
    "Ordering a dress from an Italian or American shop.",
    "Finding a size from measurements when buying second hand.",
    "Hiring a suit abroad for a wedding.",
    "Writing a size guide for a small fashion shop.",
  ],
  faq: [
    {
      question: "What is a US size 8 in UK and EU sizes?",
      answer:
        "UK 12, and EU 40 on most British and American labels. In Germany it is a 38, in Italy a 44 and in Japan a 13.",
    },
    {
      question: "What is EU 38 in US size?",
      answer:
        "A US 6 if the label uses French sizes, as Spanish and most international brands do. On a German, Dutch or Scandinavian label it is a US 8.",
    },
    {
      question: "What is a 40 regular suit in Europe?",
      answer:
        "A 50. Add 10 to the chest size in inches. Regular means the standard length for a man of about average height.",
    },
    {
      question: "What is a 16 collar in centimetres?",
      answer:
        "About 41 cm. A 15 is 38, a 15.5 is 39 and a 17 is 43. Above 17.5 some brands print a number one lower than others.",
    },
    {
      question: "Is Australia the same as the UK or the US?",
      answer:
        "The same as the UK for women's clothes. An Australian 12 is a UK 12 and a US 8.",
    },
  ],
});
