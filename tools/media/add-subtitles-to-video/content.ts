import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the video.",
    "Drop the subtitle file, or paste its text.",
    "Choose font, size, color and what lies behind the letters.",
    "Go through the lines with Next subtitle and see whether they cover anything.",
    "Press Add subtitles and save the new video.",
  ],
  sections: [
    {
      heading: "Why write them into the picture",
      paragraphs: [
        "Many people watch without sound, on a train or beside a sleeping child. Subtitles in the picture show up in every app, on every phone and in every chat, without a menu. That is their strength for short clips on social media.",
        "The price is that they can't be switched off, translated or corrected later. Keep the original video and the subtitle file, so that you can make a new version.",
      ],
      table: {
        caption: "In the picture or as a separate file",
        head: ["", "In the picture", "Separate file"],
        rows: [
          ["Seen in every app", "Yes", "Only where the player supports it"],
          ["Can be switched off", "No", "Yes"],
          ["Several languages", "One video for each", "One file for each"],
          ["Found by search on video sites", "No", "Yes"],
        ],
      },
    },
    {
      heading: "Easy to read on a small screen",
      paragraphs: [
        "White letters with a black outline work on nearly any picture, which is why they are set at first. Over snow, slides or a busy street a box is safer. The size is measured against the shorter side of the video. Six percent suits a film; for upright clips on a phone, try seven to nine.",
        "Long lines are broken by themselves, so nothing runs off the edge. Lines that you broke in the file stay broken there.",
      ],
    },
    {
      heading: "Upright videos",
      paragraphs: [
        "Apps for short videos put names, buttons and descriptions over the lower part of the picture. Subtitles at the bottom disappear behind them. Raise the distance to the edge to about 25 percent, and look at the [Safe Zone Checker](/tools/safe-zone-checker) to see what each app covers.",
      ],
    },
    {
      heading: "Fonts and languages",
      paragraphs: [
        "The fonts here hold Latin, Greek and Cyrillic letters, apart from the headline font, which has only Latin ones. For Hindi, Arabic, Chinese and other scripts, a font of your own device steps in, so the look may differ between two computers. The preview shows what you will get. Italics and bold from the file are kept, but colors and positions of an ASS file are not.",
      ],
    },
    {
      heading: "What happens to the video",
      paragraphs: [
        "Every picture is written anew, which takes time on long videos and costs a trace of sharpness. Sound is copied unchanged where possible. MP4, MOV and MKV files become MP4, and WebM stays WebM.",
      ],
    },
  ],
  useCases: [
    "Clips for social media that are watched without sound.",
    "A greeting or speech with a translation.",
    "Lessons for students who are hard of hearing.",
    "A product video for a screen in a noisy shop.",
  ],
  faq: [
    {
      question: "What if the subtitles are a little late?",
      answer:
        "Type the seconds in Show later by; below zero shows them earlier. If they drift more and more, correct the file in the Subtitle Shifter first.",
    },
    {
      question: "Can I add subtitles without a file?",
      answer:
        "Write them in the Subtitle Editor while the video plays, save them as SRT, and open that file here.",
    },
    {
      question: "Can the subtitles be removed later?",
      answer:
        "No. They become part of the picture, so keep your original video. If viewers should be able to switch them off, use a separate file instead.",
    },
    {
      question: "Is there a watermark?",
      answer: "No. The new video shows your subtitles and nothing else.",
    },
    {
      question: "Is my video uploaded?",
      answer:
        "No. Your browser reads the video and writes the new one on your own device.",
    },
  ],
});
