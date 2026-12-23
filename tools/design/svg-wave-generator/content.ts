import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a ready-made look or press New shape until you like one.",
    "Choose waves, peaks or steps and set the number of layers and hills.",
    "Give the front layer the color of the section that follows.",
    "Copy the SVG or CSS, or save the wave as a picture.",
  ],
  sections: [
    {
      heading: "Making two sections flow together",
      paragraphs: [
        "Straight color blocks stacked on top of each other look like a table. A wave between them makes the page feel like one piece. The trick is the color: the front layer must have exactly the background color of the next section, so that no line can be seen where they meet.",
        "If the wave should sit at the top of a section instead, tick Hang from the top. The front layer then takes the color of the section above.",
      ],
      table: {
        caption: "Settings for typical places",
        head: ["Place", "Layers", "Hills", "Height"],
        rows: [
          ["Below a page header", "3", "1 to 2", "160 to 240px"],
          ["Between two sections", "1", "1 to 2", "60 to 120px"],
          ["Mountains behind a title", "4 to 5", "4 to 6", "240 to 320px"],
          ["City skyline in steps", "3", "8 to 12", "160 to 240px"],
        ],
      },
    },
    {
      heading: "SVG or CSS",
      paragraphs: [
        "The SVG code goes straight into your HTML, at the end of the section. Give it a width of 100% and the height you want, and set `display: block`. Otherwise the browser leaves a small gap below it, as if it were a letter in a line of text.",
        "The CSS version puts the same drawing into the background of the section. It needs no extra HTML, which is handy in website builders. Leave enough space at the bottom of the section, or the text will run into the wave.",
        "Both stay sharp on every screen and weigh very little. The ready-made looks take fewer than a thousand characters each. Six layers with twelve hills need about five thousand.",
      ],
    },
    {
      heading: "Wide screens and phones",
      paragraphs: [
        "The drawing is 1440 units wide and stretches to fit. On a phone, the hills move closer together and look steeper. One or two hills handle that well, while ten become a saw. If it looks too wild, use a lower height for small screens.",
        "The left and the right end always have the same height, so you can also repeat the wave side by side. Set a fixed width in `background-size` and `background-repeat: repeat-x`. For more movement above the wave, add a [mesh gradient](/tools/mesh-gradient-generator) as the background.",
      ],
    },
  ],
  useCases: [
    "Separating the header of a landing page from its content.",
    "Drawing layered mountains for a poster or a game.",
    "Decorating the lower edge of slides and certificates.",
    "Making a calm wallpaper from five or six layers.",
  ],
  faq: [
    {
      question:
        "Why is there a thin line between the wave and the next section?",
      answer:
        "Browsers round sizes to whole screen pixels. Move the wave down by one pixel with margin-bottom: -1px, or overlap the next section by one pixel.",
    },
    {
      question: "Can I edit the wave in Figma or Illustrator?",
      answer:
        "Yes. Save the SVG and open it there. Each layer is a separate shape with its own points and color.",
    },
    {
      question: "Is the background of the PNG see-through?",
      answer:
        "Yes. Only the layers are saved, and the page color of the preview is left out. The wave fills the whole size you choose, so use a flat size such as 1920 × 300 under Other size for a divider.",
    },
    {
      question: "Can I get the same shape again later?",
      answer:
        "Save the SVG to be safe. The shapes follow a fixed order, but it is easier to keep the file than to count how often you pressed the button.",
    },
  ],
});
