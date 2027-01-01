import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box. The tool looks at every page and marks the blank ones red.",
    "Choose what counts as blank if it found too few or too many.",
    "Scroll through the marked pages. Click one to keep it, or click another to remove it as well.",
    "Press Remove blank pages to save a copy without them.",
  ],
  sections: [
    {
      heading: "Empty backs, all at once",
      paragraphs: [
        "A two-sided scanner reads both sides of every sheet, also when only some are printed on the back. A hundred sheets then give two hundred pages, and half of them show nothing. Such files are tiresome to read, and an office that files them by the page pays for air.",
        "The tool draws each page, measures how much of it is covered with ink and marks those with next to none. You decide what happens: nothing is removed until you have seen the marked pages and pressed the button.",
      ],
    },
    {
      heading: "What blank means on a real scan",
      paragraphs: [
        "A scanned empty page is never quite empty. The paper is slightly gray, dust leaves dots, the edges are dark and the print on the other side shines through. A test for pure white would find nothing at all.",
        "So the tool first finds the tone of the paper and only looks for marks that stand out from it clearly. It passes over single dots and the outermost edge, where shadows and punch holes are. That also has a price: very faint pencil and notes right at the edge can be missed.",
      ],
      table: {
        caption: "Which setting to choose",
        head: ["Setting", "Marks as blank"],
        rows: [
          ["Only empty pages", "Pages without a single clear mark"],
          ["Ignore specks", "Pages with a few small dots from the scanner"],
          [
            "Ignore a page number too",
            "Pages that hold only a number or a short line, or more dirt",
          ],
        ],
      },
    },
    {
      heading: "Check before you throw away",
      paragraphs: [
        "Look through the red pages before you save, above all with the most generous setting. A page with only a signature or the words “intentionally left blank” may matter in a contract, even though it holds hardly any ink. Your original stays as it is in any case.",
        "Pages whose place matters are a different task. If you know the numbers of the pages that should go, type them into [Delete PDF Pages](/tools/delete-pdf-pages) instead.",
      ],
    },
  ],
  useCases: [
    "Cleaning up a stack scanned on both sides with mostly empty backs.",
    "Removing white pages that a word processor added between chapters.",
    "Making archived letters shorter before they are filed.",
    "Saving paper before a long document is printed.",
  ],
  faq: [
    {
      question: "Why wasn't a page found that looks empty to me?",
      answer:
        "It probably has some specks, a fold or a page number. Choose a more generous setting, or just click the page to mark it.",
    },
    {
      question: "Can it remove a page that I need?",
      answer:
        "It only marks pages, and you see each of them before saving. Faint pencil notes and marks at the very edge are the ones to watch for, because they can be overlooked.",
    },
    {
      question: "Does it work with PDFs that aren't scans?",
      answer:
        "Yes. Every page is judged by how it looks, so empty pages from Word or a design program are found in the same way.",
    },
    {
      question: "What happens to links and bookmarks?",
      answer:
        "Those that lead to remaining pages keep working. Bookmarks that led only to a removed page are taken out with it.",
    },
  ],
});
