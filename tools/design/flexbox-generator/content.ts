import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick the layout that comes closest to yours.",
    "Set the direction, the alignment and the gap.",
    "Click an item to change its size, position or text.",
    "Make the preview narrower to test it, then copy the code.",
  ],
  sections: [
    {
      heading: "Two axes explain everything",
      paragraphs: [
        "A flex container lines up its children along a main axis. In a row, that is from left to right, in a column from top to bottom. `justify-content` always works along this axis, `align-items` always across it. If you change the direction, both turn with it. That is the reason why the same property sometimes moves things sideways and sometimes up and down.",
        "The labels on this page follow the direction you choose, and the CSS name is written below each field.",
      ],
      table: {
        caption: "Which property does what",
        head: ["You want to", "Property", "On"],
        rows: [
          ["Spread items along the row", "justify-content", "Container"],
          ["Line items up across the row", "align-items", "Container"],
          ["Start a new line when it gets tight", "flex-wrap", "Container"],
          ["Let one item take the free space", "flex", "Item"],
          ["Push one item to the end", "margin: auto on one side", "Item"],
        ],
      },
    },
    {
      heading: "Grow, shrink and basis",
      paragraphs: [
        "Every item starts at its basis. If space is left over, the items share it according to their grow value. If there isn't enough, they give way according to their shrink value. With `flex: 1 1 200px`, an item starts at 200 pixels, may grow and may shrink.",
        "One detail trips up many people. With `flex: 1 1 auto`, only the free space is shared, so an item with more text stays wider. For columns of equal width, the basis must be 0. The preset Equal columns does exactly that.",
      ],
    },
    {
      heading: "When things don't move",
      paragraphs: [
        "If centering from top to bottom has no effect, the container is usually just as tall as its content. There is no free space to center in. Give it a height, as in the preset Exact center.",
        "If text pushes out of an item, it is because items never get narrower than their longest word. Add `min-width: 0` to the item. And if you find yourself wrapping rows into columns into rows, a [CSS grid](/tools/css-grid-generator) will be simpler.",
      ],
    },
  ],
  useCases: [
    "Centering a box on the page, in both directions.",
    "Building a navigation bar with the cart on the right.",
    "Keeping buttons at the bottom of cards of different length.",
    "Placing a sidebar beside the content and below it on phones.",
  ],
  faq: [
    {
      question: "How do I center a div?",
      answer:
        "Make its parent a flex container with justify-content: center and align-items: center, and give the parent a height. The preset Exact center contains the full code.",
    },
    {
      question: "Should I use gap or margins?",
      answer:
        "Gap. It only appears between items, so there is no leftover space at the edges, and it works for wrapped lines as well. All current browsers support it.",
    },
    {
      question: "Is it fine to change the order?",
      answer:
        "With care. Only the look changes. Screen readers and the Tab key still follow the HTML, so people using a keyboard would jump around. Change the HTML instead whenever you can.",
    },
    {
      question: "Why is some CSS missing from the code?",
      answer:
        "Values that are the default anyway are left out. A row that starts on the left needs nothing but display: flex.",
    },
  ],
});
