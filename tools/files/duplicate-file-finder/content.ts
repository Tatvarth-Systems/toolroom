import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the folder to search, or several folders that may share files.",
    "Press Find duplicates.",
    "Choose which copy should stay: the oldest, the newest or one you pick.",
    "Save a new folder without the copies, or a list to work through.",
  ],
  sections: [
    {
      heading: "Compared by content, not by name",
      paragraphs: [
        "The same photo can be called `IMG_2041.jpg`, `IMG_2041 (1).jpg` and `beach.jpg`. And two files called `Invoice.pdf` can be two different invoices. So names don't count here. Files of the same size are compared byte by byte, and only those that are equal down to the last one are shown as copies.",
        "Files whose size nothing else shares can't have a copy, so they aren't even opened. That makes the search quick, although large videos of equal size have to be read in full.",
      ],
    },
    {
      heading: "Which copy should stay?",
      paragraphs: [
        "At first the tool keeps the file that isn't named like a copy. Names ending in (1), Copy or starting with Copy of are what systems and browsers give to second versions. If all names look fine, the oldest stays. You can choose another rule for all groups, or click another file in a single group.",
      ],
    },
    {
      heading: "What it doesn't find",
      paragraphs: [
        "Pictures that only look alike are different files. A photo that was resized, edited or sent through a messenger has other bytes than the original, even if you can't see it. The same is true for a document that was opened and saved again. This tool leaves them alone, so you never lose a version that differs.",
      ],
    },
    {
      heading: "Freeing the space safely",
      paragraphs: [
        "Nothing on your disk is deleted. A web page shouldn't have that power, and a second look is worth the minute. You can save a new folder with one file of each and remove the old one after checking it. Or take the CSV list and delete the copies yourself. Be careful with folders of programs: they may need the same file in two places.",
        "To see what else fills the disk, open the folder in the [Folder Size Analyzer](/tools/folder-size-analyzer).",
      ],
    },
  ],
  useCases: [
    "Cleaning a photo collection that was copied from several phones.",
    "Checking a downloads folder where files were saved again and again.",
    "Comparing an old backup folder with the current one.",
    "Tidying a shared folder before it moves to the cloud.",
  ],
  faq: [
    {
      question: "Is anything deleted from my computer?",
      answer:
        "No. The page can only read what you drop. You get a list and a clean copy, and you delete files yourself.",
    },
    {
      question: "Can it search my whole disk?",
      answer:
        "It searches the folders you give it. Browsers refuse some system folders, so start with places such as Pictures, Documents and Downloads.",
    },
    {
      question: "How many files can it handle?",
      answer:
        "Thousands. They are read piece by piece and never held in memory together. Saving a clean copy as a ZIP needs more memory, so for many gigabytes use the folder option in Chrome or Edge, or the list.",
    },
    {
      question: "Why are empty files left out?",
      answer:
        "All files without content are equal, so they would form one large group that says nothing. The page tells you how many there are.",
    },
    {
      question: "What about files that are only in the cloud?",
      answer:
        "Files that OneDrive, iCloud or a similar service keeps online have to be downloaded before they can be compared. Your system may do that by itself, which takes time.",
    },
  ],
});
