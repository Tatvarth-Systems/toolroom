import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Mark the part you want with the two handles.",
    "Choose width and pictures a second.",
    "Press Make GIF and look at the size of the file.",
    "Change a setting if it is too large, then save it.",
  ],
  sections: [
    {
      heading: "Getting the file small enough",
      paragraphs: [
        "GIF is an old format and packs moving pictures badly. A few seconds can be larger than the whole video they came from. Four things decide about the size, and they are listed here by how much they help.",
      ],
      table: {
        caption: "What makes a GIF smaller",
        head: ["Change", "Effect"],
        rows: [
          ["Mark a shorter part", "Half the time, about half the size"],
          ["Smaller width", "Half the width, about a quarter"],
          ["Fewer pictures a second", "10 instead of 20, about half"],
          ["Fewer colors", "A little, at the cost of soft shades"],
        ],
      },
    },
    {
      heading: "A still camera helps",
      paragraphs: [
        "This page writes only the parts of a picture that changed since the last one. A screen recording, or a clip from a tripod, therefore gives a much smaller file than one filmed by hand, where everything moves a little all the time.",
        "So choose a calm scene if you can. When you record a screen, leave the mouse alone while nothing happens. Pauses then cost next to nothing.",
      ],
    },
    {
      heading: "How many pictures a second?",
      paragraphs: [
        "Ten are enough for most purposes and give the look people know from GIFs. For sport or dance, take 20. Five are fine for a screen on which only a few things happen. More than the video itself has brings nothing but size.",
        "With Double speed you fit twice as much into the same file. For steps in a program that often reads better than the original pace.",
        "People rarely watch a GIF from its beginning. They notice it somewhere in the middle, so choose a part that makes sense from any point and whose end resembles its start.",
      ],
    },
    {
      heading: "When a video is the better choice",
      paragraphs: [
        "A GIF has no sound and at most 256 colors in each picture. Where a page or an app takes MP4, a short muted video looks better and is far smaller. The [Video Trimmer](/tools/video-trimmer) and [Mute Video](/tools/mute-video) make one. Use a GIF where only pictures are allowed, such as in many emails, documents and forums.",
      ],
    },
  ],
  useCases: [
    "Showing one step of a program in a help page.",
    "Making a reaction from your own video.",
    "Putting a short product move into a newsletter.",
    "Adding a moving picture to a bug report.",
  ],
  faq: [
    {
      question: "How do I turn an MP4 into a GIF?",
      answer:
        "Drop the MP4, mark the seconds you want and press Make GIF. MOV, WebM and MKV files work the same way.",
    },
    {
      question: "How long can the GIF be?",
      answer:
        "Up to 60 seconds of video. Two to six seconds work best, since longer ones get very large.",
    },
    {
      question: "Why does it look grainy?",
      answer:
        "A picture in a GIF has at most 256 colors. Missing shades are mixed from dots. Scenes with few colors look better than sunsets.",
    },
    {
      question: "Does a GIF have sound?",
      answer:
        "No, the format can't store any. If you need sound, share the clip as a video.",
    },
    {
      question: "Is there a watermark?",
      answer: "No. The GIF shows only your video.",
    },
  ],
});
