import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Set how high the box should float above the page.",
    "Adjust the strength and color until the shadow suits your design.",
    "Switch to Edit layers, or pick a ready-made look, if you want to control every value.",
    "Copy the CSS and paste it into the rule for your card, button or menu.",
  ],
  sections: [
    {
      heading: "Why one shadow often looks fake",
      paragraphs: [
        "Put a book on a table and look at its shadow. Close to the book it is dark and sharp, further out it gets pale and blurred. A single line of `box-shadow` has the same blur everywhere, so it tends to look like a grey smudge.",
        "The soft shadow in this tool therefore stacks five shadows. Each lies further away and is blurrier than the one before, and together they fade out the way real ones do. You only choose the height, and the tool works out the rest.",
      ],
    },
    {
      heading: "What the numbers mean",
      paragraphs: [
        "A shadow is written as up to four lengths and a color, for example `0 8px 20px -6px rgb(0 0 0 / 22%)`. The order of the lengths is fixed, and only the first two lengths are required.",
        "Spread is the most useful value that people skip. A negative spread makes the shadow smaller than the box, so it peeks out at the bottom only. A spread of 1 pixel without any blur draws a fine line around the box that takes up no space in the layout.",
      ],
      table: {
        caption: "The parts of a box shadow",
        head: ["Part", "In the example", "Effect"],
        rows: [
          ["Left or right", "0", "Positive numbers move it to the right"],
          ["Up or down", "8px", "Positive numbers move it down"],
          ["Blur", "20px", "0 gives a sharp edge"],
          ["Spread", "-6px", "Grows or shrinks the shadow"],
          ["Color", "rgb(0 0 0 / 22%)", "Low opacity looks more natural"],
          ["inset", "not used", "Puts the shadow inside the box"],
        ],
      },
    },
    {
      heading: "Making shadows fit together",
      paragraphs: [
        "Light comes from one place, so let all shadows on a page fall in the same direction. Use two or three heights at most: a low one for cards, a medium one for menus and a high one for dialogs. The higher something floats, the more it asks for attention.",
        "Pure black looks harsh on colored pages. A very dark version of the page color blends in better, and you can find one with the [Color Scale Generator](/tools/color-scale-generator). On dark pages shadows are hardly visible, so make raised boxes slightly lighter there instead.",
      ],
    },
  ],
  useCases: [
    "Lifting cards, menus and dialogs off the page.",
    "Showing that a button can be pressed or a card can be dragged.",
    "Making an input field look slightly sunken.",
    "Giving a sign or a badge a colored glow.",
  ],
  faq: [
    {
      question: "Why is my shadow cut off?",
      answer:
        "Usually a parent element has overflow: hidden. Shadows are drawn outside the box, so the parent clips them. Give the parent some padding or remove the overflow rule.",
    },
    {
      question: "How do I put a shadow around a PNG or an icon?",
      answer:
        "Use filter: drop-shadow() instead. It follows the visible shape, while box-shadow always follows the rectangle. It takes the same values except spread and inset.",
    },
    {
      question: "Do box shadows slow a page down?",
      answer:
        "Not when they stand still. Animating a large blurred shadow is costly, because it is drawn again for every frame. Fade in a second element that already has the larger shadow instead.",
    },
    {
      question: "Which layer lies on top?",
      answer:
        "The first one in the list. If two layers have different colors and overlap, the first covers the second, which you can change with Move up.",
    },
  ],
});
