import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the first file on the left and the second on the right, or both at once.",
    "The comparison starts by itself.",
    "Read whether the files are identical, and what is different if they aren't.",
  ],
  sections: [
    {
      heading: "Identical means every byte",
      paragraphs: [
        "Two files can have the same name, the same size and the same date and still differ. Or they can have different names and be the same. This tool ignores everything around a file and compares the content itself, from the first byte to the last. It works with every kind of file: photos, videos, programs, archives, documents.",
        "Names and dates don't count, since they aren't part of the content.",
        "As soon as a single byte is different, the result says so and shows its place.",
      ],
    },
    {
      heading: "What a difference can tell you",
      paragraphs: [
        "If the files aren't the same, the page describes how they differ. Often that is enough to know the reason.",
      ],
      table: {
        caption: "Findings and likely reasons",
        head: ["Finding", "Likely reason"],
        rows: [
          ["One file is the beginning of the other", "A download was cut off"],
          ["Only a few bytes differ", "A date or a counter inside, or damage"],
          ["Nearly everything differs", "Saved again, compressed or encrypted"],
          ["Only line endings differ", "A text went from Windows to a Mac"],
        ],
      },
    },
    {
      heading: "Texts that look the same but aren't",
      paragraphs: [
        "A script fails or an import is refused, although the file looks exactly like the one that works. The reason is often something you can't see: Windows ends lines with two characters and other systems with one, an invisible mark stands at the start, or spaces follow a line. When that is all that differs, the page says so.",
        "Whether that matters depends on the program that reads the file. Most code editors can show and change line endings, usually in the bar at the bottom of the window.",
      ],
    },
    {
      heading: "Same document, different file",
      paragraphs: [
        "Open a Word file and save it without a change, and its bytes are different, because the time of saving is stored inside. So different files don't always mean different content. To compare the words of two versions, use [Compare PDF](/tools/compare-pdf) for PDFs, the [Diff Checker](/tools/diff-checker) for text and code, or [CSV Compare](/tools/csv-compare) for tables.",
      ],
    },
  ],
  useCases: [
    "Checking whether a copy or a download is complete.",
    "Finding out which of two versions with the same name is which.",
    "Seeing why a config file works on one computer and not on another.",
    "Making sure a file wasn't changed by a program or on its way.",
  ],
  faq: [
    {
      question: "Are my files uploaded?",
      answer:
        "No. Both are read in your browser, a piece at a time. So confidential files stay with you, and large ones don't fill the memory.",
    },
    {
      question: "How is this different from comparing checksums?",
      answer:
        "The answer is the same: identical or not. A checksum is handy when you only have one file and a published value, which is what the [File Checksum Calculator](/tools/file-checksum) is for. With both files at hand, comparing them also shows where they differ.",
    },
    {
      question: "What do the letters and numbers in the table mean?",
      answer:
        "They are the bytes of the files in hexadecimal, 16 per row, with the letters they stand for beside them. Bytes that differ are marked.",
    },
    {
      question: "Two photos look the same. Why are they different?",
      answer:
        "One was probably resized, compressed again or stripped of its details, for example by a messenger. The larger file is usually the original.",
    },
  ],
});
