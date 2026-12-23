import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box.",
    "Choose whether all pages get the same crop, odd and even pages differ, or each page is set by itself.",
    "Drag over the part you want to keep, or press Trim white edges.",
    "Fine-tune the four edges in millimeters, or with the arrow keys.",
    "Press Crop PDF to save the new file.",
  ],
  sections: [
    {
      heading: "Three ways to set the crop",
      paragraphs: [
        "Dragging is quickest when you want a certain part of a page, such as a chart or a table. Typing works best when you know the numbers, for example 15 mm off the bottom to lose a footer. Trim white edges looks at every page and finds where the print begins.",
        "When all pages share one crop, trimming keeps enough room for the page that needs the most. Nothing gets cut off, and the text doesn't jump from page to page. For scanned books and other two-sided layouts, use Odd and even, because their wide edge changes sides.",
      ],
    },
    {
      heading: "Easier reading on small screens",
      paragraphs: [
        "Journal articles and textbooks often waste a quarter of the page on white space. On a phone or an e-reader, that white space decides how small the letters get. Trim it and leave about 5 mm, and the same page becomes clearly easier to read without zooming.",
        "For paper it is the other way around: printers can't reach the very edge. If you crop tightly and want to print, put the pages on a normal sheet with [Resize PDF Pages](/tools/resize-pdf-pages) afterwards.",
      ],
    },
    {
      heading: "What cropping doesn't do",
      paragraphs: [
        "A crop changes which part of the page is shown. The rest is hidden, but it stays in the file, and someone with the right program can bring it back. That is how PDF cropping works nearly everywhere, and it keeps text, links and pictures exactly as they were.",
        "So never use it to hide an account number or a name before you share a document. It is also the reason why the file doesn't get smaller. If size is what you are after, [Compress PDF](/tools/compress-pdf) is the better choice.",
      ],
    },
  ],
  useCases: [
    "Students who read papers on a phone or an e-reader.",
    "Writers who need a chart or table from a report as a page of its own.",
    "Offices that remove black edges and punch holes from scans.",
    "Designers who cut print marks and bleed off a proof.",
  ],
  faq: [
    {
      question: "How do I crop all pages of a PDF at once?",
      answer:
        "Leave All pages turned on. The area you mark, or the margins you type, are used for every page.",
    },
    {
      question: "Can someone see the part I cropped off?",
      answer:
        "They can with a PDF editor, because it is hidden and not deleted. Don't rely on cropping for confidential content. [Redact PDF](/tools/redact-pdf) removes it.",
    },
    {
      question: "Does the page size change?",
      answer:
        "Yes. The page becomes as large as the part you keep, shown at its old scale. To put it back on A4 or Letter, resize the pages afterwards.",
    },
    {
      question: "Trim white edges leaves too much space. Why?",
      answer:
        "Something is printed there on at least one page, such as a page number or a scan shadow. Try Each page, or move the edge by hand.",
    },
    {
      question: "Can I undo a crop later?",
      answer:
        "Keep your original, which never changes here. A cropped file still holds the full pages, but you need a PDF editor to show them again.",
    },
  ],
});
