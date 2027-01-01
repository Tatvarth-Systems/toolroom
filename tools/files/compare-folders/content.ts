import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the original folder on the left and the backup on the right.",
    "Choose Every byte for certainty, or Name and size for a quick look.",
    "Press Compare folders.",
    "Go through what is missing or different.",
    "Save the missing files as a ZIP or a folder and copy them over.",
  ],
  sections: [
    {
      heading: "Is the backup really complete?",
      paragraphs: [
        "A copy that stopped halfway looks like a finished one. The folder is there, it opens, and the gap shows up months later, when the original is gone. Comparing the number of files helps little, since one missing and one extra file cancel each other out. This page goes through both folders file by file and names each one that the second folder lacks.",
        "The two folders may have different names, such as Photos and Photos backup. Everything inside is compared by its place.",
        "If every byte is compared, a file that was only moved or got a new name is recognised by its content. It doesn't count as missing, so a tidied copy is no reason to worry. The quick way goes by name and size, so it finds moved files but not renamed ones.",
      ],
    },
    {
      heading: "What the results mean",
      paragraphs: [
        "Start with missing and different files. The rest rarely needs any work.",
      ],
      table: {
        caption: "Results of a comparison",
        head: ["Result", "Meaning"],
        rows: [
          ["Missing in the second", "Only the first folder has this file"],
          ["Different", "Same place and name, but another content"],
          ["Moved or renamed", "The same file lies in another place"],
          ["Only in the second", "Added there, or deleted from the first"],
          ["Same", "Nothing to do"],
        ],
      },
    },
    {
      heading: "Every byte, or name and size?",
      paragraphs: [
        "Name and size takes a moment, even for a large folder, and finds files that weren't copied or were cut off. It can't notice a file that was damaged or edited without changing its size. Every byte reads both copies in full and leaves no doubt. For an external disk with hundreds of gigabytes, take the quick way first and check the folders that matter most in full.",
        "Dates are shown but never decide. Copying often gives a file a new date, although nothing in it has changed.",
      ],
    },
    {
      heading: "Only one file to check?",
      paragraphs: [
        "[Compare Files](/tools/compare-files) shows where two versions differ. And if you wonder whether a folder holds the same photo several times, that is a job for the [Duplicate File Finder](/tools/duplicate-file-finder).",
        "Run the comparison again after copying, to see that nothing is left on the list.",
      ],
    },
  ],
  useCases: [
    "Checking a backup before the old laptop is wiped.",
    "Making sure that a move to a new disk or server lost nothing.",
    "Finding out what a colleague changed in a shared folder.",
    "Comparing a delivery with the folder it should match.",
  ],
  faq: [
    {
      question: "Does the page change or sync my folders?",
      answer:
        "No. It only reads them. You get a list, and the missing files as a separate folder or ZIP that you copy over yourself.",
    },
    {
      question: "Can I compare a folder on a USB disk with one on my computer?",
      answer:
        "Yes. Any place that your browser can open works, also network drives. Slow disks take longer when every byte is read.",
    },
    {
      question: "Why are hidden files not listed?",
      answer:
        "Files such as .DS_Store and Thumbs.db are made by macOS and Windows for themselves. They differ all the time and say nothing about your data, so they are left out.",
    },
    {
      question: "Are empty folders compared?",
      answer:
        "No. Browsers hand over files with their paths, so a folder without files can't be seen.",
    },
  ],
});
