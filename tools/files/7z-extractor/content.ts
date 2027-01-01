import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a .7z file, or all parts if it ends in .001, .002 and so on.",
    "Type the password if the archive is locked.",
    "Tick the files and folders to keep.",
    "Unpack them into a folder, or save them as a ZIP.",
  ],
  sections: [
    {
      heading: "The real 7-Zip, in a browser tab",
      paragraphs: [
        "7z is the format of 7-Zip, a free program for Windows. People choose it because it often makes files smaller than ZIP does. The price is that not every device knows it. Windows 11 opens plain 7z files since version 24H2, and so do current Macs, but not ones with a password. On Windows 10, a phone, a Chromebook or an older Mac, or if the file is locked, this page is the short way.",
        "It uses the original 7-Zip code, translated so that a browser can run it. So it isn't a remake that opens some files and gives up on others.",
      ],
    },
    {
      heading: "Passwords and hidden names",
      paragraphs: [
        "7z locks files with AES-256. The sender could also choose to encrypt the file names. You notice that when the page asks for the password before it shows any files. A typing mistake is reported and nothing half-readable is saved.",
        "There is no trick around a good 7z password. The format slows down guessing on purpose, so if the password is lost, ask for a new archive.",
      ],
    },
    {
      heading: "Why it can need patience and memory",
      paragraphs: [
        "7z gets its small size by looking for repetition across many files at once. To take out one file, the engine may have to unpack its neighbours too. For everyday archives this takes seconds. For an archive of many gigabytes, plan for minutes, and use a computer.",
        "Archives made with the highest settings can need a lot of memory just to open. If your phone gives up, the same file will probably open on a laptop.",
      ],
    },
    {
      heading: "Files that end in .7z.001",
      paragraphs: [
        "These are slices of one archive. Slice 002 means nothing alone, because the first slice holds the start and the last one the table of contents. Drop all of them at once and they are read as one file, without joining them on your disk first.",
      ],
    },
  ],
  useCases: [
    "Opening a game mod or a data set that comes as 7z.",
    "Reading a 7z attachment on an iPhone or Android phone.",
    "Unpacking a 7z where installing programs isn't allowed.",
    "Turning a 7z into a ZIP for somebody else.",
  ],
  faq: [
    {
      question: "Does it work without 7-Zip installed?",
      answer: "Yes. Everything it needs is part of the page.",
    },
    {
      question: "Is my file uploaded to be unpacked?",
      answer:
        "No. The work is done on your device, which is also why its speed depends on your device.",
    },
    {
      question: "Can I turn a 7z into a ZIP?",
      answer:
        "Yes. Tick everything and choose Save chosen as ZIP. For several archives at once, use the [Archive Converter](/tools/archive-converter).",
    },
    {
      question: "Can I create a 7z here?",
      answer:
        "This page only opens them. The Archive Converter can make a 7z from another archive, with a password if you like.",
    },
    {
      question: "What if one file in the 7z is damaged?",
      answer:
        "The other files are still saved and the damaged one is listed. If files were packed together in one block, several of them may be affected.",
    },
  ],
});
