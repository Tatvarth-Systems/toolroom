import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box. Its pages should be in normal reading order.",
    "Say how you print: two-sided, or one side at a time.",
    "Pick the paper. It gets folded in half, so A4 makes an A5 booklet.",
    "Check the sides in the preview. The dashed line shows the fold.",
    "Press Save booklet, print at 100%, fold the stack and staple it on the fold.",
  ],
  sections: [
    {
      heading: "Why booklet pages look jumbled",
      paragraphs: [
        "Take a sheet of paper, fold it and number the four pages. Unfold it, and page 4 is next to page 1. With more sheets the pattern goes on: in an eight-page booklet, the first side holds pages 8 and 1, its back 2 and 7, the next sheet 6 and 3, and so on.",
        "This tool works that out for you. Every folded sheet carries four pages, so a document with 10 pages needs 12. The missing ones are added as empty pages, and if you like, your last page stays on the outside as the back cover.",
      ],
    },
    {
      heading: "Getting the back the right way up",
      paragraphs: [
        "Booklet sheets lie on their side, so the paper has to be flipped on its short edge. If every second page is upside down, that is the setting to change in the print window. Some printers only offer the long edge. Choose that here, and the backs are turned to match.",
        "No two-sided printing? You get two files. Print the fronts, put the stack back into the tray and print the backs. Which way to put it back differs between printers, so try it with the first sheet before you print all of them.",
      ],
    },
    {
      heading: "Thick booklets and room at the fold",
      paragraphs: [
        "Up to about 15 sheets, or 60 pages, can be folded and stapled in one go. Beyond that the stack gets bulky and the inner pages stick out. Under Fold together you can make sections of 4, 5 or 8 sheets. Fold each by itself, lay them on top of each other and sew or glue the spine, just as real books are made.",
        "Room at the fold moves pages away from the middle, so that no words disappear there. Pages keep their proportions, and text stays sharp because nothing is turned into a picture. If the content comes out small because of wide edges, remove them with [Crop PDF](/tools/crop-pdf) first. And if you have a scanned booklet that you want to read on screen, [Split PDF Pages in Half](/tools/split-pdf-pages-in-half) goes the other way.",
      ],
    },
  ],
  useCases: [
    "Programs for weddings, school plays and concerts.",
    "Zines, poem collections and short stories to hand out.",
    "Manuals and training material in a handy size.",
    "Prayer books, song sheets and recipe collections for a club.",
  ],
  faq: [
    {
      question: "How do I print an A5 booklet on A4 paper?",
      answer:
        "Choose A4, folds to A5. Print the file two-sided at 100%, flipped on the short edge, then fold the stack in the middle.",
    },
    {
      question: "Do I need booklet mode in my printer as well?",
      answer:
        "No, turn it off. The pages are already in booklet order, and doing it twice would jumble them again. Set one page per sheet and Actual size.",
    },
    {
      question: "Does my page count have to be a multiple of four?",
      answer:
        "No. Empty pages are added where needed, and the tool tells you how many.",
    },
    {
      question: "Can I make a booklet in Arabic, Hebrew or Urdu?",
      answer:
        "Yes. Turn on Read from right to left, and the booklet opens from the other side.",
    },
    {
      question: "Where do I staple without a long stapler?",
      answer:
        "Open a normal stapler, lay the booklet on cardboard with the cover up, press the staples through the fold and bend the ends over by hand. A copy shop can do it as well.",
    },
  ],
});
