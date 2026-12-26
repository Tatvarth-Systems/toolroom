import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open a subtitle file, paste text, or start with an empty list.",
    "Add the video or recording, so that you can hear what is said.",
    "Choose a subtitle and change its text. The two buttons below the times take over the moment of the player.",
    "Look through the entries with a warning sign.",
    "Choose a format and press Download.",
  ],
  sections: [
    {
      heading: "Three ways to begin",
      paragraphs: [
        "Most people arrive with a file that is almost right: names spelled wrong by a speech program, or a line that comes too late. Open it, and every entry can be changed. Times, order and the other entries stay as they were.",
        "With a finished script, paste it instead. Each line becomes one subtitle with a time that suits its length. Then play the video and correct the times one after another. That is much quicker than typing and timing at once.",
        "From nothing, play the video to the first words and press Add. Type, play on, and add the next one. For speech in English, Spanish, Portuguese or German, the [Auto Subtitle Generator](/tools/auto-subtitle-generator) can write a first version for you.",
      ],
    },
    {
      heading: "Setting times by ear",
      paragraphs: [
        "Let the video play, pause it where the words begin, and press the button that takes over this moment as the start. Do the same for the end. Play it repeats only this subtitle, which shows at once whether it is cut short.",
        "Times can also be typed, such as 1:23.45. Undo takes back every step, and a whole stretch of typing counts as one.",
      ],
    },
    {
      heading: "What the warnings mean",
      paragraphs: [
        "A subtitle can be correct and still too fast. The editor checks each entry against common reading limits. They are hints, not rules, and nothing is changed without you.",
      ],
      table: {
        caption: "What is checked",
        head: ["Hint", "Usual remedy"],
        rows: [
          [
            "More than 20 characters a second",
            "Let it stay longer, or shorten the words",
          ],
          [
            "A line longer than 42 characters",
            "Break the line where you would pause while speaking",
          ],
          ["More than two lines", "Split the entry"],
          ["Overlaps the next one", "Set the end earlier"],
        ],
      },
    },
    {
      heading: "Italics, bold and other marks",
      paragraphs: [
        "Put <i> and </i> around words for italics, and <b> and </b> for bold. Use italics for voices from a phone or a narrator, as films do. Colors and positions of an ASS file are not kept here. If only the times of such a file are wrong, use the [Subtitle Shifter](/tools/subtitle-shifter), which leaves them alone.",
      ],
    },
    {
      heading: "Save often",
      paragraphs: [
        "Your work lives only in the open page. The browser asks before you close it with unsaved changes, but a crash asks nobody. Download the file now and then; you can open it again and go on.",
      ],
    },
  ],
  useCases: [
    "Correcting names and terms in automatic captions.",
    "Writing subtitles for a lesson or a course video.",
    "Turning a script into timed subtitles.",
    "Translating subtitles entry by entry with the times in place.",
  ],
  faq: [
    {
      question: "Which subtitle files can I edit?",
      answer:
        "SRT, WebVTT, SBV, ASS, SSA and LRC files. You can save in another format than the one you opened.",
    },
    {
      question: "Do I need the video?",
      answer:
        "No. Text and times can be changed without it. With the video or its sound beside the list, though, you hear whether the times fit.",
    },
    {
      question: "Can this page write the subtitles for me?",
      answer:
        "No, but the Auto Subtitle Generator can. It listens to the video, writes a first version with times and opens it in this same editor.",
    },
    {
      question: "How do I put the subtitles into the video?",
      answer:
        "Save the file, then open it together with the video in Add Subtitles to Video. YouTube and most players also take the file beside the video.",
    },
    {
      question: "Is my video uploaded?",
      answer:
        "No. Video and subtitles are opened by your browser on your own device.",
    },
  ],
});
