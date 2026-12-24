import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Drag the two handles, or play it and press Start here and End here.",
    "Choose Fast, or Exact if every frame counts.",
    "Press Play result to check the part.",
    "Press Cut video and save the new file.",
  ],
  sections: [
    {
      heading: "Why a fast cut can't start anywhere",
      paragraphs: [
        "A video doesn't store every picture completely. It holds a full picture every few seconds and in between only what has changed. A cut without loss therefore has to begin at one of the full pictures, which are called key frames.",
        "The tool finds the last key frame before your mark and tells you where the video will really start. Phones set one about every second, screen recorders sometimes only every ten. If a second more at the start doesn't matter, stay with Fast.",
      ],
    },
    {
      heading: "Fast or exact",
      paragraphs: [
        "Exact unpacks the video and writes the part anew, so it starts at the very picture you chose. This takes longer, and the picture loses a trace of sharpness. The sound is copied where possible.",
      ],
      table: {
        caption: "The two ways compared",
        head: ["", "Fast", "Exact"],
        rows: [
          ["Quality", "Identical to the original", "Nearly the same at High"],
          ["Time", "Seconds", "Up to the length of the part, or more"],
          ["Start", "At the key frame before your mark", "At your mark"],
          ["Format", "As before", "MP4, or WebM for WebM files"],
        ],
      },
    },
    {
      heading: "Finding the right moment",
      paragraphs: [
        "The strip shows pictures from the whole video. Click on it to jump, and use the handles for the rough cut. For the fine work, click a handle and press the arrow keys. Each press moves it by a tenth of a second, or by a whole second together with Shift. You can also type a time such as `1:23.5`.",
        "What you cut away isn't in the new file, so nobody can bring it back. The place and the date that a phone stores in its videos are left out as well.",
      ],
    },
    {
      heading: "Long videos",
      paragraphs: [
        "A fast cut hardly cares how long the video is, since only the needed part is read. In Chrome and Edge on a computer, large results are written straight to the disk, and you are asked for the place before the work begins. If only the sound matters, [Video to MP3](/tools/video-to-mp3) saves even more room.",
      ],
    },
  ],
  useCases: [
    "Cutting the start and the end off a screen recording.",
    "Taking the goal out of a recorded match.",
    "Sharing one minute of a long talk.",
    "Shortening a clip before it goes into a post.",
  ],
  faq: [
    {
      question: "Does cutting reduce the quality?",
      answer:
        "Not with Fast. Picture and sound are copied as they are. With Exact the picture is written anew, and at High the difference is hard to see.",
    },
    {
      question: "Why does my video start earlier than I marked?",
      answer:
        "A cut without loss is possible only at key frames. The page shows the real start before you cut. Choose Exact to begin at your mark.",
    },
    {
      question: "Is there a watermark or a time limit?",
      answer:
        "Neither. The result shows only your video, and its length isn't limited.",
    },
    {
      question: "Can I take a part out of the middle?",
      answer:
        "Not in one step. Cut the part before and the part after it as two files. For audio, the Audio Trimmer can take out a middle part directly.",
    },
    {
      question: "The video doesn't play here. Can I still cut it?",
      answer:
        "Often yes. The browser's player knows fewer formats than the tool. Use the pictures in the strip and the time fields, and choose Fast.",
    },
  ],
});
