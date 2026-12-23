import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the scan onto the box. Pages that are wider than tall are chosen for cutting.",
    "Move the slider until the dashed line lies on the fold of the book.",
    "Say what the pages show: an open book, a book read from right to left, or a folded booklet.",
    "Click pages in the grid to cut them or leave them whole, such as the cover.",
    "Press Split in half. Each half becomes a page of its own.",
  ],
  sections: [
    {
      heading: "From double pages to a book you can read",
      paragraphs: [
        "Scanning a book is quicker with two pages at a time, but the result is awkward. On a phone you scroll left and right, page numbers don't match and printing wastes half of each sheet. Cutting every scan down the middle gives you proper single pages.",
        "The cut goes through all chosen pages at the same place. If the book lay off-center on the glass, move the line. If it wandered while you scanned, handle the parts one after the other by choosing only the pages with the same position.",
      ],
    },
    {
      heading: "Putting a booklet back in order",
      paragraphs: [
        "A stapled booklet hides a trick: the sheet with page 1 also carries the last page. If you take out the staples and scan the unfolded sheets, you get 8 and 1, then 2 and 7, then 6 and 3. Cutting them in half leaves you with a jumble.",
        "Choose Folded booklet, and the halves are put back into reading order. The scan has to start with the outer side of the outermost sheet and hold the front and back of each sheet in turn. If the backs are in a second file, join the two with [Merge Front and Back Scans](/tools/merge-front-and-back-scans) first.",
      ],
    },
    {
      heading: "Nothing is redrawn",
      paragraphs: [
        "Both new pages use the same scan and each shows one half of it. The picture isn't compressed again, text stays searchable, and the file hardly grows although it has twice as many pages.",
        "It also means that the other half is hidden and not deleted. That makes no difference for a book, but don't use this tool to remove something confidential from a page. Scans that lie on their side should be turned with [Rotate PDF](/tools/rotate-pdf) first, or you can cut them between top and bottom. To make a booklet yourself, use the [PDF Booklet Maker](/tools/pdf-booklet-maker).",
      ],
    },
  ],
  useCases: [
    "Students who photographed library books two pages at a time.",
    "Teachers who want single worksheets from an A3 scan.",
    "Readers who want a scanned book to fit a phone or an e-reader.",
    "Clubs that need the pages of an old printed booklet in order.",
  ],
  faq: [
    {
      question: "How do I split an A3 PDF into two A4 pages?",
      answer:
        "Leave the cut at 50% and press Split in half. An A3 sheet lying on its side gives two upright A4 pages of exactly the right size.",
    },
    {
      question: "Can I keep the cover as one page?",
      answer:
        "Yes. A cover that is taller than wide is left whole by itself. For any other page, click it in the grid so that the scissors disappear.",
    },
    {
      question: "Does it work for manga, Arabic or Hebrew books?",
      answer:
        "Yes. Choose the open book with the right page first, and the right half of every scan comes before the left one.",
    },
    {
      question: "Can it find the fold by itself?",
      answer:
        "No. You set the line once with the slider, and the preview shows where it runs. Click through different pages if the book moved between scans.",
    },
  ],
});
