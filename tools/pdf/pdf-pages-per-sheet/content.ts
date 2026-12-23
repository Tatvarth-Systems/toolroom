import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your PDF onto the box.",
    "Choose how many pages go on each sheet, or type your own columns and rows.",
    "Pick the paper. Best fit turns it so that your pages come out as large as possible.",
    "Set the order, the empty edge and the space between pages.",
    "Look through the sheets in the preview, then press Save sheets.",
  ],
  sections: [
    {
      heading: "When fewer sheets make sense",
      paragraphs: [
        "Lecture slides, drafts and reports for a quick read don't need a sheet of paper each. Two pages on one A4 sheet are still comfortable to read, because each comes out at about 70% of its size. Four on a sheet halve the size, which is fine for slides and hard work for a contract in small print.",
        "Printing two-sided on top of that saves even more: a 40-page script fits on 10 sheets of paper with two pages per side, or on 5 with four.",
      ],
      table: {
        caption: "How large A4 pages come out on an A4 sheet",
        head: ["Pages per sheet", "Size of an A4 page on A4", "Good for"],
        rows: [
          ["2", "About 70%", "Reports, scripts, articles"],
          ["4", "About 50%", "Slides, drafts with normal text"],
          ["6 or 8", "About 35 to 45%", "Slides with large type"],
          ["9 or 16", "About 25 to 33%", "Overviews and picture sheets"],
        ],
      },
    },
    {
      heading: "Why not just use the print window?",
      paragraphs: [
        "Most print windows offer several pages per sheet too, but the setting differs between programs and printers, and it is gone the next time. Here you get a file. It looks the same at home, at the office and in a copy shop, and you can send it to somebody else to print.",
        "You also decide on things that print windows rarely offer: the space between pages, an order that runs down the columns or starts from the right, and a grid of your own such as 3 by 5.",
      ],
    },
    {
      heading: "Labels, cards and flash cards",
      paragraphs: [
        "Turn on copies of one page to fill a sheet with the same thing. A one-page PDF with a coupon, name tag or small notice becomes a sheet that you can cut up. If your page has wide empty edges, cut them off with [Crop PDF](/tools/crop-pdf) first, so that the content gets larger.",
        "Pages are placed as they are, not turned into pictures, so letters stay sharp at any size and text can still be searched. Links and bookmarks are left out, since they make no sense on paper. To fold the sheets into a small book, use the [PDF Booklet Maker](/tools/pdf-booklet-maker), which puts pages in a different order.",
      ],
    },
  ],
  useCases: [
    "Students who print lecture slides four to a sheet.",
    "Teachers who need handouts without using up the paper budget.",
    "Shops that print a sheet of the same coupon or price tag.",
    "Anyone who wants to read a long draft on paper but not carry 80 sheets.",
  ],
  faq: [
    {
      question: "How do I put two PDF pages on one page?",
      answer:
        "Choose 2, keep Best fit and press Save sheets. Two upright pages are put side by side on a sheet that lies on its side.",
    },
    {
      question: "Does the text get blurry?",
      answer:
        "No. Pages are made smaller but not turned into pictures, so the text prints as sharp as your printer allows. It is only smaller.",
    },
    {
      question: "What if my pages have different sizes?",
      answer:
        "Each page is fitted into its own place and centered. Turn pages sideways if they get larger helps when upright and lying pages are mixed.",
    },
    {
      question: "Which print settings should I use for the new file?",
      answer:
        "Print at 100% or Actual size. The empty edge you set here is already part of the sheet, and most home printers need about 5 mm.",
    },
  ],
});
