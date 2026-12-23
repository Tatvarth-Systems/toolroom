import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box and wait until its pictures appear.",
    "Click the pictures you don't need to take the tick off them.",
    "Leave Best for each picture selected, or choose PNG or JPG for all.",
    "Save. A single picture downloads as it is, several come as a ZIP file.",
  ],
  sections: [
    {
      heading: "The original photo, not a screenshot of it",
      paragraphs: [
        "A photo in a brochure often has far more pixels than you see on the page, because a PDF shrinks it only for display. A screenshot throws that detail away. This tool goes into the file and takes out the stored picture at its full size, including parts that were cropped away on the page.",
        "Photos are usually stored as JPEG. Those are copied byte for byte where possible, so there is no second round of compression. If the PDF keeps the color profile separately, it is added to the file so that the colors stay right in other programs.",
      ],
    },
    {
      heading: "What you get for each kind of picture",
      paragraphs: [
        "A PDF can hold pictures in formats that no photo program opens. Those are turned into PNG, which loses nothing.",
      ],
      table: {
        caption: "Stored format and saved file",
        head: ["In the PDF", "You get"],
        rows: [
          ["JPEG photo", "The same JPG, copied"],
          ["Logo or drawing with see-through parts", "PNG with transparency"],
          ["Screenshot, chart saved as a picture", "PNG"],
          ["Fax or black and white scan", "PNG"],
          [
            "JPEG 2000, or a photo in printing inks (CMYK)",
            "PNG in screen colors",
          ],
        ],
      },
    },
    {
      heading: "When a picture is missing or in pieces",
      paragraphs: [
        "Not everything that looks like a picture is one. Logos, icons and charts are often made of lines and shapes, which stay sharp at any size but aren't stored as an image. For those, save the whole page with [PDF to Images](/tools/pdf-to-images) at a high dpi and crop it.",
        "Some programs cut a large photo into strips before they save it. You then find several flat pieces instead of one photo, and again a picture of the page is the easier way. Tiny pictures below 32 pixels, mostly shadows and lines, are hidden at first; tick the box to see them.",
        "A picture that appears on many pages, such as a letterhead, is listed once together with its pages. Keep in mind that taking a photo out of a file doesn't give you the right to publish it.",
      ],
    },
  ],
  useCases: [
    "Recovering your own photos from a brochure when the originals are lost.",
    "Getting the company logo out of a letterhead for a slide.",
    "Taking figures from a paper for a talk, with credit to the authors.",
    "Collecting product photos from a supplier's catalogue.",
  ],
  faq: [
    {
      question: "Will the pictures lose quality?",
      answer:
        "No. JPEG photos are copied without being compressed again, and all other formats are saved as PNG, which keeps every pixel. Quality only drops if you choose to save everything as JPG.",
    },
    {
      question: "Why is a photo larger than on the page, or shows more?",
      answer:
        "PDFs keep the whole photo even when only a part of it is visible, and at the number of pixels it had. You get what is stored rather than what is shown.",
    },
    {
      question: "The tool says there are no pictures, but I can see some. Why?",
      answer:
        "They are drawn with lines and shapes, or they are small pictures written directly into the page code, which this tool doesn't collect. Save the page as an image instead.",
    },
    {
      question: "Can I extract pictures from a scanned PDF?",
      answer:
        "Yes. In a scan every page is one large picture, so you get each page as a file in the quality of the scanner.",
    },
    {
      question: "Are my files sent to a server?",
      answer:
        "No. The PDF is opened and searched by your browser, and the pictures are saved straight from there to your device.",
    },
  ],
});
