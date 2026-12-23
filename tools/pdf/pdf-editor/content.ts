import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box, or open the sample.",
    "Choose a tool, such as Text, Highlight or Picture.",
    "Click or drag on the page to add it.",
    "Click something you added to move it, resize it, change its color or put it on all pages.",
    "Press Save PDF to download the edited file.",
  ],
  sections: [
    {
      heading: "What you can add",
      paragraphs: [
        "Click with the Text tool and start typing. You choose between three fonts, any size and any color, and a handle at the side of a longer text sets where its lines break. Tick and Cross are ready-made marks for boxes on printed forms. Draw follows your mouse, pen or finger, and boxes, ovals, lines and arrows point at what matters.",
        "The highlighter snaps to the words you drag over, and the text below stays readable, as with a real marker. Pictures come from a file or from the clipboard: copy a logo or a screenshot, then paste it onto the page.",
        "Text you add is real text. It can be searched, selected and copied in the saved file.",
      ],
    },
    {
      heading: "Changing text that is already there",
      paragraphs: [
        "Replace text outlines every line on the page. Click one, and it opens with its words, size, color and a similar font, ready to be changed. It suits a wrong date, a typo or an old phone number.",
        "It works by covering the old line and writing the new one on top. A PDF doesn't store paragraphs the way a text document does, so the lines around it won't move to make room. For larger changes, edit the original document and make a new PDF. Scans have no text at all; there, use White cover and Text.",
      ],
    },
    {
      heading: "Covered is not removed",
      paragraphs: [
        "White cover and Replace text hide what is below, but the old words stay inside the file. Someone who selects or extracts the text can still find them. That is fine for a typo and wrong for a secret, so don't black out names, prices or account numbers this way. [Redact PDF](/tools/redact-pdf) takes them out for good.",
        "Everything else on the page stays as it was, with its links, bookmarks and form fields. If the file has real form fields, [Fill PDF Form](/tools/fill-pdf-form) is quicker than placing text by hand.",
      ],
    },
  ],
  useCases: [
    "Students who mark up readings and hand in worksheets.",
    "Small businesses that correct a date or an address on an old quote.",
    "Teachers who write comments and ticks on homework sent as PDF.",
    "Anyone who has to fill in a scanned form that has no fields.",
  ],
  faq: [
    {
      question: "Can I edit the existing text in a PDF?",
      answer:
        "Yes, line by line, with Replace text. The old line is covered and a new one with a similar look is put on top. The text around it doesn't move.",
    },
    {
      question: "Is my PDF uploaded?",
      answer:
        "No. The file is opened, changed and saved by your browser, on your device.",
    },
    {
      question: "Can I undo a mistake?",
      answer:
        "Yes, with the arrows above the page or with Ctrl+Z, or Cmd+Z on a Mac. You can also change or remove anything you added until you close the page.",
    },
    {
      question: "Can I go on editing later?",
      answer:
        "What you added becomes part of the page when you save, so it can't be moved afterwards. Keep your original if you expect more changes.",
    },
    {
      question: "Does it work for Hindi and other scripts?",
      answer:
        "Yes. Letters that the built-in fonts lack are put in as a sharp picture, so they look right everywhere but can't be selected as text.",
    },
    {
      question: "Why does the font look a little different?",
      answer:
        "A PDF often holds only the letters it uses, so its own font can't be used for new words. The tool picks the closest of its three fonts instead.",
    },
  ],
});
