import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter a width and a height, or pick an example.",
    "Read the ratio and its common name.",
    "To resize, type a new width or height. The other side follows.",
    "To change the shape, choose a ratio and see what is cut or added.",
  ],
  sections: [
    {
      heading: "What the two numbers mean",
      paragraphs: [
        "An aspect ratio describes a shape, not a size. A phone video, a television and a projector screen can all be 16:9: for every 16 parts of width, there are 9 parts of height. To find it, divide both sides by the largest number that fits into both. For 1920 × 1080, that is 120, which leaves 16 and 9.",
        "Not every size gives neat numbers. Many laptops have 1366 × 768 pixels, which comes to 683:384. That is 16:9 with a rounding error, and the calculator tells you so.",
      ],
      table: {
        caption: "Where common ratios are used",
        head: ["Ratio", "Example in pixels", "Used for"],
        rows: [
          ["16:9", "1920 × 1080", "YouTube, TV, slides"],
          ["9:16", "1080 × 1920", "Stories, Reels, Shorts"],
          ["4:5", "1080 × 1350", "Upright social posts"],
          ["1:1", "1080 × 1080", "Square posts, profile pictures"],
          ["3:2", "6000 × 4000", "Photos from most cameras"],
          ["4:3", "4032 × 3024", "Photos from most phones"],
        ],
      },
    },
    {
      heading: "Resize without distortion",
      paragraphs: [
        "If you change only one side of a picture, faces get wide and circles turn into eggs. Both sides have to change by the same factor. Type the side you know, and the other one is worked out and rounded to a whole pixel.",
        "For video, tick the option for even numbers. The usual formats store color in blocks of two by two pixels, and many programs refuse a height such as 853. The error from rounding is far too small to see.",
      ],
    },
    {
      heading: "Crop or add bars",
      paragraphs: [
        "To turn a wide picture into an upright one, something has to give. Cropping fills the whole frame but loses content. Going from 16:9 to 9:16 costs more than two thirds of the picture. Bars keep everything, but the picture gets small. Many people fill the bars with a blurred copy of the picture.",
        "It is best to plan ahead. When you take a photo or film for several channels, keep the main subject in the middle and leave room around it. For paper, the [Print Size Calculator](/tools/print-size-calculator) also tells you whether the pixels are enough.",
      ],
    },
  ],
  useCases: [
    "Finding the right height for a video 1280 pixels wide.",
    "Checking what a square crop will cut off a photo.",
    "Preparing one picture for a website, a post and a story.",
    "Reserving space for pictures in CSS, so that the page doesn't jump.",
  ],
  faq: [
    {
      question: "Is 1080 × 1350 a 4:5 picture?",
      answer:
        "Yes. Divide both sides by 270 and you get 4 and 5. It is a common size for upright posts.",
    },
    {
      question: "Is 21:9 really 21 to 9?",
      answer:
        "Not quite. Monitors sold as 21:9 mostly have 2560 × 1080 or 3440 × 1440 pixels, which is 64:27 and 43:18. The name is just easier to remember and to compare with 16:9.",
    },
    {
      question: "What does aspect-ratio do in CSS?",
      answer:
        "It keeps a box in shape when only its width is known. Together with object-fit: cover, a picture fills the box without being stretched.",
    },
    {
      question: "Does this page change my pictures?",
      answer:
        "No, it only does the sums. Use the numbers in your photo or video program.",
    },
  ],
});
