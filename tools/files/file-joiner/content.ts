import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop all parts at once, together with the .crc file if there is one.",
    "Check that the order is right and no part is missing.",
    "Change the name of the whole file if you like.",
    "Press Join parts. The file is saved to your downloads.",
  ],
  sections: [
    {
      heading: "What a .001 file is",
      paragraphs: [
        "A file ending in `.001` is the first piece of a larger one that somebody cut into parts, usually because it was too large to send or to copy. No program opens it, because the rest is missing. You need all pieces: `.001`, `.002`, `.003` and so on. Put one behind the other in the right order, they are the original file again.",
        "The name in front of the number tells you what it is. `film.mp4.001` becomes `film.mp4`.",
      ],
    },
    {
      heading: "Problems are noticed before you join",
      paragraphs: [
        "Joining always gives a file, even when a part is missing, and then it simply doesn't open. So the page looks at the parts first. It tells you which number isn't there, which part is shorter than it should be, and whether the parts belong together at all.",
        "If the sender added a `.crc` file, as the [File Splitter](/tools/file-splitter) does, the result is also compared with the original. Size and checksum have to match.",
        "Without such a file, open the result and look at its end too, for example the last minute of a video.",
      ],
    },
    {
      heading: "Parts of archives",
      paragraphs: [
        "Some archives come in parts that belong to a system of their own. The [Archive Extractor](/tools/archive-extractor) opens them without joining them first.",
      ],
      table: {
        caption: "What to do with which parts",
        head: ["Names", "Use"],
        rows: [
          ["film.mp4.001, film.mp4.002", "This page"],
          ["film.part1.mp4, film.part2.mp4", "This page"],
          ["data.7z.001, data.zip.001", "Archive Extractor, or this page"],
          ["data.part1.rar, data.r00, data.z01", "Archive Extractor"],
        ],
      },
    },
    {
      heading: "Not for whole documents",
      paragraphs: [
        "Three complete PDFs don't become one long PDF by putting them one behind the other. Programs would show only one of them. Use [Merge PDF](/tools/merge-pdf) for that, and [CSV Merger](/tools/csv-merger) for tables. The page warns you if the files look like that. Plain text files are an exception and can simply be joined.",
        "If you are unsure, look at the names: real parts carry a number at the end.",
      ],
    },
  ],
  useCases: [
    "Opening a video or disk image that arrived as .001 and .002.",
    "Putting a file together that was split for a FAT32 stick.",
    "Restoring a backup that a program stored in pieces.",
    "Joining log or text files into one.",
  ],
  faq: [
    {
      question: "Can I open a .001 file if the other parts are missing?",
      answer:
        "Hardly ever. The first part of a video may play for a while in some players, but most files need every part. Ask the sender for the rest.",
    },
    {
      question: "Are the parts uploaded?",
      answer:
        "No. Your browser puts them together on your device, so files of several gigabytes work too.",
    },
    {
      question: "The joined file doesn't open. What now?",
      answer:
        "Compare the size of each part with what the sender has. All but the last should be equally large. Download a part again if it is shorter. Also check that the name ends in the right letters, such as .mp4.",
    },
    {
      question: "Do I need the program that split the file?",
      answer:
        "Not if it only cut the file, which most do. A few programs add data of their own or lock the parts. Then you need the same program again.",
    },
  ],
});
