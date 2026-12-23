import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box. The tool counts its form fields and comments.",
    "Choose to keep text as text, or to turn whole pages into pictures.",
    "Untick form fields or comments if one of them should stay editable.",
    "Press Flatten PDF and compare the new pages with the old ones before you save.",
  ],
  sections: [
    {
      heading: "What flattening means",
      paragraphs: [
        "A PDF can have things lying on top of its pages: form fields, highlights, sticky notes, stamps and drawings. Each of them can be moved, changed or deleted, and each program shows them a little differently. Some printers leave them out altogether.",
        "Flattening draws them onto the page, where they become as fixed as the printed text. A filled-in form then looks the same everywhere, and nobody changes an answer by accident. It also helps with portals that refuse forms with open fields.",
      ],
    },
    {
      heading: "Two ways to do it",
      paragraphs: [
        "Keep text as text is right most of the time. The page stays sharp, words can be searched and copied, links still work and the file hardly grows.",
        "Pages as pictures goes further. Every page becomes one picture, so nobody can click on a line of text and edit it. The file usually gets larger, and screen readers have nothing to read. It also helps when a print shop has trouble with layers or transparent areas.",
      ],
      table: {
        caption: "What stays after flattening",
        head: ["", "Text as text", "Pages as pictures"],
        rows: [
          ["Selecting and searching", "Yes", "No"],
          ["Links", "Yes", "No"],
          ["Bookmarks", "Yes", "Yes"],
          ["Fields and comments", "Part of the page", "Part of the picture"],
        ],
      },
    },
    {
      heading: "What to look out for",
      paragraphs: [
        "A sticky note shows only its small icon on the page. The words inside it appear when someone opens the note, so they are lost when it is flattened. The tool tells you how many notes have such words. Read them first, or leave the comments out.",
        "Flattening can't be undone in the new file. Keep the original if anyone still has to fill in or comment. And it isn't protection: with the right program, the text of a page can still be edited. To keep people out, use [Protect PDF](/tools/protect-pdf). To take something out for good, use [Redact PDF](/tools/redact-pdf).",
      ],
    },
  ],
  useCases: [
    "Filled-in forms before they are handed in.",
    "Drafts with comments that should be printed as you see them.",
    "Files whose fields come out empty at a print shop.",
    "Forms that a portal refuses because they can still be changed.",
  ],
  faq: [
    {
      question: "Will my answers in the form stay visible?",
      answer:
        "Yes. The answers are drawn where the fields were. If a field holds an answer but no picture of it, as some programs save it, the tool draws one first.",
    },
    {
      question: "Does flattening make the file smaller?",
      answer:
        "Seldom by much. With pages as pictures it often gets larger. If size is what matters, use [Compress PDF](/tools/compress-pdf).",
    },
    {
      question: "Can a flattened PDF still be edited?",
      answer:
        "The fields and comments are gone, so not in the usual way. A PDF editor can still change text on the page, unless you chose pages as pictures.",
    },
    {
      question: "What happens to layers?",
      answer:
        "With text kept as text, layers stay. With pages as pictures, only what is visible right now becomes part of the picture.",
    },
    {
      question: "Is a signature flattened too?",
      answer:
        "A signature you drew or placed as a picture becomes part of the page. A digital signature with a certificate ends, because the file changes. The tool warns you if there is one.",
    },
  ],
});
