import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF with all your labels onto the box. If you have several files, merge them first.",
    "Choose what you print on, such as 4 × 6 in for a thermal printer.",
    "Say how many labels each page holds. With one, check the marked area and drag it if needed.",
    "If invoices are on separate pages, choose only the odd or even ones.",
    "Look through the labels in the preview, then press Save labels.",
  ],
  sections: [
    {
      heading: "From a full page to a label",
      paragraphs: [
        "Many marketplaces and couriers hand out labels on A4 pages, often with an invoice below. On a thermal printer such a page comes out tiny, and on a normal printer you spend time with scissors. This tool cuts out the label on every page and sets it on paper of the size your printer holds.",
        "The upper half of the page is searched for a label first, and you see the result marked on the page. If your label is somewhere else, drag over it once. The same place is used for all pages, so a file with 200 orders takes as long as one with two.",
      ],
    },
    {
      heading: "Pages with two or four labels",
      paragraphs: [
        "Some files hold two labels above each other or four on a sheet. Choose that, and each part of the page is searched by itself. White space around a label is cut away, and places without a label are skipped, so a half-filled last page causes no empty labels.",
        "No label printer? Choose A4 with 4 or 2 on a sheet. It fits common sticker sheets with four or two equal parts, and saves paper if you cut and tape.",
      ],
    },
    {
      heading: "Keep barcodes readable",
      paragraphs: [
        "Labels are not turned into pictures, so bars stay as sharp as in the original. What can hurt them is size. The preview says at how many percent the label prints, and a note appears when it gets clearly smaller. Test one printed label with the scanner app on your phone before you print a big batch.",
        "In the print window choose Actual size or 100%, and set the same paper size there. If the printer shrinks the page once more, bars get too close together. This tool knows nothing about your orders and doesn't sort them. To pick certain orders first, use [Extract PDF Pages](/tools/extract-pdf-pages).",
      ],
    },
    {
      heading: "Names and addresses stay with you",
      paragraphs: [
        "Labels hold names, phone numbers and addresses of your customers. They are cut in your browser and never sent to a server. Do note that the hidden rest of a page, such as the invoice, can still be inside the new file. Print the file, but don't pass it on to people who shouldn't see the invoice.",
      ],
    },
  ],
  useCases: [
    "Online sellers who print orders from a marketplace on a thermal printer.",
    "Small shops that stick four labels on one A4 sheet.",
    "Home businesses that get courier labels as A4 PDFs.",
    "Warehouse teams that want labels without the invoice.",
  ],
  faq: [
    {
      question: "Does it work with Amazon, Flipkart, Meesho or courier labels?",
      answer:
        "It works with any PDF label, because you see and set the area yourself. It isn't connected to these companies and doesn't know their layouts, so check the first label when a layout changes.",
    },
    {
      question: "Which size does my thermal printer need?",
      answer:
        "Look at the roll. The most common size is 4 × 6 inches, which is 101.6 × 152.4 mm. Rolls sold as 100 × 150 mm are slightly smaller and have their own setting.",
    },
    {
      question: "Can I keep the invoices too?",
      answer:
        "Yes. Your original file isn't changed. Mark the invoice instead of the label and save it as a second file.",
    },
    {
      question: "Why is my label turned sideways?",
      answer:
        "A wide label is turned when it gets larger that way. It fills the paper better, and scanners read it in any direction.",
    },
    {
      question: "Is there a limit on the number of orders?",
      answer:
        "None is set. Files with hundreds of pages work on a normal computer.",
    },
  ],
});
