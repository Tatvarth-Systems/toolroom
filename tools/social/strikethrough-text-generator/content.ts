import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the words you want to cross out or underline.",
    "Decide whether the line should run through the spaces as well.",
    "Pick a line: through, slashed, wavy, below, double or above.",
    "Copy the result and paste it where you need it.",
  ],
  sections: [
    {
      heading: "How a line gets into plain text",
      paragraphs: [
        "Unlike bold or cursive letters, crossed-out text keeps your own letters. Behind each one sits an extra, invisible-looking character, called a combining mark, that tells the device to draw a short stroke over the letter before it. Many short strokes in a row form a line. So a word of five letters turns into ten characters, and it works with every alphabet, not only with A to Z.",
        "Since the strokes are drawn one by one, the result depends on the font. In some apps the line is smooth, in others you see small gaps, or a stroke sits a little off centre. If it looks ragged, try the option for spaces, or choose the underline, which most fonts handle better.",
      ],
    },
    {
      heading: "Old price, new price",
      paragraphs: [
        "The most useful case is a sale: `₹̶1̶,̶2̶0̶0̶ ₹899`. Readers understand it at once. Still, don't leave the meaning to the line alone. On a device that can't draw it, both prices look valid, and software that reads aloud usually says the old price as if it still applied. Write `now ₹899` beside it. The [Discount Calculator](/tools/discount-calculator) works out the new price and the saving.",
        "Crossed-out words also make jokes, corrections and finished lists. For a list of tasks, turn off the line through spaces, so that single words stay easy to tell apart.",
      ],
      table: {
        caption: "Built-in ways to cross out text",
        head: ["Place", "What to type"],
        rows: [
          ["WhatsApp", "`~text~`"],
          ["Discord, Reddit, GitHub", "`~~text~~`"],
          ["Google Docs", "Alt+Shift+5, or Cmd+Shift+X on a Mac"],
          ["Word", "Strikethrough button on the Home tab"],
          ["Instagram, X, Facebook posts", "Copy the text from here"],
        ],
      },
    },
    {
      heading: "Underlines have a catch",
      paragraphs: [
        "On the web, an underline means a link. People will tap on underlined words and wonder why nothing happens. Use it for a heading or a title rather than in the middle of a sentence, or choose the double line, which nobody mistakes for a link. Letters that reach below the line, such as g, p and y, are crossed by it.",
        "Do you want to get rid of the lines again, perhaps because someone sent you a crossed-out text? Paste it into the [Fancy Text Remover](/tools/fancy-text-remover), and only the letters remain.",
      ],
    },
  ],
  useCases: [
    "Shops showing an old price next to the new one.",
    "Friends making a joke with a word they pretend to take back.",
    "Teams ticking off tasks in a chat without formatting.",
    "Bio writers underlining a heading.",
  ],
  faq: [
    {
      question: "How do I cross out text on Instagram or Facebook?",
      answer:
        "Type the text here, copy the row called Strikethrough and paste it into your caption, comment or post. These apps have no button for it.",
    },
    {
      question: "Why is the line broken or off centre?",
      answer:
        "Each letter carries its own stroke, and the font decides where it goes. The same text can look smooth in one app and uneven in another.",
    },
    {
      question: "Does it work with numbers and the rupee sign?",
      answer:
        "Yes. The line can go through any visible character, including digits, ₹, $ and letters of Indian scripts.",
    },
    {
      question: "How do I underline text in a post?",
      answer:
        "Pick Underlined or Double underlined and copy it. Keep in mind that readers may take a single underline for a link.",
    },
  ],
});
