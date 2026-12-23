import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop two or more pictures onto the box.",
    "Drag them into order, or press Sort by name.",
    "Choose whether they go below each other or side by side.",
    "For screenshots of one long page, tick Scrolled screenshots.",
    "Set the space between them if you want some, then press Download.",
  ],
  sections: [
    {
      heading: "One picture says it in one message",
      paragraphs: [
        "Two photos sent one after the other get separated. Someone replies in between, or a form offers a single upload field for the front and back of a card. One picture that shows both can't be torn apart, and the person at the other end sees the comparison at a glance.",
        "Side by side suits before and after, two versions of a design, or a pair of products. Below each other suits receipts, chat messages and anything that is read from top to bottom.",
      ],
    },
    {
      heading: "How a long screenshot is put together",
      paragraphs: [
        "When you scroll and take a second screenshot, a part of the page is on both. Tick the box for scrolled screenshots and the tool compares neighbors row by row, finds the part that repeats and cuts it out. Bars that stay in place, such as the header of an app and its buttons at the bottom, are taken out between the pictures too, so the result reads like one page.",
        "For this to work, scroll a little less than a full screen each time. About a quarter of the screen should show up again. Take all screenshots on the same device and leave the zoom alone. The line under the switch tells you between which pictures nothing repeated, so you know where to look. Videos, moving ads and pages that load while you scroll can get in the way.",
      ],
    },
    {
      heading: "When the pictures differ in size",
      paragraphs: [
        "By default, all pictures are brought to the size of the largest, which gives clean edges. Small ones get a bit softer when they grow. Choose the smallest instead if sharp text matters more than size, or leave every picture as it is and fill the rest with a color.",
        "A very long picture can reach the limit of what files and phones can handle. It is then made smaller as a whole, and the line under the preview says by how much. For ten or more pages, [Images to PDF](/tools/images-to-pdf) is the better choice, because a PDF can be printed and read page by page.",
      ],
      table: {
        caption: "Which settings for which job",
        head: ["Job", "Direction", "Setting"],
        rows: [
          ["Before and after", "Side by side", "As high as the highest"],
          [
            "Chat or web page in parts",
            "Below each other",
            "Scrolled screenshots",
          ],
          [
            "Receipts for a claim",
            "Below each other",
            "As wide as the widest, 20 px between",
          ],
          [
            "Icons or logos in a row",
            "Side by side",
            "Leave as they are, middle",
          ],
        ],
      },
    },
  ],
  useCases: [
    "Sending a whole chat or web page as one picture.",
    "Showing a repair or a renovation before and after.",
    "Putting front and back of a card into a single upload.",
    "Joining receipts for an expense claim.",
  ],
  faq: [
    {
      question: "How do I put two pictures side by side?",
      answer:
        "Drop both, choose Side by side and press Download. They are brought to the same height by themselves.",
    },
    {
      question: "Why was nothing cut out of my screenshots?",
      answer:
        "Either the pictures are in the wrong order, or they don't share enough. They also need the same width in pixels, so don't crop or resize them first. Below the switch you can see which pair is the problem.",
    },
    {
      question: "How many pictures can I combine?",
      answer:
        "The tool sets no number. The finished picture can have up to 60 million pixels and 16,383 pixels on its longer side, and it is scaled down when it would be larger.",
    },
    {
      question: "Which format should I save as?",
      answer:
        "JPG for photos. For screenshots with small text choose PNG, which keeps letters free of smudges.",
    },
    {
      question: "Can I arrange pictures in a grid?",
      answer:
        "That is what the [Collage Maker](/tools/collage-maker) does. It fills a square, a story or a print size with up to 24 photos.",
    },
  ],
});
