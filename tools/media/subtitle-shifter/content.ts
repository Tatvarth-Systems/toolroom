import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the subtitle file.",
    "Say what is wrong: always off by the same, drifting apart, or made for another frame rate.",
    "Fill in the seconds or the two moments.",
    "Compare the times before and after in the table.",
    "Download the corrected file.",
  ],
  sections: [
    {
      heading: "First find out what is wrong",
      paragraphs: [
        "Play the video and check two places, one in the first minutes and one near the end. The difference between them tells you what to choose.",
      ],
      table: {
        caption: "Which correction to choose",
        head: ["What you see", "Choose"],
        rows: [
          [
            "Two seconds late at the start and at the end",
            "Always off by the same",
          ],
          [
            "Right at the start, later and later towards the end",
            "Drifts apart, or Other frame rate",
          ],
          [
            "Right until a certain scene, then off",
            "Always off by the same, from that moment on",
          ],
        ],
      },
    },
    {
      heading: "Moving everything",
      paragraphs: [
        "The simplest case. Your copy of the video has a longer opening than the one the subtitles were made for, so every line is off by the same time. Type the seconds and the direction. If words come up before anybody speaks, show them later.",
        "When the jump happens in the middle, because of an advertising break or a cut scene, tick the box below and type the moment. Everything before it stays as it is.",
      ],
    },
    {
      heading: "Matching two moments",
      paragraphs: [
        "For subtitles that drift, one number isn't enough. Choose a line near the start and note when it is really spoken, then do the same with a line near the end. All other times are worked out from these two. You don't need to know why they drift. The further apart the two lines are, the more exact the result.",
      ],
    },
    {
      heading: "Films, TV and frame rates",
      paragraphs: [
        "Cinema films run at 24 pictures a second, and TV in Europe and India at 25. For TV the film is simply played a little faster, so an hour becomes about two and a half minutes shorter. Subtitles made for one version drift on the other. If you know both rates, choose them, and no moment has to be looked up.",
      ],
    },
    {
      heading: "What stays as it is",
      paragraphs: [
        "The words are never changed. In an ASS file, only the times are rewritten when you save it as ASS again, so colors, fonts and positions stay. Entries that would end before the video begins are left out, and the page says how many.",
      ],
    },
  ],
  useCases: [
    "Subtitles that are two seconds late from start to end.",
    "A film from TV with subtitles from a disc.",
    "A lecture that lost its first minutes when it was cut.",
    "A series episode with an advertising break in the middle.",
  ],
  faq: [
    {
      question: "How do I know how many seconds to use?",
      answer:
        "Pause the video at the first spoken word and read the time. Compare it with the time of that line in the table. The difference is your number.",
    },
    {
      question: "Can I move subtitles by less than a second?",
      answer:
        "Yes. Type 0.25 for a quarter of a second. Most people notice a delay from about half a second on.",
    },
    {
      question: "Should I choose earlier or later?",
      answer:
        "If the words appear before they are spoken, choose later. If they appear after, choose earlier.",
    },
    {
      question: "Can't my player do this?",
      answer:
        "Some can move subtitles while you watch, but only until you close the file. Here you get a corrected file that fits everywhere, on a TV too.",
    },
    {
      question: "Is the subtitle file uploaded?",
      answer:
        "No. It is read, corrected and saved in your browser on your own device.",
    },
  ],
});
