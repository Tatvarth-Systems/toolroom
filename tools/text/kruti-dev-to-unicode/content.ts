import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste text typed in Kruti Dev; without the font it looks like `Hkkjr ,d fo'kky ns'k gSA`.",
    "Read the Unicode Hindi on the right and copy it, or download it as a text file.",
    "To go the other way, paste Unicode Hindi; Detect switches to Unicode to Kruti Dev on its own.",
    "Paste Kruti Dev output into Word or another app and set the font to Kruti Dev 010 to see Hindi.",
  ],
  sections: [
    {
      heading: "Why Kruti Dev text turns into gibberish",
      paragraphs: [
        "Kruti Dev is a font, not a way of writing Hindi. It draws Devanagari shapes in the slots of ordinary English keys, so the letter `d` is shown as क and `Hkkjr` as भारत. That worked in Word and PageMaker on one computer, and many government offices, typing exams and DTP shops still use it. But the file itself only holds English letters, so the moment the text is opened on a phone, pasted into WhatsApp, emailed or put on a website without the font, it turns into strings like `Hkkjr`.",
        "Unicode stores the real Hindi letters, so it shows correctly on every device, can be searched by Google, read by screen readers and typed with any Hindi keyboard. Fonts such as Mangal, Nirmala UI and Noto Sans Devanagari are Unicode fonts. Converting Kruti Dev to Unicode is the step that makes old Hindi documents usable online.",
      ],
      table: {
        caption: "What conversion does",
        head: ["Kruti Dev keys", "Unicode Hindi"],
        rows: [
          ["`Hkkjr`", "भारत"],
          ["`fgUnh`", "हिन्दी"],
          ["`dk;Z`", "कार्य"],
          ["`iz/kkuea=h`", "प्रधानमंत्री"],
          ["`{ks=`", "क्षेत्र"],
        ],
      },
    },
    {
      heading: "The tricky parts it handles",
      paragraphs: [
        "A key-for-key swap isn't enough, because Kruti Dev is typed in the order the shapes appear on screen, not the order of the sounds. The short i sign ि is typed before its letter, as in `fgUnh`, but stored after it in Unicode. The reph, the र् drawn above a letter in कार्य, is typed after the syllable it sits on. Half letters, conjuncts such as क्ष, त्र, ज्ञ and श्र, the ्र in प्र and ग्र, nukta letters such as ड़ and the Devanagari digits all have their own codes. The converter reorders all of these, and the same rules run in reverse for Unicode to Kruti Dev.",
        "Kruti Dev has more than one key for some shapes, for example `ç`, `Á` and `iz` can all mean प्र, and all of them are read. When writing Kruti Dev, the most common form is used. Quotes, brackets, the danda and dashes are mapped too, since in Kruti Dev those keys show letters.",
      ],
    },
    {
      heading: "Before you paste the result",
      paragraphs: [
        "Unicode to Kruti Dev output only looks right in the Kruti Dev 010 font, so paste it, select it and choose that font. English words can't be kept in Kruti Dev text, because the font turns every English letter into a Hindi one; the summary warns you if there are any. Check names and rare conjuncts after converting, since old documents sometimes use custom keys. To count words in the converted Hindi, use the [Word Counter](/tools/word-counter); to see exactly which Unicode characters a word contains, use the [Unicode Inspector](/tools/unicode-inspector). Everything runs in your browser and the text stays on your device.",
      ],
    },
  ],
  useCases: [
    "Moving old Hindi documents typed in Kruti Dev onto a website, blog or WhatsApp.",
    "Preparing text for a Hindi typing test or office work that still needs Kruti Dev.",
    "Making Kruti Dev text searchable and readable on phones and by screen readers.",
    "Fixing gibberish like Hkkjr in a file opened on a computer without the font.",
  ],
  faq: [
    {
      question: "Is Kruti Dev the same as Unicode Hindi?",
      answer:
        "No. Kruti Dev stores English letters and relies on the font to draw Hindi, so it breaks without the font. Unicode stores real Devanagari and works on every device and website.",
    },
    {
      question: "Can I convert Kruti Dev to Mangal?",
      answer:
        "Yes. Mangal is a Unicode font, so convert Kruti Dev to Unicode here, paste the result into Word and choose Mangal, Nirmala UI or any other Hindi Unicode font.",
    },
    {
      question: "Why do English words turn into Hindi in Kruti Dev?",
      answer:
        "Kruti Dev uses the English keys for Hindi letters, so there is no way to show English in that font. Keep English words in a separate font such as Times New Roman.",
    },
    {
      question: "Does it work for Kruti Dev 010 and other versions?",
      answer:
        "It is built on the Kruti Dev 010 layout, which most Kruti Dev fonts share. Fonts with their own key layout, such as Chanakya or Shree Lipi, need a different converter.",
    },
  ],
});
