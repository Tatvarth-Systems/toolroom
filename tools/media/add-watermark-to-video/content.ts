import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the video.",
    "Type your text, or choose a logo.",
    "Pick a place, then set size and strength.",
    "Play the video to see whether the mark hides anything.",
    "Press Add watermark and save the result.",
  ],
  sections: [
    {
      heading: "A mark that does its job",
      paragraphs: [
        "A watermark tells people where a video comes from after it was shared, saved and shared again. For that it has to be readable, not large. A name in the corner at a third of the width and 80 percent strength is a good start. On a phone the video is only as wide as a thumb is long, so look at it from a distance before you save.",
        "Letters get a thin outline, which keeps white text readable over a bright sky. For a logo, take a PNG with a see-through background. A logo with a white box around it looks like a mistake.",
      ],
    },
    {
      heading: "Harder to cut off",
      paragraphs: [
        "A mark in the corner can be cropped away. There are two remedies. All over repeats it across the whole picture, faint and at an angle, which suits previews for clients. Or let a single mark go to a new corner every few seconds. That disturbs less, and nobody can crop it without losing most of the picture.",
        "No watermark stops a determined person. It shows whose work it is and makes copying unattractive, but it isn't a lock.",
      ],
      table: {
        caption: "Which mark for which purpose",
        head: ["Purpose", "Setting"],
        rows: [
          ["Your own clips for social media", "Logo in a corner, 70 to 90%"],
          ["Preview for a client", "Text all over, 20 to 30%"],
          [
            "Course video that must not travel",
            "Name or email in changing corners",
          ],
          ["Title or note for one scene", "Text, only for a part of the video"],
        ],
      },
    },
    {
      heading: "Only for some seconds",
      paragraphs: [
        "Tick the box for a part of the video and type two times. This way you can show a website at the end, a name while somebody speaks or a note such as Sample in the first seconds. For more than one text at different moments, write them as subtitles and use [Add Subtitles to Video](/tools/add-subtitles-to-video).",
      ],
    },
    {
      heading: "Apps cover the edges",
      paragraphs: [
        "Video apps place their own buttons on the right and at the bottom. In upright videos the upper left corner is usually the safest place for a mark. Raise the distance to the edge if it sits too close.",
      ],
    },
    {
      heading: "Quality and time",
      paragraphs: [
        "A watermark changes every picture, so the video has to be written anew. A minute of Full HD takes a while on an older laptop. If the video also has to become smaller or shorter, trim it before and compress it last.",
      ],
    },
  ],
  useCases: [
    "Putting a logo on clips before they are posted.",
    "Sending a client a preview before the invoice is paid.",
    "Showing a web address in the last seconds.",
    "Marking course videos with the name of the buyer.",
  ],
  faq: [
    {
      question: "Does this page add its own watermark?",
      answer:
        "No. The video shows only the text or logo that you choose, and there is no paid version.",
    },
    {
      question: "Can I use text and a logo together?",
      answer:
        "Not in one step. Put both into one picture and use it as the logo, or run the finished video through the page again, which costs a little quality.",
    },
    {
      question: "Can I remove a watermark here?",
      answer:
        "No. It becomes part of the picture, so keep your original. Removing marks from other people's videos isn't something this page helps with.",
    },
    {
      question: "Which logo files work?",
      answer:
        "PNG, WebP, JPG and other pictures that your browser can open. A PNG with a see-through background looks best.",
    },
    {
      question: "Is my video uploaded?",
      answer: "No. Video and logo stay in your browser on your own device.",
    },
  ],
});
