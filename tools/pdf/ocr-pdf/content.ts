import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the scanned PDF onto the box. The tool says which pages have no text yet.",
    "Choose the language of the pages: English, Hindi or both.",
    "Leave Pages without text on, or choose to read pictures on every page or to replace text that is broken.",
    "Press Recognize text and wait. Each page takes a moment, and you can cancel at any time.",
    "Check the words that were hard to read, then download the searchable PDF or copy the text.",
  ],
  sections: [
    {
      heading: "Why you can't search a scan",
      paragraphs: [
        "A scanner or a phone takes a photo of each page. You see words, but the file only holds dots, so searching finds nothing and dragging the mouse selects nothing. OCR, short for optical character recognition, looks at the shapes and works out which letters they are.",
        "This tool then puts those letters behind the picture, invisible and in the right place. The page looks exactly as before, but you can search it, select a line and copy it into an email. It opens like that in any PDF program.",
      ],
    },
    {
      heading: "Three ways to use it",
      paragraphs: [
        "The tool first checks which pages have text of their own, so that a mixed file isn't read twice.",
      ],
      table: {
        caption: "What to read",
        head: ["Choice", "Good for", "What changes"],
        rows: [
          [
            "Pages without text",
            "Scans, and files with a few scanned pages in between",
            "Scanned pages get text. All others stay untouched",
          ],
          [
            "Pictures on all pages",
            "Reports with screenshots, slides, photos of notices",
            "Words inside pictures get text. Existing text stays",
          ],
          [
            "Replace the text",
            "Files that copy as nonsense, such as old Hindi fonts or a poor earlier OCR",
            "Pages become pictures at 200 dots per inch, with new text behind them",
          ],
        ],
      },
    },
    {
      heading: "How to get fewer mistakes",
      paragraphs: [
        "The scan matters most. At 300 dots per inch, straight and with dark letters on light paper, printed text comes out nearly right. A blurred phone photo, a shadow across the page or tiny print costs many words. Lines of tables are taken out before reading, and pages that lie on their side are turned.",
        "Choose the language that is really on the page. English alone is a little more careful with numbers than both languages together, and Hindi can't be read with English chosen.",
        "Handwriting doesn't work, and neither do stamps across text or very ornate letters. No OCR is free of mistakes, so compare names, dates and amounts with the page before you rely on them.",
      ],
    },
    {
      heading: "What to do with the new file",
      paragraphs: [
        "Once a scan has text, the other tools here can work with it. [PDF to Excel](/tools/pdf-to-excel) finds tables in it, [PDF to Text](/tools/pdf-to-text) writes it as paragraphs, [Split PDF by Text](/tools/split-pdf-by-text) names files after what stands on them, and [Compare PDF](/tools/compare-pdf) can check it against another version.",
        "Large scans stay large, since the pictures aren't touched. [Compress PDF](/tools/compress-pdf) makes them smaller and keeps the new text.",
      ],
    },
  ],
  useCases: [
    "Students who want to search a scanned textbook chapter and quote from it.",
    "Offices that keep scanned contracts and letters and need to find a name in them.",
    "Accountants who have paper bills and want to copy numbers instead of typing them.",
    "Anyone with a form or notice in Hindi that has to be quoted in a message.",
  ],
  faq: [
    {
      question: "Is my scan uploaded for OCR?",
      answer:
        "No. The text recognition itself is loaded into your browser, about 5 to 10 MB the first time, and reads the pages on your device. The scan doesn't leave it.",
    },
    {
      question: "Which languages can it read?",
      answer:
        "English and Hindi, alone or mixed on one page. Marathi and Nepali use the same script as Hindi, so many words come out right, but the tool isn't made for them.",
    },
    {
      question: "How long does it take?",
      answer:
        "Usually a second or a few for each page, depending on your device and on how much is on the page. Several pages are read at once on fast computers. Keep the tab open and in front until it is done.",
    },
    {
      question: "Can I edit the words of the scan afterwards?",
      answer:
        "Not in the page itself, because it is still a picture. To rewrite a text, copy it from the box, or turn the searchable file into a document with PDF to Word.",
    },
    {
      question: "Can it read a photo?",
      answer:
        "Yes, put it into a PDF first with Images to PDF. A sharp photo from straight above, in good light, works best.",
    },
    {
      question: "Why does it say that pages already have text?",
      answer:
        "Many scanners add text by themselves, and files saved from Word or a website always have it. If that text is fine, you don't need OCR. If it is wrong, choose Replace the text.",
    },
  ],
});
