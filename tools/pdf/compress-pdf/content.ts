import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your PDF onto the box, or try the sample scan first.",
    "Choose how to compress. Balanced suits email and office printers.",
    "Press Compress PDF and read how much smaller the file got.",
    "Switch between Before and After on the same page. Zoom to 200% to look at small print.",
    "Press Download PDF, or pick another setting and try again.",
  ],
  sections: [
    {
      heading: "What gets smaller, and what doesn't change",
      paragraphs: [
        "In most large PDFs, nearly all the weight is pictures: photos straight from a phone, or scans with more dots than any screen or office printer can show. This tool works out how large each picture is on its page, draws it again with only the dots that size needs, and saves it as a JPEG.",
        "Words, lines and shapes aren't pictures, so they are left exactly as they are. You can still select, search and copy the text, and it stays sharp at any zoom. Links, bookmarks and form fields stay too.",
      ],
      table: {
        caption: "The five settings",
        head: ["Setting", "Pictures", "Use it for"],
        rows: [
          [
            "Balanced",
            "Up to 150 dots per inch",
            "Email, chat, office printing",
          ],
          [
            "High quality",
            "Up to 220 dots per inch",
            "Brochures and careful printing",
          ],
          ["Smallest", "Up to 96 dots per inch", "Reading on a screen only"],
          [
            "No quality loss",
            "Untouched",
            "Files whose pictures must stay exact",
          ],
          [
            "Pages as pictures",
            "Each page becomes one",
            "Heavy maps and drawings, when nothing else helps",
          ],
        ],
      },
    },
    {
      heading: "Look before you save",
      paragraphs: [
        "A percentage says nothing about whether a signature or a stamp can still be read. So the result is shown beside your original, page by page and in the same spot. Flip between the two, and if small print has suffered, go one setting up. If you can't see any change at all, a stronger setting may be fine too.",
        "Some files hardly shrink at all, because another program has packed them tightly already. The tool says so plainly instead of handing you a blurrier copy of the same size.",
      ],
    },
    {
      heading: "When it isn't the pictures",
      paragraphs: [
        "A text document of several megabytes usually carries whole fonts, or data that a design program kept for itself. No quality loss clears out that private data, joins pictures that are stored twice and packs the rest. To find out what your file is made of, open it in the [PDF Size Analyzer](/tools/pdf-size-analyzer).",
        "If a form demands an exact limit, such as 200 KB, use [Compress PDF to Size](/tools/compress-pdf-to-size). It tries the settings for you.",
      ],
    },
  ],
  useCases: [
    "Sending a scanned contract that is too large for an email.",
    "Making a report with photos quick to open on a phone.",
    "Freeing space in a folder full of old scans.",
    "Cleaning a file from a design program before it goes to a client.",
  ],
  faq: [
    {
      question: "How do I compress a PDF without losing quality?",
      answer:
        "Choose No quality loss. It leaves every picture as it is and only removes leftovers and loose packing. That helps some files a lot and others hardly at all, since real savings mostly come from the pictures.",
    },
    {
      question: "Will I still be able to select and search the text?",
      answer:
        "Yes, with every setting except Pages as pictures. That one turns whole pages into images, and the tool says so before you choose it.",
    },
    {
      question: "Why did my PDF not get any smaller?",
      answer:
        "Either its pictures are small already, or the space is taken by fonts and drawings. Black and white fax scans are also packed so well that a JPEG of them would be larger. The tool leaves such pictures alone.",
    },
    {
      question: "Can I compress a file for a print shop?",
      answer:
        "Use No quality loss for that. The other settings save pictures made of the four printing inks as ordinary screen colors, and a print shop may ask for the inks.",
    },
    {
      question: "Is my file uploaded to compress it?",
      answer:
        "No. Your browser does the work on your own device, so confidential papers stay with you. That also means a very long scan takes longer on an old phone than on a laptop.",
    },
    {
      question: "Can I compress a PDF that has a password?",
      answer:
        "Yes, if you know the password. The compressed copy opens without one, so be careful where you send it.",
    },
  ],
});
