import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop or paste a picture.",
    "Type the top and the bottom text. The letters take the largest size that fits.",
    "For the newer style, put the top text on a white bar above the picture.",
    "Drag a text to move it, or add another one.",
    "Press Download.",
  ],
  sections: [
    {
      heading: "Two styles that everyone reads at once",
      paragraphs: [
        "The classic meme has heavy white letters with a black edge. The text on top sets the scene and the line at the bottom delivers the joke. The edge isn't decoration: it keeps the words readable on snow as well as on a night sky.",
        "The newer style puts a sentence in plain black letters on a white bar and leaves the picture alone. It suits longer texts and pictures whose top is worth seeing. You can combine both and use the bottom text with the bar.",
      ],
      table: {
        caption: "Which style for which joke",
        head: ["You have", "Use"],
        rows: [
          ["A setup and a punchline", "Top and bottom text on the picture"],
          ["A comment such as “me after one meeting”", "White bar on top"],
          ["Labels for people or things", "Add another text, once for each"],
          ["A picture with important parts at the top", "White bar on top"],
        ],
      },
    },
    {
      heading: "Text that fits by itself",
      paragraphs: [
        "Type as much as you want. Lines break between words, and the letters shrink until everything has room. Press Enter where you want a break of your own, because a pause at the right place is half of the joke.",
        "Short is still better. About ten words can be read while scrolling past. If your letters become small, the text is too long rather than the picture too small. Click a text to change its font, color, angle or size by hand, and use Duplicate for labels that should look alike.",
        "The heavy font covers languages written in Latin letters. Greek, Russian, Hindi and other scripts are shown in a font of your device instead, and emoji in the style of your system.",
      ],
    },
    {
      heading: "Before you post it",
      paragraphs: [
        "Pictures belong to someone. With your own photos you are on the safe side, and they are funnier for people who know you. For a company account, a frame from a film can become expensive, so a photo from the office is the better idea.",
        "Think about the person in the picture too, and ask before you make fun of a colleague or a child. If a picture shows more than it should, cut it with the [Image Cropper](/tools/image-cropper) first. For a joke that needs movement, make a [GIF](/tools/gif-maker) from a few pictures.",
      ],
    },
  ],
  useCases: [
    "Making a meme from a photo that only your friends will get.",
    "Opening a presentation or a lesson with a laugh.",
    "Announcing something in the team chat so that people read it.",
    "Labeling people and things in a picture.",
  ],
  faq: [
    {
      question: "Is there a watermark on the meme?",
      answer:
        "No, and there is no account either. The picture is made on your device.",
    },
    {
      question: "Where are the famous meme templates?",
      answer:
        "There are none here, because the rights to most of them belong to someone else. Drop or paste any picture you may use.",
    },
    {
      question: "How do I get the white space above the picture?",
      answer:
        "Choose White bar on top. The top text moves onto the bar, and the slider sets how high it is.",
    },
    {
      question: "Which font is used?",
      answer:
        "Anton, a free font that looks much like Impact, the classic of memes. Click a text to choose another one.",
    },
    {
      question: "Can I move the text?",
      answer:
        "Yes. Drag it with the mouse or a finger, or click it and use the arrow keys. The dot at its corner changes the size.",
    },
  ],
});
