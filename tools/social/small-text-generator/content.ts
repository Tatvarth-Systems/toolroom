import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type your text in normal letters.",
    "Choose small capitals, raised letters or lowered letters.",
    "Read the note below a row to see which letters have no small form.",
    "Copy the row and paste it.",
  ],
  sections: [
    {
      heading: "Three kinds of small",
      paragraphs: [
        "Small capitals have the shape of capitals and the height of small letters: `sᴀʟᴇ`. Raised letters float at the top of the line like the `th` in 5ᵗʰ. Lowered letters sit at the bottom, like the 2 in H₂O. None of them is a smaller font size. They are separate characters, which is why they stay small in a bio or a chat that offers no sizes.",
        "They came into Unicode for different reasons. Most small capitals and many raised letters are signs of phonetics, used to write down how words sound. Raised and lowered digits were added for formulas. Nobody planned a complete tiny alphabet, and so there are gaps.",
      ],
      table: {
        caption: "What exists in each style",
        head: ["Style", "Letters", "Digits"],
        rows: [
          ["Small caps", "All, with x as it is", "Stay normal"],
          ["Raised", "All small ones except q", "All"],
          ["Lowered", "a, e, h to p, r to v and x", "All"],
        ],
      },
    },
    {
      heading: "Exponents, chemistry and footnotes",
      paragraphs: [
        "For real notation this is more than decoration. Copy `m²`, `x³`, `10⁻⁶`, `CO₂` or `H₂SO₄` into an email subject, a file name or a form that has no formatting, and it reads the way it should. Plus, minus, equals and brackets have raised and lowered forms as well, so `x⁽ⁿ⁺¹⁾` is possible.",
        "In Word or Google Docs, use the buttons for superscript and subscript instead. They keep the normal digits, so searching and copying work, and the size matches the font. A program that calculates won't understand raised digits: `10²` pasted into a spreadsheet is text, not a hundred.",
      ],
    },
    {
      heading: "Tiny text in a bio",
      paragraphs: [
        "Small capitals are the most readable of the three and look calm next to normal text. They suit a tagline or the name of a place. Raised text is popular as a whisper after a sentence, ˡⁱᵏᵉ ᵗʰⁱˢ, and hard to read for anyone with weak eyesight, so don't hide conditions or prices in it. If your advertising needs small print, write it in normal letters.",
        "In lowered text, a third of the small letters and all capitals are missing, and words come out as a mix of sizes. The note under the row lists the letters concerned, so you can choose another word. Screen readers treat all of these letters poorly. To switch a whole text to normal capitals, use the [Case Converter](/tools/case-converter). To find out what a strange small letter is, paste it into the [Unicode Inspector](/tools/unicode-inspector).",
      ],
    },
  ],
  useCases: [
    "Students typing formulas in a chat with classmates.",
    "Shops writing a calm tagline in small capitals.",
    "Teachers adding footnote numbers to plain text.",
    "Creators adding a whispered aside to a caption.",
  ],
  faq: [
    {
      question: "How do I type a small 2, as in m²?",
      answer:
        "Type 2 in the box and copy it from the raised row, or type m2 and take only the digit. On many phones you can also hold the 2 key to get ².",
    },
    {
      question: "Why is there no small q?",
      answer:
        "A raised q was added to Unicode only recently, and few devices can show it yet. The generator leaves the normal q instead of a box that nobody can read.",
    },
    {
      question: "Why do some letters stay large in subscript?",
      answer:
        "Unicode long had lowered forms for only 17 small letters. In 2026 it added w, y and z, but few fonts can show them yet, so they stay in normal size here. For b, c, d, f, g and q there is none.",
    },
    {
      question: "Is small text good for terms and conditions?",
      answer:
        "No. It is hard to read, is skipped by many screen readers, and rules on advertising often ask for legible terms. Use normal letters.",
    },
  ],
});
