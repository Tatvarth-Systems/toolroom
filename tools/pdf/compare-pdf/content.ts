import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the old version on the left box and the new one on the right, or both files at once.",
    "Step through the differences with Next, or click one in the list to see it on both pages.",
    "Switch to Appearance to find changed pictures, stamps and layout, or to compare scans.",
    "Save the list as a CSV file if you want to work through it or pass it on.",
  ],
  sections: [
    {
      heading: "Finding the one line that was changed",
      paragraphs: [
        "A contract comes back “with small corrections”, and nobody says which. Reading forty pages twice is slow, and eyes slide over a changed number. This page reads the words of both files in order and shows each difference in both places, with its color: red for removed, green for added, yellow for changed.",
        "New line breaks don't count, and neither do words that are split by a hyphen at the end of a line. So a document that was only set in another font shows no differences. If a page was put in, the pages after it are still compared with the right ones.",
      ],
    },
    {
      heading: "Text or appearance?",
      paragraphs: [
        "Text is the best start for letters, contracts and reports. It finds a changed comma, but it knows nothing about a new logo, a moved signature or a table line that is gone.",
        "Appearance lays pictures of the pages over each other and points out areas that look different. It also works for scans and drawings. Pages that were scanned a little lower or further left are lined up first.",
      ],
      table: {
        caption: "Which way finds what",
        head: ["Change", "Text", "Appearance"],
        rows: [
          ["Another number or word", "Yes", "Yes"],
          ["Paragraph moved to the next page", "No difference", "Yes"],
          ["Stamp, photo or signature added", "No", "Yes"],
          ["Scan against scan", "No", "Yes"],
        ],
      },
    },
    {
      heading: "Limits you should know",
      paragraphs: [
        "The text of a scan is only a picture, so a scan can't be compared word by word with a file made on a computer. The tool tells you when a file has no text. [OCR PDF](/tools/ocr-pdf) can add it, but words it misreads then show up as changes. Text that was moved shows up twice, once as removed and once as added.",
        "Very different documents have little to compare, and the result says so. For plain text, code or tables use the [Diff Checker](/tools/diff-checker). An important contract still deserves a careful look, since a comparison shows what changed, not what it means.",
      ],
    },
  ],
  useCases: [
    "Contracts and offers that come back changed.",
    "New versions of terms, policies and price lists.",
    "Proofs from a designer or a print shop.",
    "A signed copy against the draft that was agreed.",
  ],
  faq: [
    {
      question: "Are the two files uploaded to compare them?",
      answer:
        "No. Your browser reads both and compares them on your device. That is why it also works for drafts that nobody else may see.",
    },
    {
      question: "Can I compare a Word file with a PDF?",
      answer:
        "Save the Word file as a PDF first, then compare the two PDFs. Different line breaks and fonts don't matter for the text.",
    },
    {
      question: "Why is a header shown as a difference on every page?",
      answer:
        "Because its words did change, for instance a date or a version number. Page numbers alone are ignored as long as the box is ticked.",
    },
    {
      question: "Can it compare files with different numbers of pages?",
      answer:
        "Yes. Pages are matched by the words they share, so an added page doesn't upset the rest. The result says how many pages exist in only one of the files.",
    },
    {
      question: "Can I share the result?",
      answer:
        "The list of differences can be saved as a CSV file, with the page and the old and new wording. It opens in Excel and other spreadsheet programs.",
    },
  ],
});
