import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the size of your picture in pixels, or drop the file.",
    "Choose the paper and how far away people will stand.",
    "Decide whether the picture should fill the paper or be shown whole.",
    "Read the verdict and the largest sizes that still look sharp.",
  ],
  sections: [
    {
      heading: "Pixels decide, not DPI",
      paragraphs: [
        "A digital picture has no size in centimeters. It only has pixels. Spread over a small print, they lie close together and look sharp. Spread over a poster, they get large and visible. How many end up on one inch is called ppi, often written as dpi.",
        "That is why changing the DPI value in a file does nothing for its quality. A picture of 1200 × 1800 pixels stays exactly that, whether the file says 72 or 300. What counts is how large you print it.",
      ],
      table: {
        caption: "Pixels needed for 300 per inch",
        head: ["Paper", "Pixels", "Megapixels"],
        rows: [
          ["Photo 4 × 6 in", "1200 × 1800", "2.2"],
          ["Photo 5 × 7 in", "1500 × 2100", "3.2"],
          ["A4", "2481 × 3508", "8.7"],
          ["A3", "3508 × 4961", "17.4"],
          ["A2", "4961 × 7016", "34.8"],
        ],
      },
    },
    {
      heading: "Distance changes everything",
      paragraphs: [
        "The famous 300 dpi are meant for things you hold in your hand. From 30 centimeters, a good eye can tell about 290 dots per inch apart. From one meter, it is only 87, and from two meters 44. A poster of 24 × 36 inches seen from two meters therefore gets by with about 1050 × 1570 pixels.",
        "So a photo from an ordinary phone is enough for a large picture on the wall, as long as it isn't cropped much. But people do step closer to look at details. If you have pixels to spare, use them.",
      ],
    },
    {
      heading: "Shape and bleed",
      paragraphs: [
        "Phones take pictures in 4:3, cameras mostly in 3:2, and A4 is neither. Something is either cut off or left white. The drawing shows you which. If heads or text are close to the edge, choose to show everything, or crop the picture yourself. The [Aspect Ratio Calculator](/tools/aspect-ratio-calculator) helps with that.",
        "Printers that print to the edge ask for bleed, usually 3 millimeters per side or an eighth of an inch. The paper is cut afterwards, and without that strip a thin white line may show. Enter the bleed, and it is included in all pixel figures.",
      ],
    },
    {
      heading: "When the pixels aren't enough",
      paragraphs: [
        "Print smaller, add a wide white border or choose a rough material such as canvas, which hides a lot. Enlarging with software makes edges smoother but can only guess at missing detail. Pictures from messengers are often reduced, so ask for the original file first.",
      ],
    },
  ],
  useCases: [
    "Checking a phone photo before ordering a canvas.",
    "Telling a customer how large their logo file can be printed.",
    "Setting up a flyer in the right number of pixels, with bleed.",
    "Finding the resolution for a trade fair banner.",
  ],
  faq: [
    {
      question: "How many pixels does A4 have?",
      answer:
        "2480 × 3508 at 300 per inch, as most tables say. Exactly, it is 2480.3, which this page rounds up so that no thin line stays empty. At 150 per inch, half of that is enough.",
    },
    {
      question: "What is the difference between DPI and PPI?",
      answer:
        "PPI counts the pixels of the picture per inch, DPI the dots of ink from the printer. A printer uses many dots for one pixel, so its 1200 dpi don't mean you need 1200 ppi. In everyday talk, both words are used for the same thing.",
    },
    {
      question: "Does this apply to logos and text?",
      answer:
        "Not if they are vectors, as in SVG, PDF or AI files. Those have no pixels and stay sharp at any size. Text saved as part of a photo needs even more pixels than the photo itself.",
    },
    {
      question: "Is my picture uploaded when I drop it?",
      answer:
        "No. Your browser reads only its width and height, on your own device.",
    },
  ],
});
