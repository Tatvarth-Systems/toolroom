import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a name, booking reference, vehicle number or email address.",
    "Read the large cards aloud one by one, or copy the spelling as a line or one character per line.",
    "Tick Say capital and small for passwords and codes where case matters, or Radio numbers to say Tree and Niner.",
    "To check what someone spelled to you, paste their code words; Detect reads them back as text.",
  ],
  sections: [
    {
      heading: "Spelling that survives a bad line",
      paragraphs: [
        "On a phone call, B, D, P and V sound almost the same, and so do M and N or F and S. The NATO phonetic alphabet, officially the ICAO spelling alphabet, gives every letter a word that can't be confused with another even on a crackly line or in a noisy office. It is used by airlines, the armed forces, call centres, banks and anyone reading out a PNR, a policy number or an email address.",
        "This tool writes the code word for each letter and keeps the gaps between words, so `PNR X7K2QB` comes out as `Papa November Romeo / X-ray Seven Kilo Two Quebec Bravo`. Symbols are named in plain English, such as `at`, `dot`, `dash` and `underscore`, which is what you need for email addresses and website names. Accented letters are spelled as their plain letter. Letters from other scripts, such as Hindi, are shown as they are, since the alphabet only covers A to Z.",
      ],
      table: {
        caption: "Letters people most often mishear",
        head: ["Letters", "Say"],
        rows: [
          ["B, D, P, V", "Bravo, Delta, Papa, Victor"],
          ["M, N", "Mike, November"],
          ["F, S, X", "Foxtrot, Sierra, X-ray"],
          ["A, J, K", "Alfa, Juliett, Kilo"],
        ],
      },
    },
    {
      heading: "Alfa and Juliett, and numbers on the radio",
      paragraphs: [
        "The official spellings are Alfa and Juliett, chosen so speakers of French and other languages pronounce them correctly; Alpha and Juliet are fine in everyday use, and both are understood when reading back. The chart below the tool shows each word with its stressed syllable in capitals, as in `hoh-TELL` and `pah-PAH`.",
        "Numbers are normally said as ordinary words. Pilots, air traffic control and radio operators use Tree, Fower, Fife and Niner instead of three, four, five and nine, so they can't be mistaken for free, for, fight or a German nein; tick Radio numbers to use them. For passwords, Wi-Fi keys and codes where case matters, Say capital and small puts the case before each letter.",
      ],
    },
    {
      heading: "Reading back what you heard",
      paragraphs: [
        "If someone sends you a message in code words, or you wrote them down during a call, paste them and they are read back as text. Common variants such as Alpha, Juliet, Whisky, Nought and Oh are recognised, and capital and small are honoured. To learn a different signalling system, try the [Morse Code Translator](/tools/morse-code-translator), or let your device read the spelling aloud with [Text to Speech](/tools/text-to-speech).",
      ],
    },
  ],
  useCases: [
    "Reading a PNR, ticket number or order ID to a call centre without repeats.",
    "Spelling an unusual name or email address on a support call.",
    "Giving a Wi-Fi password or licence key over the phone with capitals marked.",
    "Learning the NATO alphabet for aviation, radio, security or customer support work.",
  ],
  faq: [
    {
      question: "Is it Alpha or Alfa, Juliet or Juliett?",
      answer:
        "ICAO and NATO officially spell them Alfa and Juliett so they are said the same way in every language. Alpha and Juliet are common and understood; this tool writes the official spelling and reads both.",
    },
    {
      question: "How do I spell an email address phonetically?",
      answer:
        "Spell each letter with its code word and name the symbols: at for @, dot for a full stop, dash for a hyphen and underscore for _. Type the address here and read the cards in order.",
    },
    {
      question: "Why do pilots say Niner and Tree?",
      answer:
        "Nine can be confused with the German nein and five with fire, so radio procedure uses Niner, Fife, Tree and Fower. Ordinary phone calls use normal numbers.",
    },
    {
      question: "Is the NATO alphabet the same as the police alphabet?",
      answer:
        "Most police forces and emergency services now use the same NATO words. Some older or local alphabets differ, such as Adam, Boy, Charles in parts of the United States.",
    },
  ],
});
