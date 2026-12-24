import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a look and replace the words with two to four of your own.",
    "Choose a color, a gradient or a photo, such as a frame from the video, as background.",
    "Add a cut-out of yourself or of the thing the video is about, and choose its place and size.",
    "Keep the lower right corner free, where YouTube shows the length.",
    "Check the small previews, then download the picture.",
  ],
  sections: [
    {
      heading: "Made for the size of a stamp",
      paragraphs: [
        "You design a thumbnail on a large screen, but nobody sees it that way. Beside another video it is about as wide as two fingers, and in a playlist it is smaller still. That is why the page shows your picture at those widths while you work. If the words can't be read there, use fewer of them. Two to four are plenty, because the title stands right next to the picture anyway.",
        "Let the picture and the title share the work. A title that says how to repair a tap doesn't need the same sentence in the thumbnail. A single word like Dripping, next to a wet sink, adds something new.",
      ],
    },
    {
      heading: "A person in front of the words",
      paragraphs: [
        "Many thumbnails show a person cut out of their surroundings. Take a photo with your phone, remove what is behind you with [Remove Background](/tools/remove-background), save it as PNG and add it here. The cut-out stands on the lower edge and lies over the words, which gives the picture some depth. Leave the important letters uncovered.",
      ],
      table: {
        caption: "What YouTube asks for",
        head: ["", "Videos", "Shorts"],
        rows: [
          ["Recommended size", "3840 × 2160 pixels", "2160 × 3840 pixels"],
          ["Smallest size", "640 pixels wide", "640 pixels high"],
          ["Largest file", "50 MB", "50 MB, on a computer"],
          ["Formats", "JPG or PNG", "JPG or PNG"],
        ],
      },
    },
    {
      heading: "Honest pictures last longer",
      paragraphs: [
        "A thumbnail makes a promise. When the video doesn't keep it, people leave after a few seconds, and YouTube has rules against misleading thumbnails. Show something that really happens in the video.",
        "The figures in the table come from [YouTube's help page](https://support.google.com/youtube/answer/72431), which now recommends 4K pictures instead of the older 1280 × 720. This page isn't connected to YouTube. You download a file and add it to your video yourself. To compare two finished thumbnails with their titles, use the [YouTube Thumbnail Preview](/tools/youtube-thumbnail-preview).",
      ],
    },
  ],
  useCases: [
    "Giving a new video a thumbnail without a design program.",
    "Making a whole series look alike with the same colors and font.",
    "Turning a frame of the video into a clear picture with a few words.",
    "Making upright thumbnails for Shorts.",
  ],
  faq: [
    {
      question: "What size should a YouTube thumbnail be?",
      answer:
        "YouTube recommends 3840 × 2160 pixels, which this tool saves. The older 1280 × 720 still works, as long as the picture is at least 640 pixels wide.",
    },
    {
      question: "Is there a watermark?",
      answer: "No. Nothing is added to your picture, and no account is needed.",
    },
    {
      question: "Which font do thumbnails use?",
      answer:
        "Mostly heavy, narrow letters, because they stay readable when they are small. The font named Headline here is of that kind.",
    },
    {
      question: "Can I take a frame from my video?",
      answer:
        "Pause the video and take a screenshot, then use it as a photo in the background. The original recording gives a sharper picture than a preview.",
    },
    {
      question: "Are my photos uploaded?",
      answer: "No. Your browser puts the thumbnail together on your device.",
    },
  ],
});
