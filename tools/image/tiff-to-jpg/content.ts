import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop TIF or TIFF files onto the box.",
    "A file with several pages appears as one line for each page. Remove pages you don't need.",
    "Choose JPG for photos and colored pages, PNG for black and white text.",
    "Download everything as a ZIP. The page number is part of each name.",
  ],
  sections: [
    {
      heading: "Made for scans with many pages",
      paragraphs: [
        "Scanners, fax servers and document archives like TIFF, because one file can hold a whole letter or contract. Picture viewers and converters often show only the first page, and the rest goes unnoticed. Here every page becomes a picture of its own, named like contract-page-3.jpg.",
        "If you would rather keep the pages together, convert them first and then join the pictures with [Images to PDF](/tools/images-to-pdf). A PDF is the easier format to send and to print.",
      ],
    },
    {
      heading: "Kinds of TIFF that work",
      paragraphs: [
        "TIFF is less a format than a box with many possible contents. This tool reads black and white fax pages, gray and color scans, files with 16 bits per color, and pictures packed with LZW, ZIP, JPEG or not at all. A note about the orientation is followed, so pages stand upright.",
        "Print shops use CMYK, with four inks instead of three screen colors. Such files open too, unless they are packed as JPEG, but their colors are only calculated roughly, without the profile of the printing press. For work where the exact shade counts, export from the design program.",
      ],
      table: {
        caption: "JPG or PNG for a scan",
        head: ["Page", "Good choice"],
        rows: [
          ["Black and white text, fax", "PNG, sharp and small"],
          ["Letter with a colored logo", "PNG, or JPG at 90"],
          ["Photo or painting", "JPG at 90 to 95"],
          ["Archive copy", "Keep the TIFF"],
        ],
      },
    },
    {
      heading: "From huge to handy",
      paragraphs: [
        "A page in color, scanned with 300 dots per inch and stored without packing, takes around 25 MB. As JPG, the same page has one or two and looks alike on the screen. That is the difference between an email that bounces and one that arrives.",
        "Keep the TIFF as well if the scan is your only record. It holds everything the scanner saw, and laws or company rules sometimes ask for it. The JPG is the copy for daily use.",
      ],
    },
  ],
  useCases: [
    "Reading a fax or an archived letter that arrived as TIF.",
    "Sending a few pages of a long scan by email.",
    "Showing photos from a repro scanner on a website.",
    "Using old scans in a program that can't open TIFF.",
  ],
  faq: [
    {
      question: "Can I convert only some of the pages?",
      answer:
        "Yes. Drop the file and take the pages you don't need off the list with the cross at the end of the line. Download then saves the rest.",
    },
    {
      question: "What is the difference between TIF and TIFF?",
      answer:
        "Only the ending. TIF dates from the time when endings had three letters. Both work the same way here.",
    },
    {
      question: "Why does my TIFF file not open?",
      answer:
        "A few rare kinds aren't supported, such as files that store each color in a separate layer or use Lab colors. Open the file in the program that made it and save it as an ordinary RGB TIFF.",
    },
    {
      question: "Is the scan resolution kept?",
      answer:
        "All pixels are kept. The note that says how many dots belong to an inch isn't written into the new file, so a layout program may first place the picture at another size.",
    },
    {
      question: "Are confidential documents safe?",
      answer:
        "The files are read by your browser and never sent to us. For papers that nobody else should see, that is the main advantage over converters that need an upload.",
    },
  ],
});
