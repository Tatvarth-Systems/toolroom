import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Choose a shape, or stay with Free.",
    "Drag the frame and its corners over the part that should stay.",
    "Play the video to see whether the action stays inside.",
    "Press Crop video and save the result.",
  ],
  sections: [
    {
      heading: "Crop while it plays",
      paragraphs: [
        "A frame that fits the first second can miss the action ten seconds later. That is why the video keeps playing under the frame. Watch it once from start to end, and make the area wider where somebody walks out of it.",
        "For exact work, click the frame and use the arrow keys. Each press moves it by one pixel, together with Shift by ten. The corners and sides react to the keys as well.",
      ],
    },
    {
      heading: "Getting rid of black bars",
      paragraphs: [
        "Old films, screen recordings and videos that went through several apps often carry black bars. Find black bars looks at twelve moments of the video and marks the area that is never black. Several moments are needed, because a night scene looks like a bar at first sight.",
        "It works on bars that are really black. Gray, colored or blurred borders have to be cut off by hand.",
        "A logo or subtitles inside a bar count as picture, so the bar stays in that case.",
      ],
    },
    {
      heading: "Cropping or resizing",
      paragraphs: [
        "Cropping throws pixels away and keeps the rest at its size. A quarter of a Full HD picture has only 960 × 540 pixels, and it looks soft when it is stretched to a whole screen. The number of pixels that stay is shown below the video.",
      ],
      table: {
        caption: "Which tool does what",
        head: ["You want to", "Use"],
        rows: [
          ["Remove a border or a taskbar", "This page"],
          ["Show only one person of a group", "This page"],
          ["Keep everything, but in another shape", "Video Resizer"],
          ["Remove the start or the end", "Video Trimmer"],
        ],
      },
    },
    {
      heading: "What cropping hides, and what not",
      paragraphs: [
        "The part you cut off isn't in the new file and can't be brought back from it. That makes cropping safe for hiding a chat window or a name at the edge of a screen recording. Check the whole video, though, since names may turn up in the middle at another moment. The sound stays complete.",
      ],
    },
  ],
  useCases: [
    "Cutting the taskbar out of a screen recording.",
    "Making an upright clip from a wide video.",
    "Removing black bars from an old recording.",
    "Showing a detail that is lost in the whole picture.",
  ],
  faq: [
    {
      question: "How do I crop a video to 9:16?",
      answer:
        "Choose 9:16 as the shape, press As large as possible, and move the frame over the part that matters.",
    },
    {
      question: "Can the frame follow a person?",
      answer:
        "No. It stays at one place for the whole video. Cut the video into parts first and crop each of them.",
    },
    {
      question: "Can I remove a watermark this way?",
      answer:
        "If your own old logo sits at the edge, yes. Don't do it with videos that belong to someone else.",
    },
    {
      question: "Does cropping reduce the quality?",
      answer:
        "The picture is written anew, which costs a trace of sharpness. At High you will hardly see it.",
    },
    {
      question: "Is the video uploaded?",
      answer: "No. It is read and written on your own device.",
    },
  ],
});
