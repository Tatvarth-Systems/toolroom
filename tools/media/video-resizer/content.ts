import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Choose Same shape to change the resolution, or New shape for a format such as 9:16.",
    "For a new shape, decide what fills the space around the picture.",
    "Play the preview to check it.",
    "Press Resize video and save the result.",
  ],
  sections: [
    {
      heading: "From wide to upright without losing the sides",
      paragraphs: [
        "A wide video in an upright app leaves empty space above and below. There are two honest ways out. Either the sides are cut off and the middle fills the screen, or the whole picture stays and something fills the space around it.",
        "Blurred video puts a soft, slightly darker copy of the same scene behind the picture, as many news and sports clips do. Black and white are calmer and suit slides or product shots. If the important part isn't in the middle, use the [Video Cropper](/tools/video-cropper) instead, where you place the frame yourself.",
      ],
    },
    {
      heading: "Which size for which purpose",
      paragraphs: [
        "The number in names such as 1080p is the shorter side of the picture. An upright phone video of 1080 × 1920 pixels is therefore 1080p too.",
      ],
      table: {
        caption: "Common sizes",
        head: ["Purpose", "Shape", "Pixels"],
        rows: [
          ["Stories, Reels, Shorts, TikTok", "9:16", "1080 × 1920"],
          ["Portrait post", "4:5", "1080 × 1350"],
          ["Square post", "1:1", "1080 × 1080"],
          ["Presentation, TV, YouTube", "16:9", "1920 × 1080"],
        ],
      },
    },
    {
      heading: "Smaller is useful, larger rarely",
      paragraphs: [
        "Going from 4K to 1080p saves a lot of data, and on a phone or a laptop you will hardly notice it. Many older computers also play the result more smoothly. If only the file size matters, the [Video Compressor](/tools/video-compressor) finds a good picture size by itself.",
        "Making a video larger works, but it can't bring back details that were never recorded. It helps when an editor or a screen asks for certain pixels. The page tells you when the new size is above the original.",
        "Resize last if you plan more changes, because each time the picture is written it loses a little.",
      ],
    },
    {
      heading: "Keep the edges free",
      paragraphs: [
        "Apps lay names, buttons and captions over the edge of upright videos. Text near the border can disappear behind them. The [Safe Zone Checker](/tools/safe-zone-checker) shows which areas are covered.",
      ],
    },
  ],
  useCases: [
    "Posting a wide video as a Reel or a Short.",
    "Turning a 4K recording into Full HD for a presentation.",
    "Bringing clips from different devices to one size.",
    "Meeting the exact pixels of an advertising screen.",
  ],
  faq: [
    {
      question: "How do I turn a landscape video into portrait?",
      answer:
        "Choose New shape and 9:16, then Blurred video, a color, or the choice that cuts off the sides.",
    },
    {
      question: "Does resizing reduce the quality?",
      answer:
        "A smaller picture has fewer details, but looks sharp at its own size. The picture is always written anew, so High is a good setting.",
    },
    {
      question: "Can I stretch a video to fill the frame?",
      answer:
        "No. Faces and circles would look wrong. The picture keeps its proportions, and the rest is filled or cut off.",
    },
    {
      question: "What happens to the sound?",
      answer: "It is copied as it is wherever the format allows.",
    },
    {
      question: "Why is my number changed by one pixel?",
      answer: "Video formats accept only even numbers, so 1281 becomes 1282.",
    },
  ],
});
