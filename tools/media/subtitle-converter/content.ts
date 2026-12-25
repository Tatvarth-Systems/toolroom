import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more subtitle files, or paste their text.",
    "Choose the format you need.",
    "Look at the result below the list.",
    "Download single files, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "Which format for what",
      paragraphs: [
        "All of these hold the same thing: words with a start and an end. They differ in how the times are written and in how much formatting they know. When in doubt, take SRT.",
      ],
      table: {
        caption: "Subtitle formats and where they are used",
        head: ["Format", "Used for", "Italics and bold"],
        rows: [
          [
            "SRT",
            "Players, TVs, video sites, editing programs",
            "Usually shown",
          ],
          ["WebVTT", "Video on web pages", "Yes"],
          [
            "ASS and SSA",
            "Styled subtitles in players such as VLC",
            "Yes, also colors and positions",
          ],
          ["SBV", "Older files from YouTube", "No"],
          ["LRC", "Lyrics in music players", "No"],
        ],
      },
    },
    {
      heading: "From SRT to WebVTT",
      paragraphs: [
        "The two look almost alike, and still a browser refuses an SRT file. WebVTT needs a heading in the first line and a point instead of a comma in the times. Characters such as & and < have to be written in a special way. The converter takes care of all three, so the file works in the track element of a web page as it is.",
      ],
    },
    {
      heading: "Subtitles as text",
      paragraphs: [
        "A subtitle file is also a transcript. Choose Text, only the words, and numbers, times and formatting are gone. Lines are joined into running text, and a pause of more than two and a half seconds starts a new paragraph. That is a good beginning for a summary, a blog post or notes on a lecture.",
        "Text with times keeps the start of every entry in front of its words, which helps when you want to quote and find the place again.",
      ],
    },
    {
      heading: "When letters look like nonsense",
      paragraphs: [
        "Old subtitle files often don't say which alphabet they use, so Привет turns into Ïðèâåò. The page notices such files and offers a list. Choose Cyrillic, Greek, Arabic or whatever fits until the preview reads well. The new file is always written as UTF-8, which every current player understands.",
      ],
    },
    {
      heading: "What gets lost",
      paragraphs: [
        "Italics, bold and underlining are carried over where the new format has them. Colors, fonts, positions and moving karaoke text of an ASS file have no counterpart in simple formats, so only the words remain. Drawn shapes are left out, and the page tells you how many there were.",
      ],
    },
  ],
  useCases: [
    "Preparing captions for a video on your own website.",
    "Making subtitles from a styled ASS file work on a TV.",
    "Turning a lecture's captions into notes.",
    "Repairing an old file with broken letters.",
  ],
  faq: [
    {
      question: "How do I convert VTT to SRT?",
      answer:
        "Drop the VTT file and choose SRT, which is already selected. Notes and positions are left out, and names of speakers are written in front of their words.",
    },
    {
      question: "Can I convert many files at once?",
      answer:
        "Yes. Drop them together, choose one format for all, and save them as a ZIP.",
    },
    {
      question: "Are the times changed?",
      answer:
        "No. Only ASS and LRC round them to hundredths of a second, because those formats have no finer steps.",
    },
    {
      question: "Can I get subtitles out of a video file?",
      answer:
        "Not here. This page reads subtitle files, not the tracks inside an MKV or MP4.",
    },
    {
      question: "Are my files uploaded?",
      answer:
        "No. They are read and written in your browser and never leave your device.",
    },
  ],
});
