import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box.",
    "Pick one of six places at the top or bottom of the page.",
    "Choose what to write, such as 1, Page 1 or 1 / 10, and the kind of numbers.",
    "Say which pages get a number and with which number to start.",
    "Check the preview and press Add page numbers.",
  ],
  sections: [
    {
      heading: "Skip the cover, start where you want",
      paragraphs: [
        "A title page rarely carries a number. Write 2- in the field for pages, and numbering begins on the second page. The first page you number gets the number in Start with, so you decide whether that page says 1 or 2.",
        "Theses and reports often count the front matter in Roman numerals and the main part from 1. Do it in two rounds: first number pages 1 to 6 with i, ii, iii, save, then open that file and number the rest starting at 1. For a chapter that continues another file, start with the number that comes next.",
      ],
    },
    {
      heading: "Numbers that don't cover your text",
      paragraphs: [
        "The tool looks at every page to see whether something is printed where the number will go. If so, it names those pages before you save. Move the number to another place, or change its distance from the edge, until the note is gone.",
        "For paper printed on both sides, turn on the swap of left and right. Numbers then sit on the outer edge of every sheet, as in a book. Pages that are turned or have different sizes are handled one by one, so the number is always upright and at the same distance from the edge.",
      ],
    },
    {
      heading: "Two kinds of page numbers",
      paragraphs: [
        "A PDF has printed numbers on the page and a second set in the page box of the reader. When they differ, page 5 on paper is page 7 on screen, which is confusing when people look something up. Leave the last option on, and both show the same number.",
        "Put files together before you number them, with [Merge PDF](/tools/merge-pdf), or each part will start again at 1. For legal papers that need a prefix and a fixed number of digits, use [Bates Numbering](/tools/bates-numbering).",
      ],
    },
  ],
  useCases: [
    "Students who hand in a thesis or an essay that needs numbered pages.",
    "Writers who send a manuscript to an editor.",
    "Teachers who number a pack of worksheets put together from several files.",
    "Offices that prepare a report or an annex for a meeting.",
  ],
  faq: [
    {
      question: "How do I start numbering on page 2?",
      answer:
        "Write 2- in the field for pages. Then set Start with to 1 or 2, depending on whether the cover should count.",
    },
    {
      question: "Can I write Page 1 of 10?",
      answer:
        "Yes. Choose that format, or write your own text with {n} for the page number and {total} for the last one.",
    },
    {
      question: "Can I remove the numbers again?",
      answer:
        "No, they become part of the page. Your original file isn't changed, so keep it.",
    },
    {
      question: "The PDF already has page numbers. What happens?",
      answer:
        "They stay, and the new ones are added. Choose another place, so that the two don't overlap.",
    },
    {
      question: "Will links and bookmarks still work?",
      answer:
        "Yes. Only the numbers are added. Links, bookmarks and form fields stay as they are.",
    },
  ],
});
