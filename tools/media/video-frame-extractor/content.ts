import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "For one picture, stop at the moment and step to the best frame.",
    "Press Take this picture, as often as you like.",
    "For many, choose Every few seconds or Contact sheet.",
    "Save pictures one by one, or all as a ZIP.",
  ],
  sections: [
    {
      heading: "Better than a screenshot",
      paragraphs: [
        "A screenshot shows the video as large as it is on your screen, often with buttons on top. The pictures here come straight from the file, in the full size of the video. A 4K video gives pictures of about 8 megapixels, enough for a good print the size of a page.",
      ],
      table: {
        caption: "Size of one picture",
        head: ["Video", "Picture", "Printed at 300 dots per inch"],
        rows: [
          ["720p", "1280 × 720", "11 × 6 cm"],
          ["1080p", "1920 × 1080", "16 × 9 cm"],
          ["4K", "3840 × 2160", "33 × 18 cm"],
        ],
      },
    },
    {
      heading: "Finding the sharp one",
      paragraphs: [
        "When something moves, single frames are often blurred, because the camera collected light for a moment. Go back and on with One back and One on. A few frames later, at the turning point of a movement, the picture is often much sharper.",
        "Take several and compare them below the player. Those you don't want can be removed again before you save the rest.",
      ],
    },
    {
      heading: "A series or a contact sheet",
      paragraphs: [
        "Every few seconds gives you pictures at a steady pace, for a time lapse, a report or training data. File names contain the time, so they sort by themselves. Mark a part on the strip if you don't need the whole video.",
        "A contact sheet puts many moments side by side on one picture, with the time in the corner. It shows at a glance what is in a recording. That is handy for archives, for handing over footage, or for choosing scenes with others.",
      ],
    },
    {
      heading: "JPG or PNG?",
      paragraphs: [
        "JPG is right for photos and nearly every other purpose. PNG keeps each dot as it is in the video, which helps with text and drawings and before further editing, but the files are several times larger. Neither can make a picture better than the video. To make the result smaller or change its format, use the [Image Converter](/tools/image-converter).",
      ],
    },
  ],
  useCases: [
    "Getting a cover picture for a video.",
    "Saving the slides of a recorded talk.",
    "Printing a moment that was only filmed.",
    "Giving an overview of long recordings.",
  ],
  faq: [
    {
      question: "How do I save a picture from a video?",
      answer:
        "Drop the video, stop it where you like and press Take this picture. Then press the arrow below the picture to save it.",
    },
    {
      question: "Which resolution do the pictures have?",
      answer:
        "That of the video. A 1080p video gives pictures of 1920 × 1080 pixels.",
    },
    {
      question: "Can I get every single frame?",
      answer:
        "Of a video with up to 25 frames a second, yes. Type a pause of 0.04 seconds and mark a part of up to 20 seconds, as 500 pictures can be saved at a time. Videos with more frames, such as 30 or 60 a second, lose some of them, since 0.04 is the shortest pause.",
    },
    {
      question: "Why is my picture blurred?",
      answer:
        "The object or the camera moved during the shot. Try the frames before and after it, or look for a calmer moment.",
    },
    {
      question: "What about pictures from HDR videos?",
      answer:
        "They are saved with normal colors, so that they look right on every screen. Very bright places can lose some of their glow.",
    },
  ],
});
