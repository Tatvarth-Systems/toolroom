import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a Word, PowerPoint or Excel file, or several.",
    "Look through the pictures. Each has the name of its slide, sheet or part.",
    "Take the tick off those you don't want.",
    "Save the rest as a ZIP or a folder, or download single ones.",
  ],
  sections: [
    {
      heading: "The original, not a screenshot",
      paragraphs: [
        "Somebody sends the photos for the website in a Word document. You could take screenshots, or save picture after picture with a right click, which sometimes gives you a smaller version. But the file usually still holds each photo as it was put in, with all its pixels. This tool takes those out.",
        "Cropped pictures come out whole, with the parts that aren't visible on the slide. Good if you need them, and worth knowing before you pass a file on.",
      ],
    },
    {
      heading: "What you can get out",
      paragraphs: [
        "Nothing is converted. A JPG in the document is a JPG on your disk, and its quality doesn't change.",
      ],
      table: {
        caption: "What Office files hold",
        head: ["Kind", "Endings", "Note"],
        rows: [
          ["Photos and graphics", "JPG, PNG, GIF, TIFF", "Shown on the page"],
          ["Icons and logos", "SVG", "Sharp at any size"],
          ["Windows drawings", "EMF, WMF, WDP", "Saved, but not shown"],
          ["Videos and sounds", "MP4, WAV and others", "Saved as they are"],
        ],
      },
    },
    {
      heading: "Names that tell where a picture was",
      paragraphs: [
        "Inside the file, pictures are called image1 or image27, in no useful order. Here they are named after the place where they are shown: `Slide 4 - 02.png` is the second one on slide 4. In Excel it is the name of the sheet. If a logo is used on many slides, you get it only once, together with a list of all the places.",
        "With several files, each gets a folder of its own, so that pictures from two presentations don't end up in one heap. Give them better names afterwards with [Batch Rename Files](/tools/batch-rename-files).",
      ],
    },
    {
      heading: "Why a picture can be small",
      paragraphs: [
        "Word and PowerPoint shrink pictures when a file is saved, unless that is turned off. Then the full size is gone, and no tool can bring it back. Ask for the photos themselves in that case.",
        "For PDFs, use [Extract Images from PDF](/tools/extract-images-from-pdf). To change the format of what you saved, take the [Image Converter](/tools/image-converter).",
      ],
    },
  ],
  useCases: [
    "Getting photos for a website out of a client's Word document.",
    "Reusing graphics from an old presentation.",
    "Saving product pictures from an Excel price list.",
    "Checking what is hidden behind cropped pictures.",
  ],
  faq: [
    {
      question: "Which files work?",
      answer:
        "Word, PowerPoint and Excel files from 2007 on, such as .docx, .pptx and .xlsx, and the LibreOffice formats .odt, .odp and .ods. Save older files in a new format first.",
    },
    {
      question: "Why don't I see charts and shapes?",
      answer:
        "They aren't pictures but instructions for drawing, which Office follows when it shows them. In Office, right-click one and choose Save as Picture.",
    },
    {
      question: "Are pictures from the background and the design included?",
      answer:
        "Yes. Those that belong to the design of the slides are named Slide design.",
    },
    {
      question: "May I use the pictures?",
      answer:
        "Being able to save a picture gives you no rights to it. Ask whoever made it, unless it is yours.",
    },
  ],
});
