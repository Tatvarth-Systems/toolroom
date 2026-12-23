import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a picture onto the box, choose one, or paste a screenshot.",
    "Drag the corners and sides. Drag inside the area to move it.",
    "For a fixed shape such as a square, pick it from the Shape list.",
    "For exact numbers, type width, height and position below the picture.",
    "Choose a file format and press Download.",
  ],
  sections: [
    {
      heading: "Three ways to crop",
      paragraphs: [
        "By eye: drag the handles until the picture looks right. The faint lines divide the area into thirds. Placing a face or the horizon on one of them often looks livelier than the exact middle.",
        "By shape: pick 1:1, 4:5, 16:9 or another one, and the area keeps its proportions however you drag it. Swap sides turns a wide shape into a tall one. By number: type the pixels. That is the way to go when a form or a template tells you exactly what it wants, or when several screenshots need the same cut.",
      ],
      table: {
        caption: "Shapes and where they are used",
        head: ["Shape", "Used for"],
        rows: [
          ["1:1", "Profile pictures, product photos, square posts"],
          ["4:5", "Portrait posts"],
          ["16:9", "Slides, video thumbnails, website banners"],
          ["9:16", "Stories, reels and phone wallpapers"],
          ["3:2", "Prints of 6 × 4 inches"],
          ["35:45", "ID photos of 35 × 45 mm"],
        ],
      },
    },
    {
      heading: "Working precisely",
      paragraphs: [
        "On a keyboard, press Tab to reach the area or a handle. The arrow keys then move it by one pixel, and by ten with Shift. This is easier than a mouse when you trim the last thin line of a window border from a screenshot.",
        "The numbers always refer to the real picture, not to the size at which it appears on your screen.",
      ],
    },
    {
      heading: "What cropping does to the file",
      paragraphs: [
        "Everything outside of the area is gone from the new file. That matters for screenshots: some editors only hide the rest, and it can be brought back. Here the new file is written from the remaining pixels alone. To cover something inside of the picture, use [Blur Image](/tools/blur-image).",
        "Cropping doesn't scale anything, so the part you keep is as sharp as before. PNG files stay exact to the pixel. A JPG has to be compressed once more, which happens at high quality. Your original file isn't touched.",
        "A tight crop of a small photo leaves few pixels. Check width and height before you print it: at 300 dots per inch, 10 cm need about 1180 pixels.",
      ],
    },
  ],
  useCases: [
    "Cutting a square profile picture out of a group photo.",
    "Trimming a screenshot to the window that matters.",
    "Bringing banner photos to 16:9 before they go on a website.",
    "Preparing a photo with the shape 35 × 45 mm for a form.",
  ],
  faq: [
    {
      question: "How do I crop a picture to a square?",
      answer:
        "Choose 1:1 from the Shape list. Then drag the square over the part you want, or press As large as possible to use the full height or width.",
    },
    {
      question: "Can I crop many pictures to the same shape?",
      answer:
        "Use the Image Resizer for that. Type width and height and choose Fill. Every picture is then cut around its middle to exactly that size.",
    },
    {
      question: "Does cropping reduce the quality?",
      answer:
        "The part that stays keeps its pixels. As PNG nothing changes at all. As JPG or WebP the file is compressed once more at high quality, which you will hardly see.",
    },
    {
      question: "Can the cut-off part be recovered from the new file?",
      answer:
        "No. The new file contains only the area you kept, without a hidden copy or a small preview of the original.",
    },
    {
      question: "Can I crop a picture into a circle?",
      answer:
        "Yes, with [Circle Crop](/tools/circle-crop). It saves a PNG that is see-through around the circle. Most profile pictures only need a square from this page, because the sites round it off by themselves.",
    },
  ],
});
