import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a folder on the page, or choose one with the button.",
    "Look at the bars: the largest folder is on top.",
    "Click a folder to see what is in it.",
    "Switch to Largest files, Kinds, Endings or Years for another view.",
  ],
  sections: [
    {
      heading: "What file managers don't tell you",
      paragraphs: [
        "Windows Explorer leaves the size column empty for folders. To find out what fills a disk, you would have to open the properties of one folder after another. Here all subfolders are added up at once and sorted by size, so you can follow the largest one down until you reach the cause.",
        "In most folders a handful of files makes up a large part of the space. Go through those first, and leave the thousands of small ones alone. Save the view as CSV if you want to compare it with the same folder a few months later.",
      ],
    },
    {
      heading: "Five ways to look at a folder",
      paragraphs: [
        "Each view covers the folder you are in and everything below it. Open a folder first and switch the view afterwards, and you see only the videos of that project or only the old files of that year. The percentages always refer to the folder that is open.",
      ],
      table: {
        caption: "Which view answers which question",
        head: ["View", "Answers"],
        rows: [
          ["Folders", "Which subfolder is the heavy one?"],
          ["Largest files", "Which single files are worth deleting or moving?"],
          ["Kinds", "Is it videos, pictures or documents?"],
          ["Endings", "How much do .mov, .psd or .zip files take?"],
          ["Years", "How much hasn't been changed for years?"],
        ],
      },
    },
    {
      heading: "What to do with the result",
      paragraphs: [
        "Old installers and archives that were unpacked long ago can usually go. Videos are better off on an external disk. Photos can be made smaller with the [Image Compressor](/tools/image-compressor), and the [Duplicate File Finder](/tools/duplicate-file-finder) finds what is there twice. For projects that are finished, pack the folder with the [ZIP Creator](/tools/zip-creator).",
      ],
    },
    {
      heading: "Why numbers can differ a little",
      paragraphs: [
        "The sizes are those of the files. A disk hands out space in small blocks, so a folder with many tiny files takes up somewhat more than its files add up to. Files that a cloud service keeps online count with their full size, although they hardly use any space on your disk. And one MB is 1,024 KB here, as in Windows, while macOS counts 1,000.",
      ],
    },
  ],
  useCases: [
    "Finding out why a laptop is full.",
    "Choosing what to move to an external disk or the cloud.",
    "Checking a project folder before handing it over.",
    "Seeing which kinds of files fill a shared drive.",
  ],
  faq: [
    {
      question: "Are my files read or uploaded?",
      answer:
        "Neither. The page looks at names, sizes and dates, which your browser provides. The content isn't opened, and nothing is sent.",
    },
    {
      question: "Can I analyse the whole C: drive?",
      answer:
        "Browsers don't hand over a whole system drive or protected folders. Check the folders of your user account one by one, or add several together.",
    },
    {
      question: "Can I delete files from here?",
      answer:
        "No. You see the path of each file, so you can find it in your file manager and decide there.",
    },
    {
      question: "Why are empty folders missing?",
      answer:
        "The browser hands over files with their paths. A folder without files doesn't appear, and takes no space worth mentioning.",
    },
    {
      question: "Does it work on a phone?",
      answer:
        "You can choose several files on a phone, but many phones can't hand over a whole folder. Use a computer for that.",
    },
  ],
});
