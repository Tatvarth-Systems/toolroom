import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your quotes with an empty line between them. A last line that starts with a dash names the author.",
    "Pick a look, or set the font, colors and background yourself.",
    "Choose the size for the place where you will post.",
    "Add your name or logo, which then appears on every picture.",
    "Download one picture, or all of them in a ZIP.",
  ],
  sections: [
    {
      heading: "A month of posts from one list",
      paragraphs: [
        "Most quote makers handle one text at a time. If you post one every day, that means opening the same page thirty times and hoping that the colors match. Here you paste the whole list. Each quote gets its own picture in the same look, and the files are numbered in the order of your list.",
        "Letters are fitted one by one. A short quote fills the picture with large words, and a long one gets smaller letters and more lines. If a text is so long that people couldn't read it on a phone, the page tells you which picture it is.",
      ],
    },
    {
      heading: "Before you credit somebody",
      paragraphs: [
        "The web is full of famous sentences that nobody famous ever said. Look for the book, speech or letter that a quote comes from. If you only find other quote collections, leave out the name or write that the source is unknown.",
        "Old sayings and texts whose authors died long ago can usually be used freely. Newer texts, song lyrics and poems are often protected, even in short form. Customers should agree before you publish their words with a name, and that includes reviews.",
      ],
      table: {
        caption: "What each line becomes",
        head: ["You write", "It becomes"],
        rows: [
          ["Normal lines", "The quote"],
          ["— Name, as the last line", "The author"],
          ["An empty line", "The start of the next picture"],
          [
            "Quotation marks around the text",
            "Left out, since the picture has a large one",
          ],
        ],
      },
    },
    {
      heading: "Readable for everybody",
      paragraphs: [
        "Dark letters on a light ground, or the other way round, always work. On a photo, darken the background until the words stand out. Handwriting looks personal but tires the eye, so keep it for short lines. Since a picture can't be read aloud by a screen reader, put the quote into the text of the post or into the alternative text as well.",
      ],
    },
  ],
  useCases: [
    "Preparing daily quotes for a whole month.",
    "Showing praise from customers, with their consent.",
    "Sharing lines from a book, a talk or an interview.",
    "Making cards with sayings for a classroom.",
  ],
  faq: [
    {
      question: "How many quotes can I turn into pictures at once?",
      answer: "Up to 40. For more, save the first ones and paste the rest.",
    },
    {
      question: "Can every quote have its own background?",
      answer:
        "Not in one go. All pictures of a list share a look. Make groups of quotes and save them one after another.",
    },
    {
      question: "Can I remove the large quotation mark?",
      answer:
        "Give the accent the same color as the background, and it disappears. The author's name uses the accent too, so do this only for quotes without one.",
    },
    {
      question: "Is there a watermark?",
      answer: "No. Only your own name or logo appears, and only if you add it.",
    },
    {
      question: "Are my texts uploaded?",
      answer: "No. The pictures are made in your browser on your device.",
    },
  ],
});
