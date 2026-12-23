import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more JPG files onto the box.",
    "Leave the box for fewer colors empty to keep every pixel.",
    "Check the new size, since PNG files of photos are large.",
    "Save the PNG, or all files in a ZIP.",
  ],
  sections: [
    {
      heading: "A good reason to convert: editing",
      paragraphs: [
        "Each time a JPG is opened, changed and saved, it is compressed again and loses a bit more. After a few rounds, you see blocks and dirty edges. A PNG can be saved a hundred times without any loss. So convert first, edit the PNG as often as you like, and make a JPG from it at the very end.",
        "The other common reason is a rule: some print shops, app stores and design tools accept only PNG.",
      ],
    },
    {
      heading: "What PNG can't do for a JPG",
      paragraphs: [
        "It doesn't sharpen anything. The faults that JPG has left behind are part of the picture now, and PNG preserves them faithfully. It only stops further damage.",
        "It doesn't make the background see-through either. PNG is able to store transparency, but somebody has to cut out the subject first. A white background stays white after converting.",
      ],
    },
    {
      heading: "Why the file is so much larger",
      paragraphs: [
        "JPG describes a photo roughly and cleverly. PNG lists each pixel and packs the list tightly, which works well for flat areas and badly for the fine grain of a photo. Expect a file five to ten times as large, sometimes more.",
        "If the picture has few colors, such as a chart or a scan of a letter, tick the box for up to 256 colors. The file then shrinks a lot and usually looks the same. For photos, that option can show as fine dots in the sky.",
      ],
    },
    {
      heading: "Better ways to a clean picture",
      paragraphs: [
        "If you have the original drawing, the camera file or the design project, export the PNG from there. It will always be cleaner than a detour through JPG. The same goes for logos: ask for the SVG or PDF, and use [SVG to PNG](/tools/svg-to-png) for any size without blur.",
      ],
    },
  ],
  useCases: [
    "Preparing a photo for several rounds of editing.",
    "Meeting the rule of a store or template that takes only PNG.",
    "Keeping a scan of a document from getting worse with every save.",
    "Feeding a program that can't open JPG.",
  ],
  faq: [
    {
      question: "Will converting JPG to PNG improve the quality?",
      answer:
        "No. It keeps the quality you have. Nothing that JPG has thrown away comes back, but nothing more is lost from now on.",
    },
    {
      question: "Can I get a transparent background this way?",
      answer:
        "Not by converting alone. The background has to be removed first in an editor. PNG can then store the see-through parts, which JPG can't.",
    },
    {
      question: "Is every pixel exactly the same?",
      answer:
        "The PNG holds exactly the pixels that your browser shows for the JPG. If the JPG uses a wide color profile, its colors are translated to standard sRGB on the way.",
    },
    {
      question: "Do .jpeg and .jfif files work too?",
      answer:
        "Yes. They are ordinary JPG files with another ending. The tool looks at the content of a file, not at its name.",
    },
  ],
});
