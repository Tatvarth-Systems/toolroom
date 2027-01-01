import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your PDF onto the box.",
    "Click the pages you want, or type them, such as 1, 4-6.",
    "Choose JPG, PNG or WebP and how sharp the pictures should be.",
    "Tick the box for one long picture if the pages belong together.",
    "Save. One page comes as a picture, several come in a ZIP file.",
  ],
  sections: [
    {
      heading: "JPG, PNG or WebP?",
      paragraphs: [
        "JPG is the safe choice for photos and for places that accept nothing else, such as many application forms. PNG keeps every dot exactly as drawn, so text, charts and screenshots have clean edges, but photos make it large. WebP is smaller than both at the same look and suits websites; a few older programs can't open it.",
        "Only PNG and WebP can be see-through. With No white background ticked, a logo or a drawing from a PDF can lie on any color, as long as the page itself doesn't paint a white area behind it.",
      ],
    },
    {
      heading: "How many dots per inch you need",
      paragraphs: [
        "A PDF page has a size in centimeters, not in pixels. Dots per inch, or dpi, decides how many pixels it gets. Twice the dpi means four times the pixels, so more isn't always better: a chat app shrinks a huge picture anyway.",
      ],
      table: {
        caption: "An A4 page at common settings",
        head: ["Setting", "Pixels", "Good for"],
        rows: [
          ["72 dpi", "595 × 842", "Small previews"],
          ["150 dpi", "1240 × 1754", "Chats, email, slides, reading on screen"],
          ["300 dpi", "2480 × 3508", "Printing, text recognition"],
          ["600 dpi", "4961 × 7016", "Fine drawings, print shops"],
        ],
      },
    },
    {
      heading: "Pictures that print at the right size",
      paragraphs: [
        "The dpi you choose is also written into JPG and PNG files. Word, layout programs and printers read it, so a page saved at 300 dpi comes out at its original size instead of filling a poster. WebP files are saved without this note.",
        "Text on the pages is drawn from its outlines at the size you pick. That is why a small page saved at 300 dpi is sharp, while a scan inside the PDF can't become sharper than the scanner made it.",
      ],
    },
    {
      heading: "One long picture",
      paragraphs: [
        "Some apps show pictures but no PDF, and swiping through eight separate images is tiresome. Joining the pages gives a single tall picture to scroll through. JPG can be up to 65,500 pixels high and WebP up to 16,383, so for a long document choose 100 or 150 dpi. If you only want the photos that are inside a PDF, use [Extract Images from PDF](/tools/extract-images-from-pdf), which gives you the originals.",
      ],
    },
  ],
  useCases: [
    "Sending one page of a contract in a chat as a picture.",
    "Putting a certificate on a website or a profile that accepts only images.",
    "Using PDF pages as slides or in a video.",
    "Posting a flyer on social media.",
  ],
  faq: [
    {
      question: "Is there a limit on pages or a watermark?",
      answer:
        "There is neither. Your own device draws the pages, so the only limit is its memory. If a very large file stops, save it in two parts.",
    },
    {
      question: "Why do my pictures look blurry?",
      answer:
        "Usually the dpi is too low for how large you show them. Try 200 or 300 dpi. If the page is a scan, its own resolution is the limit and more dpi only makes the file larger.",
    },
    {
      question: "Can I choose WebP in every browser?",
      answer:
        "Chrome, Edge and Firefox can write WebP. Safari may only be able to show it. In that case the tool tells you, and JPG or PNG works instead.",
    },
    {
      question: "Are comments and filled form fields visible in the picture?",
      answer:
        "Yes, pages are drawn with highlights, stamps and form entries, much as a PDF viewer shows them.",
    },
    {
      question: "Can I turn the pictures back into a PDF?",
      answer:
        "Yes, with Images to PDF. The pages will then be pictures, so their text can no longer be selected or searched. Keep the original PDF.",
    },
  ],
});
