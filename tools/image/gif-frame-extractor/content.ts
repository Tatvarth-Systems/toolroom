import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a GIF onto the box.",
    "All frames are listed with the time each is shown.",
    "Click the ones you want, or choose every 2nd, 3rd, 5th or 10th.",
    "Decide between single pictures and one sheet.",
    "Press Download.",
  ],
  sections: [
    {
      heading: "Whole pictures, not scraps",
      paragraphs: [
        "To save space, many GIF files store only what changes from one frame to the next. A blinking eye may be a patch of 40 × 20 pixels, with the rest left over from before. A program that copies these patches gives you scraps with holes.",
        "Here the GIF is played step by step as a browser does it, and each frame is saved as it looks at that moment. Every picture has the full size, and areas that are see-through in the GIF stay so in a PNG or WebP.",
      ],
    },
    {
      heading: "Choosing frames",
      paragraphs: [
        "The number below each frame is its place, followed by the time for which it is shown. A frame with a long time is usually the one that matters, for example the end of a joke or the finished drawing.",
        "To pick a few, press Choose none and then click them. Hold Shift to take everything between two clicks. Every 5th is a quick way to get an overview of a long GIF, since frames next to each other hardly differ.",
        "Files are numbered in order. Sorted by name, they can go straight back into the [GIF Maker](/tools/gif-maker), where you change speed, size or direction. A sheet for a slide or a report is also quickly made.",
      ],
      table: {
        caption: "What to save",
        head: ["You need", "Choose"],
        rows: [
          ["One still picture", "That frame, PNG or JPG"],
          ["Material for editing", "All frames, PNG"],
          ["An animation for a game or website", "One sheet, PNG or WebP"],
          ["An overview for a report", "Every 5th or 10th, one sheet"],
        ],
      },
    },
    {
      heading: "Sprite sheets for games and websites",
      paragraphs: [
        "A sheet puts all chosen frames side by side in rows, without gaps, so the position of each can be calculated: column times width, row times height. Set the number of frames in each row to what your program expects. For an animation in CSS, one single row is easiest.",
        "A GIF has at most 256 colors in each frame, and small files often fewer. Saving frames as PNG keeps them exactly as they are, but can't bring back what was lost when the GIF was made. JPG makes sense only for photos, and turns see-through parts white.",
      ],
    },
  ],
  useCases: [
    "Saving the best moment of a GIF as a still picture.",
    "Getting material to change a GIF frame by frame.",
    "Making a sprite sheet for a game or a website.",
    "Showing the steps of a movement on a worksheet.",
  ],
  faq: [
    {
      question: "How do I save one frame of a GIF?",
      answer:
        "Drop the GIF, press Choose none, click the frame and press Download. A single frame is saved as a picture, without a ZIP.",
    },
    {
      question: "Do the frames lose quality?",
      answer:
        "Not as PNG, which is chosen from the start. JPG, WebP and AVIF are saved with a small loss that is hard to see.",
    },
    {
      question: "Can I extract frames from a video or a moving WebP?",
      answer:
        "No, only from GIF files. Many moving pictures in chats are really videos, and saving them gives an MP4.",
    },
    {
      question: "Why is the time of some frames 0.1 seconds?",
      answer:
        "Some GIF files ask for no pause at all, or for less than 0.02 seconds. Browsers show such frames for a tenth of a second, and that is what you see here.",
    },
    {
      question: "Is my GIF uploaded?",
      answer: "No. It is read and taken apart on your own device.",
    },
  ],
});
