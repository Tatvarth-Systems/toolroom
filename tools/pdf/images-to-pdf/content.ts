import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your pictures onto the box, choose them, or paste a screenshot.",
    "Drag them into order. Click a picture to rotate or remove it.",
    "Pick the paper, the white edge and how many pictures go on a page.",
    "Check the preview, page by page.",
    "Press Save PDF. You get one file, or one for every page if you tick that box.",
  ],
  sections: [
    {
      heading: "One file instead of a pile of photos",
      paragraphs: [
        "Offices, schools and online forms usually want a single PDF, not nine photos with names like IMG_4021. In a PDF the pages stay in order, print on normal paper and open the same way on every device.",
        "Phones number photos in the order they were taken, so Sort by name is often all you need for homework or a long contract. If a photo lies on its side, click it and press Rotate.",
      ],
    },
    {
      heading: "Your photos keep their quality",
      paragraphs: [
        "A PDF can hold a JPG photo exactly as it is. With Quality set to Original, this tool uses that: the picture data is copied, not compressed a second time. Screenshots and other PNG files are stored without loss too, so small text stays crisp. Formats that a PDF can't hold, such as HEIC and most WebP photos, are converted once at high quality.",
        "Phone photos are large, and ten of them can make a PDF of 40 MB. Smaller file draws each picture again with as many dots as its place on the page needs, 150 per inch. If you have to stay below a fixed limit, finish with [Compress PDF to Size](/tools/compress-pdf-to-size).",
      ],
    },
    {
      heading: "Paper, edges and several pictures on a page",
      paragraphs: [
        "A4 with a small white edge prints well on any printer. Same shape as picture leaves out the paper altogether, which is nicer for viewing on a screen. Two or four pictures per page save paper with receipts and screenshots.",
      ],
      table: {
        caption: "Settings for common jobs",
        head: ["Job", "Settings"],
        rows: [
          ["Homework or notes", "A4, 1 per page, 5 mm edge"],
          ["Receipts for a claim", "A4, 4 per page, 10 mm edge"],
          ["Photo album on a screen", "Same shape as picture, no edge"],
          ["Poster or flyer", "A3 or A4, Fill the space, no edge"],
        ],
      },
    },
    {
      heading: "What isn't passed on",
      paragraphs: [
        "Photos carry notes that you don't see: the place where they were taken, the time and the phone model. These notes are left out of the PDF. The color profile is kept, because without it the colors of many phone photos would look dull.",
        "The pages show pictures of text, not text. You can't search or select words in them, as with any scan, until [OCR PDF](/tools/ocr-pdf) has read them. For both sides of an identity card at real size, use [ID Card Front and Back](/tools/id-card-front-and-back), which measures the card for you.",
      ],
    },
  ],
  useCases: [
    "Handing in handwritten homework as one PDF.",
    "Attaching photos of receipts to an expense claim.",
    "Sending a signed contract that you photographed page by page.",
    "Keeping screenshots of a chat or an order in one file.",
  ],
  faq: [
    {
      question: "Are my photos uploaded?",
      answer:
        "No. The PDF is put together in your browser, and the pictures never leave your device. Once you have made a first PDF, you can even switch off your connection and make more.",
    },
    {
      question: "How many pictures can I add?",
      answer:
        "There is no fixed number. A computer copes with a few hundred phone photos, while an older phone may run out of memory sooner. In that case make two PDFs and merge them.",
    },
    {
      question: "Can I use HEIC photos from my iPhone?",
      answer:
        "Yes, in every browser. Where the browser can't read HEIC itself, the photo is turned into a high-quality JPG as you add it. That happens on your device and takes a few seconds for each photo.",
    },
    {
      question: "What happens to transparent parts of a PNG?",
      answer:
        "They become white, like the paper. A logo with a see-through background therefore looks the way it would when printed.",
    },
    {
      question: "Why does a small picture not fill the page?",
      answer:
        "Small pictures aren't enlarged beyond one point per pixel, because they would only look blurred. Choose Fill the space if you want it large anyway; parts at the edges may then be cut off.",
    },
    {
      question: "Can I make a separate PDF for each picture?",
      answer:
        "Yes. Tick Save every page as a PDF of its own. The files are named after your pictures and come together in a ZIP file.",
    },
  ],
});
