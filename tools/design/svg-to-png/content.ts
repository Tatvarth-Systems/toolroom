import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop an SVG file on the box, or paste its code.",
    "Type a width or a height. The other side follows.",
    "Choose PNG for a see-through background, or fill it with a color.",
    "Save one picture, or a ZIP with three sizes for sharper screens.",
  ],
  sections: [
    {
      heading: "Why the size matters now, and not later",
      paragraphs: [
        "An SVG describes shapes, so it is sharp at any size. A PNG is made of pixels, and its size is fixed the moment you save it. If you enlarge it afterwards, it gets blurred. So decide first where the picture will be used, and save it for that.",
        "The converter doesn't blow up a small picture. It redraws the shapes at the size you ask for, so an icon of 24 pixels is just as crisp at 2048.",
      ],
      table: {
        caption: "Sizes that work well",
        head: ["Used for", "Width"],
        rows: [
          ["Logo in an email signature", "Twice the width it is shown at"],
          ["Logo on slides", "1024px or more"],
          ["Profile picture", "512px to 1024px"],
          ["Icon in an app", "The ZIP with 1×, 2× and 3×"],
          ["Print", "Width in inches times 300"],
        ],
      },
    },
    {
      heading: "What 1×, 2× and 3× mean",
      paragraphs: [
        "Screens of phones and many laptops pack two or three pixels into the space of one. A picture with exactly as many pixels as its size on the page looks soft there. That is why apps and websites keep several versions. The endings `@2x` and `@3x` are the names that Apple's tools expect, and many others understand them too.",
        "On a website, it is often better to use the SVG itself, since one file covers every screen. The [SVG Optimizer](/tools/svg-optimizer) makes it lighter. PNG is for places that don't accept SVG, such as many email programs and social networks.",
      ],
    },
    {
      heading: "If the picture looks wrong",
      paragraphs: [
        "Text in the wrong font means that the font isn't part of the file. Turn the text into paths in your drawing program and export again. Missing photos are usually links to other files, which browsers don't load inside a picture. Embed them instead.",
        "If the edges are cut off, the drawing is larger than the frame set in the file. Adjust the page to the drawing before you export it.",
        "Shapes in `currentColor` come out black, because that color normally comes from the web page around them. Write a real color into the code first.",
      ],
    },
  ],
  useCases: [
    "Sending a logo to somebody whose program can't open SVG.",
    "Preparing icons for an app in three sizes.",
    "Placing a vector drawing in an email or a presentation.",
    "Making a large picture for print from a small icon.",
  ],
  faq: [
    {
      question: "Does the background stay see-through?",
      answer:
        "Yes, if you save as PNG and leave the background empty. The gray squares in the preview stand for see-through parts and aren't saved. JPG can't be see-through, so it always gets a color.",
    },
    {
      question: "How large can the picture be?",
      answer:
        "Up to 8000 pixels on the longer side. Some phones run out of memory before that. If saving fails, try a smaller size.",
    },
    {
      question: "Why do colors look different in print?",
      answer:
        "The PNG holds screen colors, and printers mix inks. Bright greens and oranges in particular turn out duller. Ask your print shop whether it can take the SVG or a PDF.",
    },
    {
      question: "Do scripts or animations in the SVG run?",
      answer:
        "Scripts don't run. A PNG is a still picture, so an animation is saved as it looks at the start.",
    },
  ],
});
