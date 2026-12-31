import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a word or a few lines.",
    "Look at the four versions: turned, turned in place, mirrored and backwards.",
    "Copy one of them and paste it into a chat or a post.",
    "To read a turned text, paste it into the box and copy the first row.",
  ],
  sections: [
    {
      heading: "How text gets turned",
      paragraphs: [
        "There is no switch that turns letters around. Instead, each letter is replaced by another character that happens to look like it upside down. A `p` turned by half a circle is a `d`, and an `n` is a `u`, so those come from the normal alphabet. For others there are signs from phonetics: `ǝ` for e, `ɥ` for h, `ʇ` for t. Capitals are the hardest part. `∀` comes from logic, and `Ɔ` and `Ǝ` come from African and older alphabets.",
        "The order is reversed as well. If you turn a page upside down, the last word comes first and the bottom line is at the top. The first row does exactly that, so you can turn your phone and read the text normally. `s`, `o`, `x` and `z` look the same both ways and need no change.",
      ],
      table: {
        caption: "The four versions of the word Hello",
        head: ["Version", "Result", "What happens"],
        rows: [
          ["Upside down", "`ollǝH`", "Turned by 180 degrees"],
          [
            "Letters turned, order kept",
            "`Hǝllo`",
            "Each letter turned in its place",
          ],
          ["Mirrored", "`ollɘH`", "As seen in a mirror"],
          ["Backwards", "`olleH`", "Normal letters, reversed"],
        ],
      },
    },
    {
      heading: "Mirrored is something else",
      paragraphs: [
        "People often mix up the two. Text upside down has been rotated, while mirrored text has been flipped from left to right, as on the front of an ambulance, so that drivers can read it in their mirror. In Unicode, fewer letters have a good mirror twin, and some come from Cyrillic, such as `Я` for R and `И` for N. The result is a close resemblance, not a perfect mirror image.",
        "To print a sign that has to be read in a mirror, use a picture instead: write the text on an image and flip it with [Rotate Image](/tools/rotate-image).",
      ],
    },
    {
      heading: "Fun, riddles and one warning",
      paragraphs: [
        "Turned text is made for jokes: a message to friends in Australia, answers printed below a quiz, a puzzle for a class. It slows readers down just enough to be amusing. That is why it doesn't belong in anything people need to understand quickly, and why screen readers can make nothing of it.",
        "Some people use turned letters to slip words past a filter. Moderators know the trick, and such posts get removed like any others. To put words or lines into another order without turning letters, use [Reverse Text](/tools/reverse-text).",
      ],
    },
  ],
  useCases: [
    "Teachers hiding the answers of a quiz below the questions.",
    "Friends sending each other riddles.",
    "Creators making people stop and turn their phones.",
    "Children learning how letters relate to each other.",
  ],
  faq: [
    {
      question: "How do I turn upside-down text back to normal?",
      answer:
        "Paste it into the box. The first row turns it again, which brings back the original. The Fancy Text Remover offers a button for it when it recognizes a turned text.",
    },
    {
      question: "Why do some capitals look odd?",
      answer:
        "Not every capital has a good twin. The generator uses the closest sign that most devices can show, and leaves H, I, N, O, S, X and Z alone because they look the same.",
    },
    {
      question: "Does it work with numbers?",
      answer:
        "Yes. 6 and 9 trade places, 0 and 8 stay the same, and the others use signs that come close.",
    },
    {
      question: "Can I turn Hindi text upside down?",
      answer:
        "No. There are no turned letters for Hindi or other Indian scripts, so only the order would change. Turn a picture of the text instead.",
    },
  ],
});
