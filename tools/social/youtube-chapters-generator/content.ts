import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your times and titles, one per line, in any order and form.",
    "Leave Sort by time and Add a start at 00:00 ticked, unless you have a reason not to.",
    "Added an intro after you wrote the list? Enter its length under Shift by seconds.",
    "Enter the length of the video to have the last chapter checked as well.",
    "When the check is green, copy the list into your video description.",
  ],
  sections: [
    {
      heading: "Why chapters don't show up",
      paragraphs: [
        "You add timestamps to the description, the times turn blue, and the bar under the video still has no chapters. YouTube is strict here. Its help page asks for a first timestamp at 00:00, at least three timestamps in ascending order, and chapters that last ten seconds or more. Break one of these rules and you may get plain links instead of chapters.",
        "This tool checks each rule and names the line that breaks it, such as a chapter of nine seconds or a time that jumps back. Two of the most common faults, a wrong order and a missing start, are corrected for you.",
      ],
      table: {
        caption: "YouTube's rules for chapters in the description",
        head: ["Rule", "What the tool does"],
        rows: [
          ["The first time is 00:00", "Adds an Intro if it is missing"],
          ["At least three chapters", "Tells you how many there are"],
          ["Times go up", "Sorts the list"],
          ["Ten seconds or longer", "Names the chapters that are too short"],
        ],
      },
    },
    {
      heading: "Paste notes, not perfect lists",
      paragraphs: [
        "The list doesn't have to be tidy. The time can come first or last, in brackets, or after a dash. The tool finds it, takes the rest of the line as the title and writes every line the same way. Lines without a time are left out, and you see which ones they were.",
        "Markers from video editors work too. Programs such as DaVinci Resolve and Premiere Pro often write times with a fourth number, as in `00:09:15:12`. That number is the frame, which YouTube doesn't understand, so it is dropped. If your timeline starts at one hour, as is common in editing, enter `-3600` under Shift by seconds.",
      ],
    },
    {
      heading: "Titles that help viewers",
      paragraphs: [
        "Chapter titles appear when someone moves along the bar, and there is little room for them. Two to five words are enough. Say what happens in the part, such as Shaping the dough, rather than Step 3. People also search for these words, so use the ones they would use.",
        "If the cut changes later, you don't need to start over. Paste the old list, enter by how many seconds everything moved, and copy the new one. To check the title and description against YouTube's limits, open the [Social Post Character Counter](/tools/social-post-character-counter). This page isn't connected to YouTube, whose name belongs to its owner.",
      ],
    },
  ],
  useCases: [
    "Teachers dividing a recorded lesson into topics.",
    "Podcasters listing the questions of an interview.",
    "Editors turning timeline markers into a description.",
    "Channels fixing old videos whose chapters never appeared.",
  ],
  faq: [
    {
      question: "How long does a YouTube chapter have to be?",
      answer:
        "At least 10 seconds, according to YouTube's help page. If a part is shorter, join it with the one before or after it.",
    },
    {
      question: "Do I have to start at 00:00?",
      answer:
        "Yes. The first timestamp in the list has to be 00:00. If yours starts later, this tool adds a chapter called Intro, which you can rename after copying.",
    },
    {
      question: "My list is correct, but there are still no chapters. Why?",
      answer:
        "Give YouTube some time after saving. YouTube also says that chapters may not be available on some channels and videos, for example after strikes or when the content may be inappropriate for some viewers.",
    },
    {
      question: "Can this tool read my video and find the chapters?",
      answer:
        "No. It works with the times you enter and never opens the video. YouTube can add automatic chapters by itself, and a list in your description replaces them.",
    },
  ],
});
