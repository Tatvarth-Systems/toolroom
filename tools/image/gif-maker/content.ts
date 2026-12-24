import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop two or more pictures onto the box.",
    "Drag them into order, or press Sort by name.",
    "Set the time for each picture.",
    "Choose size, shape and how often it plays.",
    "Watch the preview, which is the finished file, and press Download.",
  ],
  sections: [
    {
      heading: "How fast should it be?",
      paragraphs: [
        "It depends on what people should do. If they are meant to read or look at each picture, give them a second or more. If the pictures should melt into a movement, stay below 0.15 seconds. In between lies a range that looks nervous, unless you want exactly that.",
        "Extra time for the last picture helps a story. The result stays for a moment before everything starts again. Back and forth plays the series there and back, which hides the jump at the end. A swing, a wink or a turning product then moves without a break.",
      ],
      table: {
        caption: "Times that work",
        head: ["For", "Time for each picture"],
        rows: [
          ["Drawn animation or burst of photos", "0.06 to 0.12 s"],
          ["Stop motion with toys or clay", "0.12 to 0.2 s"],
          ["Before and after", "1 to 1.5 s"],
          ["Product from several sides", "0.8 to 1.5 s"],
          ["Slides with a line of text", "2 to 3 s"],
        ],
      },
    },
    {
      heading: "Why GIF files get large",
      paragraphs: [
        "GIF is a format from 1987. It stores every frame almost like a picture of its own and knows only 256 colors in each. Twenty photos of 800 pixels can easily take up more room than a short video. Half the width gives about a quarter of the size, so begin with Longest side.",
        "Fewer pictures help next, and fewer colors come last. Drawings, logos and screens often look the same with 32 or 64 colors. Photos need more, and soft skies show it first. The preview has the number of kilobytes below it, so you can see what each change brings.",
      ],
    },
    {
      heading: "Pictures of different shapes",
      paragraphs: [
        "The first picture sets the shape, unless you choose one. Others are shown whole, with the background color beside them. Fill the frame cuts off their edges instead, which looks calmer in a series of photos.",
        "For stickers, use PNG files with a see-through background and tick that option. A dot in a GIF is either there or not. Soft shadows and half see-through edges therefore come out hard. To take a finished GIF apart again, use the [GIF Frame Extractor](/tools/gif-frame-extractor).",
      ],
    },
  ],
  useCases: [
    "Showing a product from all sides in a newsletter.",
    "Making a moving picture from a burst of photos.",
    "Turning drawings into a short animation for a class.",
    "Showing the steps of a recipe or a repair in one picture.",
  ],
  faq: [
    {
      question: "How do I turn photos into a GIF?",
      answer:
        "Drop them together, put them in order and press Download. Half a second for each picture is a good start for a slideshow.",
    },
    {
      question: "How many pictures can I use?",
      answer:
        "Up to 300. Long series take a while and give large files, so keep the size small for them.",
    },
    {
      question: "Why does my photo look grainy?",
      answer:
        "A frame can only have 256 colors. The missing shades are mixed from dots, which looks better than hard bands. At a smaller size you notice them less.",
    },
    {
      question: "Can I make a GIF from a video?",
      answer:
        "Yes, with [Video to GIF](/tools/video-to-gif). There you mark a part of the video and get the finished GIF. This tool works with pictures.",
    },
    {
      question: "Does it move everywhere?",
      answer:
        "Browsers, chats and presentations show it. Some email programs show only the first picture, so put the most important one at the start.",
    },
  ],
});
