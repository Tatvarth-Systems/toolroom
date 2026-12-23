import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the large file on the page.",
    "Choose how large a part may be, or how many parts you want.",
    "Press Split.",
    "Download all parts, or save them into a folder in Chrome and Edge.",
    "Send every part. The receiver joins them again.",
  ],
  sections: [
    {
      heading: "When one file is too large",
      paragraphs: [
        "A video of 6 GB won't go on a USB stick with the FAT32 format, which takes files of just under 4 GB at most. An upload form stops at 100 MB. A mailbox refuses 30. If the file can't be made smaller, it can still travel in pieces.",
        "The parts are named `film.mp4.001`, `film.mp4.002` and so on, a scheme that 7-Zip and many other programs also use. No part can be played or opened on its own. Only together do they become the film again.",
        "Think of the receiver when you choose the size. Ten parts of 100 MB are easier to handle than a hundred of 10 MB, and each must arrive. If a service allows only a few files at a time, set the number of parts instead.",
      ],
    },
    {
      heading: "Split a file, or make several ZIPs?",
      paragraphs: ["It depends on what you have and who receives it."],
      table: {
        caption: "Which tool fits",
        head: ["You have", "Use"],
        rows: [
          ["One large file of any kind", "This page"],
          ["Many files, too large together", "ZIP Splitter"],
          ["A long PDF that people should read", "Split PDF"],
          ["A table with too many rows", "CSV Splitter"],
        ],
      },
    },
    {
      heading: "How the receiver gets the file back",
      paragraphs: [
        "They drop all parts into the [File Joiner](/tools/file-joiner), and the order is found by itself. If they'd rather not use a website, the page gives you a command for Windows, macOS and Linux that you can copy into your message. It needs nothing but the system itself.",
      ],
    },
    {
      heading: "A small file that proves the result",
      paragraphs: [
        "With many parts, one can be cut off or damaged on the way without anyone noticing. So a tiny extra file is added, ending in `.crc`, with the name, the size and a checksum of the original. When it is among the parts, the File Joiner compares the result with it and says whether everything is right. You can leave it out, and splitting is then immediate, even for huge files.",
      ],
    },
  ],
  useCases: [
    "Moving a long video on a USB stick with FAT32.",
    "Sending a disk image through a service with an upload limit.",
    "Emailing one large file in several messages.",
    "Copying a big file over a connection that keeps breaking off.",
  ],
  faq: [
    {
      question: "Is the file uploaded, and how large may it be?",
      answer:
        "Nothing is uploaded, and there is no fixed limit. Parts are cut from the file on your disk without loading it into memory, so many gigabytes work.",
    },
    {
      question: "Can I play a part of a split video?",
      answer:
        "No. Cuts are made at a size, not between scenes. Join the parts first. To shorten a video, use a video editor.",
    },
    {
      question: "Does splitting make a file smaller or change it?",
      answer:
        "Neither. All parts together are exactly as large as the original, and the joined file is identical to it.",
    },
    {
      question: "What if one part gets lost?",
      answer:
        "The file can't be restored without it, but only that part has to be sent again. Keep the original until the receiver has checked the result.",
    },
  ],
});
