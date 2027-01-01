import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the cipher and whether you want to encode or decode.",
    "Type or paste the text. The result changes as you type.",
    "To solve a Caesar cipher without the shift, choose Decode and look at the top of the list below.",
    "For Vigenère without the key, paste at least 100 letters and press Guess the key.",
  ],
  sections: [
    {
      heading: "The four ciphers",
      paragraphs: [
        "A Caesar cipher moves every letter the same number of places. With a shift of 3, A becomes D and HELLO becomes `KHOOR`. Julius Caesar used it for his letters, according to the Roman writer Suetonius. ROT13 is the same with a shift of 13. As the alphabet has 26 letters, doing it twice gives the text back, which is why it needs no decode button. It is still used online to hide spoilers and puzzle answers.",
        "Atbash turns the alphabet around, so A becomes Z and B becomes Y. It was first used with Hebrew letters and has no key. Vigenère is a Caesar cipher whose shift changes with each letter, following a key word. It held out for centuries and was called the unbreakable cipher.",
      ],
      table: {
        caption: "The word CIPHER in each of them",
        head: ["Cipher", "Key", "Result"],
        rows: [
          ["Caesar", "3", "`FLSKHU`"],
          ["ROT13", "None", "`PVCURE`"],
          ["Atbash", "None", "`XRKSVI`"],
          ["Vigenère", "LEMON", "`NMBVRC`"],
        ],
      },
    },
    {
      heading: "How to tell which cipher you have",
      paragraphs: [
        "Start with Caesar and Decode. There are only 25 possible shifts, and the page tries them all and puts the one that looks most like English first. With only a word or two, the right one may stand further down. If nothing in the list can be read, try Atbash. If that fails too, it may be Vigenère, especially if the puzzle mentions a word that could be a key.",
        "Look at the characters as well. Dots and dashes are [Morse code](/tools/morse-code-translator). A mix of capitals, small letters and digits, perhaps ending in `=`, is Base64, which you can read with the [Base64 decoder](/tools/base64-encoder).",
      ],
    },
    {
      heading: "How a cipher is broken without the key",
      paragraphs: [
        "In English, E is by far the most common letter, followed by T, A and O. A Caesar cipher moves the letters but not how often they appear, so if H is the most common letter in the secret text, the shift is probably 3. The page does the same with all letters at once and also looks for common words.",
        "Vigenère hides this, but only until you know how long the key is. With a key of five letters, every fifth letter was moved by the same amount, so the text falls apart into five Caesar ciphers. Guess the key tries every length up to 12. It needs a text in English and enough letters per key letter, so short puzzles still need you to think.",
      ],
    },
    {
      heading: "Only for fun and learning",
      paragraphs: [
        "None of these ciphers protects anything today. For a message that has to stay private, use [Text Encryption](/tools/text-encryption), which works with a password and AES-256.",
        "Only the letters A to Z are changed. Spaces, digits, punctuation and other scripts such as Devanagari stay as they are.",
      ],
    },
  ],
  useCases: [
    "Solving puzzles, escape rooms, geocaches and capture-the-flag tasks.",
    "Teaching how codes work, and why simple ones fail.",
    "Hiding a spoiler or the answer to a riddle with ROT13.",
    "Checking homework on classical ciphers.",
  ],
  faq: [
    {
      question: "How do I decode a Caesar cipher without the shift?",
      answer:
        "Choose Caesar and Decode, then paste the text. All 25 shifts are shown at once with the most English-looking on top. For very short texts and other languages, read down the list until one makes sense.",
    },
    {
      question: "Why does ROT13 have no decode option?",
      answer:
        "Encoding and decoding are the same step. Moving a letter 13 places twice makes 26, the whole alphabet, so you are back where you began. Atbash works the same way.",
    },
    {
      question: "Why is the guessed Vigenère key wrong?",
      answer:
        "Usually the text is too short, isn't in English, or has a key longer than 12 letters. If parts of the result can be read, the length is right, and you can correct single letters of the key by hand.",
    },
    {
      question: "Can I use a Caesar cipher for passwords or private notes?",
      answer:
        "No. Anybody can try all 25 shifts in a moment, as this page does. Use real encryption with a password instead.",
    },
  ],
});
