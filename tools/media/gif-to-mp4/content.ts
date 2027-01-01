import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a GIF onto the box.",
    "Choose MP4, unless you know that you need WebM.",
    "Set how long the video should be. Short GIFs are repeated.",
    "Enlarge it if the app asks for a larger picture.",
    "Press Make video and save it.",
  ],
  sections: [
    {
      heading: "Why turn a GIF into a video?",
      paragraphs: [
        "Some apps show only the first picture of a GIF, or refuse the file. The same movement as an MP4 is accepted nearly everywhere. It is often much smaller too, because video formats are far better at packing movement.",
        "On a website the gain is largest. A GIF of several megabytes slows the page down, while a video with the same content loads quickly. Set it to play muted and in a loop, and visitors see no difference.",
      ],
      table: {
        caption: "GIF and video compared",
        head: ["", "GIF", "MP4"],
        rows: [
          ["Colors in each picture", "At most 256", "Millions"],
          ["Repeats by itself", "Yes", "If the app or page does it"],
          ["See-through parts", "Yes", "No"],
          ["Works in most emails", "Yes", "Rarely"],
        ],
      },
    },
    {
      heading: "A video needs a length",
      paragraphs: [
        "A GIF starts over by itself, but a video ends. Many GIFs last only a second or two, and some apps refuse videos that short. That is why the page repeats a short GIF until it lasts at least three seconds. You can ask for more, up to a minute.",
        "It always plays whole rounds, so the end meets the beginning. If the app loops the video, it runs on without a jump, just like the GIF did.",
      ],
    },
    {
      heading: "Small and see-through GIFs",
      paragraphs: [
        "Old GIFs are often only 200 or 300 pixels wide. Enlarging makes such a file fit for apps with a minimum size, but it can't add detail. The picture gets softer, not sharper.",
        "An ordinary video has no see-through parts. Stickers and logos get the color you choose behind them. Take the color of the page on which the video will stand.",
      ],
    },
    {
      heading: "Is it really a GIF?",
      paragraphs: [
        "Moving pictures saved from chats and search pages are often WebP or MP4 files, even if everybody calls them GIFs. The page looks into the file and tells you. An MP4 needs no converting at all. To get the single pictures of a real GIF, use the [GIF Frame Extractor](/tools/gif-frame-extractor).",
      ],
    },
  ],
  useCases: [
    "Posting an animation in an app that takes only videos.",
    "Making a website with large GIFs load faster.",
    "Adding a GIF to a video program.",
    "Playing an animated logo in a presentation.",
  ],
  faq: [
    {
      question: "How do I convert a GIF to MP4?",
      answer:
        "Drop the GIF and press Make video. The settings are right for most apps as they are.",
    },
    {
      question: "Will the video loop?",
      answer:
        "That is up to the app or page that plays it. The file itself can only contain the GIF several times in a row, which you set under Length.",
    },
    {
      question: "Does the video have sound?",
      answer:
        "No, because a GIF has none. You can add a song afterwards with Add Audio to Video.",
    },
    {
      question: "MP4 or WebM?",
      answer:
        "MP4 for apps, phones and presentations. WebM only for a website of your own where every kilobyte counts.",
    },
    {
      question: "Does the quality get worse?",
      answer:
        "Hardly. Single dots may look a little softer. Choose Very high if the GIF has fine lines or small text.",
    },
  ],
});
