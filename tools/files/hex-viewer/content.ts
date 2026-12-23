import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a file. It opens at once, whatever its size.",
    "Scroll, or move between the parts of a large file.",
    "Search for text or bytes, or go to a place such as `0x4B0`.",
    "Mark bytes to read them as a number, then copy or save them.",
  ],
  sections: [
    {
      heading: "How to read the page",
      paragraphs: [
        "Every file is a row of bytes, and a byte is a number from 0 to 255. On the left you see the place of the first byte in each row. In the middle are the bytes in hexadecimal, two digits each. On the right are the same bytes as letters, with a dot where there is no letter.",
        "Colors help to find your way. Readable letters are strong, zeros are pale, and bytes above 127 are orange. Text, empty areas and compressed data look clearly different, even before you read a single value.",
      ],
    },
    {
      heading: "The first bytes tell the format",
      paragraphs: [
        "Most formats begin with a fixed mark, and that is the quickest way to learn what a file without a proper ending is.",
      ],
      table: {
        caption: "Well-known beginnings",
        head: ["First bytes", "File"],
        rows: [
          ["`89 50 4E 47`", "PNG picture"],
          ["`FF D8 FF`", "JPEG photo"],
          ["`25 50 44 46`", "PDF"],
          ["`50 4B 03 04`", "ZIP, and also Word, Excel and Android apps"],
          ["`4D 5A`", "Windows program"],
          ["`1F 8B`", "GZ archive"],
        ],
      },
    },
    {
      heading: "Search and numbers",
      paragraphs: [
        "The search looks through the whole file and not only the part on the screen. Text is found as UTF-8 and also as UTF-16, the way many Windows programs store it. Choose Hex to look for a sequence such as `FF D8 FF`, for example to find photos inside a larger file.",
        "Mark a byte to see what it could mean: whole numbers of 8 to 64 bits, decimals, a letter or a date. The order of bytes differs between formats, so you can switch between little and big endian.",
      ],
    },
    {
      heading: "Large files",
      paragraphs: [
        "Only the part that you look at is loaded, 64 KB at a time. That is why a disk image or a database dump opens as fast as a small text file, also on a computer with little memory.",
        "This page shows files and doesn't change them. To find out where two versions of a file differ, use [Compare Files](/tools/compare-files). For the meaning of the content, such as the length of a video, the [File Metadata Viewer](/tools/file-metadata-viewer) is easier to read.",
      ],
    },
  ],
  useCases: [
    "Finding out what a file without an ending is.",
    "Checking line endings, hidden characters or a byte order mark in a text.",
    "Learning how a file format is built.",
    "Cutting an embedded picture or header out of a binary file.",
  ],
  faq: [
    {
      question: "Can I edit the bytes?",
      answer:
        "No, it is a viewer. You can save a marked stretch as a new file, and your original stays as it is.",
    },
    {
      question: "How do I mark a long stretch?",
      answer:
        "Hold Shift and click the last byte, drag with the mouse, or type both ends under Go to a place, such as `0x10-0x1F`. That also works on a phone.",
    },
    {
      question: "Why is the text in my file not readable?",
      answer:
        "It is probably compressed or encrypted. Office files, PDFs and pictures store most of their content that way.",
    },
    {
      question: "Is my file uploaded?",
      answer:
        "No. The browser reads the parts it shows from your device, which is also why there is no size limit.",
    },
  ],
});
