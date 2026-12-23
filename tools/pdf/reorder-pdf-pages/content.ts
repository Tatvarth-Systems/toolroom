import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box to lay out its pages.",
    "Drag a page to its new place. The orange line shows where it will land.",
    "Click pages to choose several, then drag them together or use Earlier and Later.",
    "Rotate, duplicate or delete the chosen pages, or add an empty page behind them.",
    "Press Save new order. Undo takes back one step at a time until then.",
  ],
  sections: [
    {
      heading: "A light table for your document",
      paragraphs: [
        "Laying the sheets out on a table is still the best way to sort a pile of paper. This is the same for a PDF: every page is a small picture with its original number under it, and you push them around until the order is right.",
        "The number under a page never changes while you move it, so you can always tell where a page came from. The place in the grid, from left to right and top to bottom, is its place in the new file.",
      ],
    },
    {
      heading: "Common jobs and the quick way to do them",
      paragraphs: [
        "Some orders come up again and again, and dragging fifty pages isn't the way to reach them.",
      ],
      table: {
        caption: "Quick ways to a new order",
        head: ["Problem", "What to do"],
        rows: [
          ["The scanner delivered the last page first", "Press Reverse all"],
          [
            "A chapter belongs somewhere else",
            "Click its first page, Shift-click its last, then drag",
          ],
          [
            "Two copies of a form on one print run",
            "Choose the form and press Duplicate",
          ],
          [
            "A chapter should start on a right-hand page",
            "Choose the page before it and press Empty page",
          ],
          ["One sheet was scanned on its side", "Choose it and press Rotate"],
        ],
      },
    },
    {
      heading: "What moving pages does to the rest",
      paragraphs: [
        "When you only change the order or turn pages, your file is edited in place. Links, bookmarks, form fields, attached files and the tags used by screen readers all stay, and bookmarks lead to the page they always did. Printed page numbers are part of the page and don't change with it.",
        "When pages are deleted or duplicated, or empty ones are added, a new file is built from the pages. Links, bookmarks and fields still come along, but tags and attached files don't. The copy of a page with a form shows what was filled in, and only the first one can be edited.",
      ],
    },
    {
      heading: "Without a mouse",
      paragraphs: [
        "On a phone, hold a page for a moment and then drag it, or tap pages and use Earlier and Later. On a keyboard, the arrow keys walk through the pages, Space chooses one, and Alt with an arrow key moves it.",
        "Pages from different files can be brought together with [Merge PDF](/tools/merge-pdf) first and put in order here afterwards. If one file has all the fronts and another all the backs, [Merge Front and Back Scans](/tools/merge-front-and-back-scans) pairs them for you.",
      ],
    },
  ],
  useCases: [
    "Putting a scan right that came out back to front.",
    "Building a handout from the slides you need, in the order you teach.",
    "Moving the summary of a report to the front.",
    "Adding empty pages so chapters start on the right side when printed.",
  ],
  faq: [
    {
      question: "How do I reverse the order of a PDF?",
      answer:
        "Open the file and press Reverse all, then Save new order. The last page comes first and the first page last.",
    },
    {
      question: "How do I move several pages at once?",
      answer:
        "Click each page, or click the first and Shift-click the last of a run. Then drag any of them, and all chosen pages move together in their order.",
    },
    {
      question: "How large is the empty page?",
      answer:
        "It takes the size and direction of the page in front of it, so it fits in when printed.",
    },
    {
      question: "Does reordering change the quality?",
      answer:
        "No. The pages themselves aren't touched, only their order. Text stays text and pictures aren't compressed again.",
    },
  ],
});
