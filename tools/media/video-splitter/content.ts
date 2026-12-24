import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Choose By length, Equal parts or At my marks.",
    "Look at the strip. Each line is a cut.",
    "Choose Fast for no quality loss, or Exact for precise cuts.",
    "Press Split video, then save the parts one by one or as a ZIP.",
  ],
  sections: [
    {
      heading: "Three ways to divide",
      paragraphs: [
        "By length suits apps that only take short clips. You name the longest part, and the last one is whatever remains. Equal parts gives you a fixed number of files. At my marks is for chapters, questions or scenes: play the video and press Cut here each time something new begins.",
      ],
      table: {
        caption: "What to choose",
        head: ["You want to", "Choose"],
        rows: [
          ["Post a long clip in short pieces", "By length"],
          ["Share a file in three equal parts", "Equal parts"],
          ["Separate songs or speakers", "At my marks"],
          ["Take out just one scene", "Video Trimmer"],
        ],
      },
    },
    {
      heading: "Fast or exact?",
      paragraphs: [
        "A video stores a full picture only now and then. The frames in between note just what changed. Fast cuts at those full pictures, so everything is copied as it is and the work is done in seconds. The cuts can lie a little beside the moment you asked for.",
        "With By length, Fast always cuts earlier rather than later, so that no part gets longer than you said. If a video has too few full pictures for that, the page tells you. Exact then helps: it cuts at the very frame, but has to write the picture anew.",
      ],
    },
    {
      heading: "Parts that follow each other",
      paragraphs: [
        "Nothing is left out or shown twice between two parts. Put together again with [Merge Videos](/tools/merge-videos), they give the whole video. File names are numbered, so they sort in the right order on every device.",
        "When you post parts one after another, upload them in this order and wait for each to finish. Some apps line up posts by the time they arrive.",
      ],
    },
    {
      heading: "The limit of your app",
      paragraphs: [
        "Apps change how long a clip may be, and the limit can differ between accounts. Look it up in the app and type it under My own length. Stay a second below it, because some apps measure a little differently. If the size in megabytes is the problem rather than the length, the [Video Compressor](/tools/video-compressor) is the better tool.",
      ],
    },
  ],
  useCases: [
    "Posting a long clip as several status updates.",
    "Cutting a recorded lesson into chapters.",
    "Separating the songs of a concert.",
    "Sending a large recording in pieces.",
  ],
  faq: [
    {
      question: "How do I split a video into 30-second clips?",
      answer:
        "Drop it, leave By length selected, choose 30 seconds and press Split video. The last clip holds the rest.",
    },
    {
      question: "Does splitting lower the quality?",
      answer:
        "Not with Fast. Picture and sound are copied exactly. Exact writes the picture anew and costs a little sharpness.",
    },
    {
      question: "Why aren't my parts equally long?",
      answer:
        "Fast can only cut at full pictures, which come every few seconds. Choose Exact if the lengths have to match.",
    },
    {
      question: "Can I save all parts at once?",
      answer:
        "Yes, as a ZIP, or into a new folder in Chrome and Edge on a computer. You can also download each part on its own.",
    },
    {
      question: "Is there a limit?",
      answer:
        "Up to 200 parts at a time. All of them are kept in memory until you save them, so very large videos need a computer with room to spare.",
    },
  ],
});
