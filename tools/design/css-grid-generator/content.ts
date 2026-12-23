import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Start with a ready-made layout or an empty grid.",
    "Set the size of each column and row, or add more.",
    "Drag over empty cells to make a block, or tap two opposite corners.",
    "Click a block to rename or remove it, then copy the HTML and CSS.",
  ],
  sections: [
    {
      heading: "Grid thinks in two directions",
      paragraphs: [
        "With CSS grid, you describe the layout once, on the container: these columns, these rows. Then you say which cells each part covers. The order in the HTML can stay sensible while the page looks the way you want.",
        "Flexbox works in one direction and lets the content decide. Grid works in two, and the layout decides. Use grid for the page and for tiles, and flexbox for the things inside them, such as a row of buttons. The [Flexbox Generator](/tools/flexbox-generator) covers that part.",
      ],
    },
    {
      heading: "Sizes for columns and rows",
      paragraphs: [
        "The unit `fr` stands for a share of the free space. With `200px 1fr 1fr`, the first column stays at 200 pixels and the other two split the rest. The gaps are taken off beforehand, so nothing overflows as it does with percentages.",
      ],
      table: {
        caption: "Sizes you can type in",
        head: ["Size", "Meaning"],
        rows: [
          ["1fr", "One share of the free space"],
          ["200px or 12rem", "Always this size"],
          ["auto", "As large as the content, may stretch"],
          ["min-content", "As narrow as the longest word allows"],
          ["minmax(200px, 1fr)", "At least 200px, more if there is room"],
        ],
      },
    },
    {
      heading: "Names or line numbers",
      paragraphs: [
        "With names, the CSS contains a small drawing of your layout, made of words in quotes. You can read it months later and rearrange the page by moving words around. A dot stands for an empty cell.",
        "Line numbers are shorter and more flexible in large grids. The lines are counted, not the columns: a block over the first two columns runs from line 1 to line 3. That is why the numbers often look one too high.",
      ],
    },
    {
      heading: "Phones first",
      paragraphs: [
        "A layout with three columns can't work on a phone. The code therefore starts with all blocks below each other and applies your drawing from a width of 40rem, normally 640 pixels. Screen readers and the Tab key follow the HTML, so keep the order there logical.",
        "For product cards or galleries, switch to Row of cards. The browser then works out the number of columns by itself, without any media query. If few cards should fill the row, let them stretch. Otherwise they keep their size, and empty space remains on the right.",
      ],
    },
  ],
  useCases: [
    "Setting up a page with header, sidebar and footer.",
    "Building a dashboard or tiles of different sizes.",
    "Making a product list that adapts to every screen.",
    "Learning how areas and line numbers belong together.",
  ],
  faq: [
    {
      question: "Why does a column get wider than I want?",
      answer:
        "Long words, tables and pictures push 1fr columns open, because their minimum is the size of the content. Write minmax(0, 1fr) instead, and the column stays in its share.",
    },
    {
      question: "Can blocks overlap?",
      answer:
        "In CSS they can, but not with named areas, so this page doesn't allow it. In your own code, give two blocks the same lines and set their order with z-index.",
    },
    {
      question: "What does the option for the height do?",
      answer:
        "It makes the grid at least as tall as the screen. A row of 1fr then takes up the free space, which keeps the footer at the bottom even on short pages.",
    },
    {
      question: "Can I use the code in a website builder?",
      answer:
        "Yes, if it accepts your own HTML and CSS. Paste both parts into a code block and fill the div elements with your content.",
    },
  ],
});
