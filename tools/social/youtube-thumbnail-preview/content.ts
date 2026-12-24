import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your thumbnail, or two or three versions of it.",
    "Type the title of the video, the name of your channel and the length.",
    "Look at the designs side by side, from the large picture on a phone down to the small one in a playlist.",
    "Switch between light and dark, and read the notes on size, shape and format.",
  ],
  sections: [
    {
      heading: "A thumbnail is judged small",
      paragraphs: [
        "Thumbnails are designed on a large screen and seen on a small one. Beside another video, yours is about as wide as two fingers. Text with six words turns into noise there, and a face in a crowd becomes a dot. The smallest preview on this page is the honest one: if you can't say what the video is about from it, make the main thing larger.",
        "Compare your versions in the same row and look away for a moment. The one that you recognise first when you look back is usually the clearer one.",
      ],
    },
    {
      heading: "Things that cover or cut your work",
      paragraphs: [
        "The length of the video stands in the lower right corner, on top of the picture. Never put a word or a logo there. Titles are cut after about two lines, and how many letters fit depends on the screen, so the words that matter belong at the start.",
        "Colors change their effect too. A thumbnail with a white background melts into the light page, and a very dark one gets lost in dark mode. Switch the page here to see both.",
        "Title and picture are read together, so they shouldn't say the same thing twice. Let the picture show the moment and the title explain it, and the few words on the thumbnail can go.",
      ],
    },
    {
      heading: "What YouTube asks for",
      paragraphs: [
        "YouTube recommends 3840 × 2160 pixels for thumbnails, with a width of at least 640 pixels and the shape 16:9. It names JPG and PNG as formats and allows up to 50 MB for videos. Smaller files with 1280 × 720 pixels still work, but look softer on a television.",
      ],
      table: {
        caption: "Sizes in the preview",
        head: ["Place", "Width on the screen"],
        rows: [
          ["Home on a phone", "About 390 pixels"],
          ["Home on a computer", "About 340 pixels"],
          ["Beside another video", "About 168 pixels"],
          ["In a playlist", "About 100 pixels"],
        ],
      },
    },
  ],
  useCases: [
    "Choosing between two designs before a video goes online.",
    "Finding out whether the text on a thumbnail can be read on a phone.",
    "Showing a client how a title and picture work together.",
    "Checking that the length doesn't cover the logo in the corner.",
  ],
  faq: [
    {
      question: "Does this tell me which thumbnail gets more clicks?",
      answer:
        "No. Only real viewers can. YouTube Studio has its own test for thumbnails, which shows versions to viewers and compares the results. This page helps you to leave out the weak ones first.",
    },
    {
      question: "What size should a YouTube thumbnail have?",
      answer:
        "3840 × 2160 pixels is what YouTube recommends now. The shape is 16:9, and 640 pixels is the smallest width.",
    },
    {
      question: "Why does my title end with dots?",
      answer:
        "It is longer than the two lines that fit there. Viewers see the whole title only when they open the video, so put the important words first.",
    },
    {
      question: "Are these the exact sizes?",
      answer:
        "They are typical ones. The real width depends on the window, the phone and the version of the app.",
    },
    {
      question: "Can other people see my thumbnail?",
      answer:
        "No. The pictures stay in your browser, which matters when a video isn't public yet. This page isn't connected to YouTube.",
    },
  ],
});
