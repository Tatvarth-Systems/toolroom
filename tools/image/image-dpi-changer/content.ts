import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more JPG or PNG files. Each shows the DPI it has now.",
    "Type the DPI you need, or press one of the common values.",
    "Check the size at which each picture would print.",
    "Press Download. Several files come as one ZIP.",
  ],
  sections: [
    {
      heading: "What DPI really changes",
      paragraphs: [
        "DPI in a file is only a note. It tells programs how many of the pixels go onto one inch of paper. A picture of 1200 × 1800 pixels prints at about 42 × 64 cm with 72 DPI and at about 10 × 15 cm with 300 DPI. It is the same picture both times, with the same details.",
        "So changing the number can't make a blurred photo sharp. What counts for a sharp print is whether there are enough pixels for the size you want. If a photo at 300 DPI comes out smaller than you need, it doesn't have enough of them.",
      ],
      table: {
        caption: "Where the common values are used",
        head: ["DPI", "Used for"],
        rows: [
          ["72 and 96", "Screens, by old habit"],
          ["150", "Posters seen from some distance"],
          ["200", "Scans for many online forms"],
          ["300", "Photo prints, books, magazines"],
          ["600", "Line art and small print"],
        ],
      },
    },
    {
      heading: "Why not simply save it again",
      paragraphs: [
        "Most editors and converters open the picture, compress it once more and write a new file. A JPG loses a little quality each time. Here only the few bytes that hold the DPI are replaced. The picture data is copied as it is, bit for bit, so the file looks the same and has almost the same size.",
        "A JPG can hold this note in up to three places: in its header, in the camera details and in a block written by Photoshop. If they disagree, one program shows 300 and another 72. All three are updated together.",
      ],
    },
    {
      heading: "When a form or printer insists",
      paragraphs: [
        "Journals, print shops and some application forms check this number and reject files with 72 DPI, even if they have plenty of pixels. For them, writing 300 is all it takes. Many phone photos state 72 although they have more than enough detail for a page.",
        "If the form also names a size in centimeters, the pixels have to match too. Use Print size in the [Image Resizer](/tools/image-resizer), which works out the pixels and writes the DPI in one step.",
      ],
    },
  ],
  useCases: [
    "Submitting figures to a journal that asks for 300 DPI.",
    "Stopping a layout program from placing phone photos as giant pictures.",
    "Meeting the 200 DPI rule of an upload form without a new scan.",
    "Finding out which DPI a picture states.",
  ],
  faq: [
    {
      question: "Does changing the DPI reduce quality?",
      answer:
        "No. Not a single pixel changes, because the picture isn't compressed again. You can go from 72 to 300 and back as often as you like.",
    },
    {
      question: "Does 300 DPI make my picture larger?",
      answer:
        "The number of pixels stays the same. On paper it becomes smaller, because the pixels are packed more tightly.",
    },
    {
      question: "Why does it say that no DPI is stated?",
      answer:
        "Many screenshots and pictures from websites don't carry the note. Programs then assume 72 or 96. Setting a value here adds it.",
    },
    {
      question: "Does it work with WebP or HEIC?",
      answer:
        "No, only with JPG and PNG. Convert such files first, for example with the Image Converter, and then set the DPI.",
    },
    {
      question: "Are location and camera details removed?",
      answer:
        "No. Apart from the DPI the file stays as it is, including the place a photo was taken. Use the Image Metadata Remover if you want to share it publicly.",
    },
  ],
});
