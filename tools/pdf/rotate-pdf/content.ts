import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box to see how each page lies.",
    "Press Left, Right or Upside down to turn all pages at once.",
    "To turn only some, click them first, or use the round arrow under a single page.",
    "Press Save rotated PDF.",
  ],
  sections: [
    {
      heading: "Why the turn in your reader doesn't last",
      paragraphs: [
        "Most PDF readers have a rotate button, but it only turns the view. Close the file and it is sideways again, and whoever receives it sees it sideways too. This tool writes the turn into the file, so it opens the right way up in every program and prints that way as well.",
        "Each page of a PDF carries a small note that says how far to turn it. That note is all that changes. The page isn't redrawn or compressed, so there is no loss of quality however often you do it, and you can turn it back at any time.",
      ],
    },
    {
      heading: "Finding the odd ones out",
      paragraphs: [
        "In a long scan, a few sheets often went through the feeder the wrong way. If most pages are upright and some lie on their side, or the other way round, a button appears that chooses those pages for you. Check them in the grid, then turn them together.",
        "The button goes by the shape of the page. It can't read, so it doesn't notice a page that is upside down, and it also picks tables that are meant to be wide. Look before you turn.",
      ],
    },
    {
      heading: "Turning a page is not changing its shape",
      paragraphs: [
        "A quarter turn makes an upright page wide, together with everything on it. If a page reads correctly but you would like it on wide paper, turning won't do that. The text would simply lie on its side.",
        "Do you want to move, copy or remove pages as well? [Reorder PDF Pages](/tools/reorder-pdf-pages) has a Rotate button too, so you can do it all in one go. Scans that show two book pages side by side can be cut with [Split PDF Pages in Half](/tools/split-pdf-pages-in-half) once they are upright.",
      ],
    },
  ],
  useCases: [
    "Fixing scans and phone photos that were saved sideways.",
    "Turning wide tables in a report so they can be read on screen.",
    "Putting pages the right way up before sending them to an office or a printer.",
  ],
  faq: [
    {
      question: "Can I rotate just one page?",
      answer:
        "Yes. Press the arrow under that page, or click it and use the buttons at the top. The other pages stay as they are.",
    },
    {
      question: "How do I save a PDF after rotating it?",
      answer:
        "Press Save rotated PDF. The turn becomes part of the new file, so it opens the same way in every reader.",
    },
    {
      question: "Does rotating reduce quality or change the size?",
      answer:
        "The pages aren't redrawn, so the quality is the same. The file size can shift a little because the file is written anew.",
    },
    {
      question: "Can I straighten a slightly crooked scan?",
      answer:
        "Not with this tool. PDF pages can be turned in steps of 90 degrees. A scan that is off by a few degrees has to be redrawn, which this tool doesn't do.",
    },
    {
      question: "Do links and form fields still work?",
      answer:
        "Yes. Nothing is taken out of the file. Only a digital signature ends, because it vouches for the file exactly as it was signed.",
    },
  ],
});
