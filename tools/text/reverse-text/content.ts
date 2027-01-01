import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste your text.",
    "Choose what to reverse: characters, the order of words, the order of lines, or the letters inside each word.",
    "For characters, untick Keep line order to reverse the whole text from the last character to the first.",
    "Copy or download the result. The line under it says if your text is a palindrome.",
  ],
  sections: [
    {
      heading: "Four ways to reverse text",
      paragraphs: [
        "Characters writes each line backwards, so `Hello` becomes `olleH`, which is what most people mean by backwards text: puzzles, secret notes, games and checking how a word reads in reverse. Untick Keep line order to reverse the entire text, so the last line also comes first. Word order keeps every word intact but reverses their order on each line, turning `one two three` into `three two one`.",
        "Line order is the most practical of the four. It flips a list or a file upside down, so the last line becomes the first, which is handy for chat exports, logs and timelines that list the newest entry last when you want it first. Letters in each word reverses each word in place and leaves punctuation and spacing where they were, so `Hello, world!` becomes `olleH, dlrow!`.",
      ],
      table: {
        caption: "The line Hello, big world! reversed four ways",
        head: ["Reverse", "Result"],
        rows: [
          ["Characters", "`!dlrow gib ,olleH`"],
          ["Word order", "`world! big Hello,`"],
          ["Letters in each word", "`olleH, gib dlrow!`"],
          ["Line order", "Same line; only the order of lines changes"],
        ],
      },
    },
    {
      heading: "Emoji and Indian scripts stay readable",
      paragraphs: [
        "Many reverse-text tools reverse the single codes a text is stored in, which breaks anything made of more than one: a thumbs-up with a skin tone splits into a yellow thumb and a colour square, a flag turns into two letters, and in Hindi, Marathi or Tamil the vowel signs come loose from their letters and attach to the wrong ones. This tool reverses characters as you see them, so every emoji, flag and letter with its vowel sign moves as one piece.",
        "Line endings are kept, and a text from Windows keeps its Windows line breaks, so you can reverse a file and save it without other changes. To put lines in alphabetical or numeric order instead of simply flipping them, use [Sort Lines](/tools/sort-lines), which also has a Reverse current order option alongside its sorts.",
      ],
    },
    {
      heading: "Palindrome check",
      paragraphs: [
        "A palindrome reads the same forwards and backwards, like `Malayalam`, `racecar` or `Never odd or even`. Whenever the letters and digits of your whole text form a palindrome, ignoring capitals, spaces and punctuation, the line under the result says so. It works for words, sentences and numbers, and in any script, which makes it a quick check for word puzzles, classroom exercises and coding practice, where reversing a string is a classic first problem.",
      ],
    },
  ],
  useCases: [
    "Flipping a chat export or log so the newest messages come first.",
    "Making backwards text for puzzles, escape rooms and games.",
    "Checking words and sentences for palindromes in class.",
    "Testing how an app handles reversed or right-to-left text.",
  ],
  faq: [
    {
      question: "How do I write text backwards?",
      answer:
        "Type or paste your text with Characters selected. Each line is written backwards. Untick Keep line order to reverse the whole text, including the order of the lines.",
    },
    {
      question: "How do I reverse the order of lines?",
      answer:
        "Choose Line order. The last line becomes the first and the first becomes the last, and each line is left exactly as it was.",
    },
    {
      question: "Why don't emoji break when reversed?",
      answer:
        "The tool reverses whole characters as you see them, not the codes they are made of, so emoji with skin tones, flags and Indian-script letters stay intact.",
    },
    {
      question: "How does the palindrome check work?",
      answer:
        "It compares the letters and digits of your text forwards and backwards, ignoring case, spaces and punctuation. It needs at least three letters or digits.",
    },
  ],
});
