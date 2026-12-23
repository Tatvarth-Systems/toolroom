import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more .pptx files on the page.",
    "Choose how sharp the pictures should stay.",
    "Decide whether hidden parts of cropped pictures may go.",
    "Press Make smaller and look through the copy.",
  ],
  sections: [
    {
      heading: "Why presentations get so large",
      paragraphs: [
        "A photo from a phone has 12 million pixels or more. On a slide it may fill a quarter of the screen, and a projector shows two million pixels in total. PowerPoint still carries the whole photo, and does so for every picture you drop in. Twenty slides later, the file has 80 MB and the mail comes back.",
        "This tool measures how large each picture is on its slide and keeps the pixels that this size needs. A picture that you use on several slides is fitted to the largest one.",
      ],
    },
    {
      heading: "Which setting to take",
      paragraphs: [
        "Start with For screens. If the file is still too large, try Smallest and look at slides with small print in pictures.",
        "You can run the original again with another setting as often as you like. Always start from the original and not from the smaller copy, because pixels that are gone can't come back.",
      ],
      table: {
        caption: "Settings for the pictures",
        head: ["Setting", "Pixels per inch", "Good for"],
        rows: [
          ["For printing", "220", "Handouts and posters"],
          ["For screens", "150", "Projectors, meetings, video calls"],
          ["Smallest", "96", "Email and upload forms with a tight limit"],
        ],
      },
    },
    {
      heading: "What stays as it is",
      paragraphs: [
        "Text, tables, charts, animations, transitions, notes and links are copied bit for bit. So are videos and sounds. The result lists what still takes up space, so you can see whether a video is the real reason. PowerPoint for Windows can shrink those with Compress Media, under File and Info.",
        "Pictures with see-through areas remain PNG files, and moving GIFs aren't touched. A picture that wouldn't get clearly smaller is left alone too, so a second run doesn't make things worse.",
      ],
    },
    {
      heading: "Other ways to send it",
      paragraphs: [
        "If nobody has to edit the slides, export them as a PDF and use [Compress PDF](/tools/compress-pdf). If the file has to arrive exactly as it is, cut it up with the [File Splitter](/tools/file-splitter).",
      ],
    },
  ],
  useCases: [
    "Sending slides that the mail server refuses.",
    "Uploading a presentation to a course page with a size limit.",
    "Making a photo-heavy deck open and save faster.",
    "Keeping an archive of old presentations small.",
  ],
  faq: [
    {
      question: "How much smaller will my presentation be?",
      answer:
        "With large photos, often by more than half. Slides with text and charts only are small already, and there is little to gain.",
    },
    {
      question: "Will I see a difference?",
      answer:
        "Hardly, at normal size. If you enlarge a picture a lot later, it looks softer than the original would. That is why your original isn't changed.",
    },
    {
      question: "Can I compress an old .ppt file?",
      answer:
        "Not directly. Open it in PowerPoint, LibreOffice or Google Slides and save it as .pptx. That alone often makes it smaller.",
    },
    {
      question: "Is my presentation uploaded?",
      answer:
        "No. Your browser does the work on your device, so confidential slides stay with you.",
    },
  ],
});
