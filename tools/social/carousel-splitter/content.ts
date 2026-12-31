import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a wide picture, such as a panorama or a design that runs over several slides.",
    "Check the number of slides. The tool starts with the one that keeps most of the picture.",
    "Choose the shape of the slides and move the marked area until no line cuts through a face or a word.",
    "Swipe through the preview to see how the slides join.",
    "Download the slides, numbered from left to right.",
  ],
  sections: [
    {
      heading: "How a seamless carousel works",
      paragraphs: [
        "A feed gives a wide photo only a narrow band. Cut into slides, the same photo fills the frame several times, and people pull it past like a view from a train. The trick is that the right edge of one slide and the left edge of the next show neighboring pixels. All slides here get exactly the same size, so nothing jumps between them.",
        "The preview scrolls in the same way as an app does. Swipe slowly from one slide to the next and watch the seam. A line that crosses it, such as a horizon, a rope or a road, makes people want to see where it leads.",
      ],
    },
    {
      heading: "Designing on one long canvas",
      paragraphs: [
        "You can also start from an empty canvas in a design program. Make it as wide as all slides together, let shapes and photos run across the borders, and keep texts inside one slide each. Leave a little room on both sides of every border, because letters that touch it look cut off while the slide stands still.",
      ],
      table: {
        caption: "Size of the canvas for slides that are 1080 pixels wide",
        head: ["Slides", "Portrait, 4:5", "Tall, 3:4", "Square"],
        rows: [
          ["3", "3240 × 1350", "3240 × 1440", "3240 × 1080"],
          ["5", "5400 × 1350", "5400 × 1440", "5400 × 1080"],
          ["10", "10800 × 1350", "10800 × 1440", "10800 × 1080"],
        ],
      },
    },
    {
      heading: "What the platforms allow",
      paragraphs: [
        "Instagram takes [up to 20 photos and videos](https://help.instagram.com/269314186824048) in one post, and the shape you choose there applies to all of them. Newer versions of the app are reported to allow mixed shapes, but a picture that runs on needs one shape. This tool stops at 20 for that reason. Other apps have limits of their own, which are often lower, so check them before you design a long story.",
        "On LinkedIn, documents are the usual way to get pages to swipe through. Put the slides into one file with [Images to PDF](/tools/images-to-pdf) and upload that. This page isn't connected to any of these platforms. It hands you ordinary picture files.",
      ],
    },
  ],
  useCases: [
    "Showing a mountain panorama in full height instead of as a thin strip.",
    "Cutting a long infographic or timeline into steps.",
    "Presenting a row of products on one continuous background.",
    "Showing a street, a stage or a group photo from end to end.",
  ],
  faq: [
    {
      question: "How many slides should I choose?",
      answer:
        "The number that wastes the least. For a 3:1 panorama that is about four portrait slides or three square ones. The page shows how much of the picture is used.",
    },
    {
      question: "In which order do I upload the slides?",
      answer:
        "From the lowest number to the highest. Select them in that order in the app, because it keeps the order in which you tap them.",
    },
    {
      question: "Why is there a thin line between slides in the app?",
      answer:
        "Some apps leave a small gap while you swipe. It is part of the app and not of the pictures, and it disappears when a slide has stopped.",
    },
    {
      question: "Does cutting reduce the quality?",
      answer:
        "Hardly. Slides are brought to 1080 pixels across and saved in high quality. If your picture has fewer pixels, it is enlarged, and the page warns you.",
    },
    {
      question: "Can I cut from top to bottom?",
      answer:
        "Not here. The [Image Splitter](/tools/image-splitter) cuts strips and any grid.",
    },
    {
      question: "Is my picture uploaded?",
      answer: "No. Your browser cuts it on your device.",
    },
  ],
});
