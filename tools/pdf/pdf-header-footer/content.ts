import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box.",
    "Type into any of the six boxes, three for the top and three for the bottom.",
    "Use the buttons to insert the page number, the date or the file name.",
    "Choose the pages, the font and the distance from the edge.",
    "Press Add header and footer to save the file.",
  ],
  sections: [
    {
      heading: "Six places, four things that fill themselves in",
      paragraphs: [
        "The six boxes match the page: left, center and right, at the top and at the bottom. Write a title on the left, the date on the right and Page 3 of 12 in the middle below, or fill just one of them.",
        "Whatever stands in braces is replaced when the file is made. {page} becomes the number of the page, {pages} the last number, {date} the day you choose and {file} the name of the PDF. The date doesn't have to be today. Pick the day of the meeting or of the contract, and one of four ways to write it, so nobody mixes up day and month.",
      ],
    },
    {
      heading: "Room at the edge",
      paragraphs: [
        "Most documents have 20 to 25 mm of white space at the top and bottom, and a line of small text fits in there. The tool checks every page for print in that place and tells you which pages are tight. Smaller letters or a shorter distance from the edge usually solve it.",
        "Home printers can't print the outermost millimeters, so keep at least 5 mm. If a page has no margin at all, put it on a larger sheet or shrink it with [Resize PDF Pages](/tools/resize-pdf-pages) before you add the header.",
      ],
    },
    {
      heading: "For print and for screen",
      paragraphs: [
        "A thin line between header and text gives reports a finished look. For paper printed on both sides, let left and right change places on every second page, so that the page number always sits on the outside.",
        "The cover usually stays clean. Enter 2- as the pages, and the header starts on the second one. In the saved file, headers and footers are labelled as such. Programs that read a document aloud can use this to skip them instead of repeating the title on each page. If you only need numbers, [Add Page Numbers to PDF](/tools/add-page-numbers-to-pdf) has more styles.",
      ],
    },
  ],
  useCases: [
    "Offices that put the company name and date on reports.",
    "Teachers who add the class and the subject to worksheets.",
    "Writers who need their name and title on every manuscript page.",
    "Teams that print a file name on each sheet, so paper can be traced back.",
  ],
  faq: [
    {
      question: "How do I add the date to every page?",
      answer:
        "Click a box and press the button for the date. Below the boxes you choose the day and how it is written.",
    },
    {
      question: "Can the first page be different?",
      answer:
        "Yes. Leave it out by entering 2- as the pages. To give it a header of its own, save the file and add that in a second round for page 1.",
    },
    {
      question: "Can I put a logo into the header?",
      answer:
        "Not here. Use the PDF Editor: place the picture on one page and press On all pages.",
    },
    {
      question: "Can I change a header that is already there?",
      answer:
        "No. An old header is part of the page. This tool adds a new one and leaves the rest alone.",
    },
    {
      question: "Is the file sent to a server?",
      answer:
        "No. Your browser adds the text, and the document stays on your device.",
    },
  ],
});
