import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box.",
    "Type the text or choose a logo.",
    "Show it once or all over the page, and set its size, angle and strength.",
    "Choose the pages that get it.",
    "Check the preview and press Add watermark.",
  ],
  sections: [
    {
      heading: "Once or all over the page",
      paragraphs: [
        "One large word across the middle says what a document is: a draft, a copy, a sample. At a strength of around 20% it is easy to see and the text below stays easy to read. Raise it for light colors, and lower it for pages with a lot of small print.",
        "A pattern that covers the whole page says whom a document belongs to. It can't be cropped away without losing content, so it suits proofs, price lists and previews that you send before payment. Write the name of the person who receives the file, and each copy shows where it came from.",
      ],
    },
    {
      heading: "In front of the text or behind it",
      paragraphs: [
        "Normally the watermark lies on top of everything, so it is seen on every page, photos and scans included. Behind the text looks more elegant on plain documents, because the letters stay solid black.",
        "Behind has a catch: a scan is one big picture, and some programs paint a white background on each page. Both hide what is below. If the watermark is missing in the saved file, turn the option off again.",
      ],
    },
    {
      heading: "What a watermark can and can't do",
      paragraphs: [
        "It makes people think twice, and it shows the status of a document at a glance. It is no lock. The watermark is stored as part of the page, but someone with a PDF editor and some patience can take it out again, whichever tool added it.",
        "For a copy of an identity card, write on it what the copy is for and the date. [ID Card Watermark](/tools/id-card-watermark) is made for photos of cards. A text at the top or bottom of each page, such as a file name or a date, fits better in [PDF Header and Footer](/tools/pdf-header-footer).",
      ],
    },
  ],
  useCases: [
    "Agencies that send a proof before the invoice is paid.",
    "Teachers who mark sample solutions with their name.",
    "Companies that label internal papers as confidential.",
    "Photographers and designers who put a logo on a portfolio.",
  ],
  faq: [
    {
      question: "How do I add a DRAFT watermark?",
      answer:
        "Press the DRAFT button, or type any other word. The preview shows at once how it looks on your pages.",
    },
    {
      question: "Which pictures can I use as a logo?",
      answer:
        "PNG, SVG, JPG and WebP. A PNG or SVG with a clear background looks best, because a JPG brings its white box along.",
    },
    {
      question: "Can I put it only on some pages?",
      answer:
        "Yes. Type the pages, for example 1-3, 7. Everything else stays without a watermark.",
    },
    {
      question: "Can the watermark be removed?",
      answer:
        "Not with a click, but someone with PDF software can do it. It informs and discourages, and it doesn't protect like a password.",
    },
    {
      question: "Does the text of the PDF stay searchable?",
      answer:
        "Yes. The pages aren't turned into pictures. The watermark is only added to them.",
    },
  ],
});
