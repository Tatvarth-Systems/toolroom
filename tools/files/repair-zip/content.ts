import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the ZIP that won't open.",
    "Wait while the page goes through it from start to end.",
    "Read which files are complete, which are only partly there and which are lost.",
    "Save the new ZIP with everything that could be rescued.",
  ],
  sections: [
    {
      heading: "Why one missing piece blocks the whole ZIP",
      paragraphs: [
        "A ZIP keeps its table of contents at the very end. If a download stops at 98 percent, that table is missing, and most programs only say that the archive is invalid, although nearly all files are there. This tool doesn't need the table. It walks through the ZIP and recognises each file by the short header in front of it.",
        "So the most common damage, an interrupted download or copy, is also the one with the best chances. Often everything but the last file comes back complete.",
      ],
    },
    {
      heading: "Complete, incomplete or lost",
      paragraphs: [
        "Every file in a ZIP has a checksum. If it matches, the rescued file is exactly the original, and the page counts it as complete. If it doesn't, the readable part goes into a folder called Incomplete files, so you never mistake it for a good one.",
        "What an incomplete file is worth depends on its kind. Text and CSV files can be read up to the break. A JPG often shows its upper part. Word and Excel files, PDFs and programs usually don't open when their end is missing.",
      ],
    },
    {
      heading: "What can't be brought back",
      paragraphs: [
        "Data that isn't in the file can't be guessed by any program. If a USB stick returned empty blocks, those places are gone. Files with a password can't be judged without unlocking them, so they are listed but not rescued. Rare packing methods are skipped as well.",
        "Before you spend time on repairs, try to get the ZIP again: another download, the sender's original, or an older backup. That gives you everything, and a repair only what is left.",
      ],
    },
    {
      heading: "How to avoid the next broken ZIP",
      paragraphs: [
        "Eject USB sticks before you pull them out, and let uploads finish before you close the lid. For important archives, send the checksum along. The other side can compare it with [File Checksum](/tools/file-checksum) and knows at once whether the copy is complete.",
      ],
    },
  ],
  useCases: [
    "A download stopped shortly before the end and can't be repeated.",
    "A ZIP on an old USB stick or memory card reports an error.",
    "An email program or server cut off a large attachment.",
    "One damaged file keeps you from unpacking all the others.",
  ],
  faq: [
    {
      question: "Is my damaged ZIP changed?",
      answer:
        "No. It is only read. The rescued files go into a new ZIP with “-repaired” in its name.",
    },
    {
      question: "Is it uploaded for the repair?",
      answer: "No, your browser does the work on your device.",
    },
    {
      question: "Can it repair RAR or 7z files?",
      answer:
        "No. It relies on the way a ZIP is built. The [Archive Extractor](/tools/archive-extractor) can still save undamaged files from some of those archives.",
    },
    {
      question: "It says that the ZIP is fine, but my program refuses it. Why?",
      answer:
        "It may be larger than an old program can handle, or hold names that your system refuses. Files locked with a password can't be checked here and are listed as such. Try the [ZIP Extractor](/tools/zip-extractor).",
    },
    {
      question: "Can it repair a Word or Excel file?",
      answer:
        "Those files are ZIPs inside, but a rescued ZIP isn't a working document. Drop it here and you get at least the text and the pictures in it.",
    },
  ],
});
