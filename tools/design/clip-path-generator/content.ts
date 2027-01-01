import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a ready-made shape, a circle or an ellipse.",
    "Drag the corners, or move them with the arrow keys.",
    "Add or remove corners until the shape is right.",
    "Copy the CSS, or open your own picture and save it cut out as PNG.",
  ],
  sections: [
    {
      heading: "What clip-path does",
      paragraphs: [
        "`clip-path` works like a cookie cutter. Everything inside the shape stays visible, everything outside disappears, whether it is a photo, a colored box or a whole section with text. The element itself keeps its size, so the layout around it doesn't move. Clicks outside the shape go through to whatever lies below.",
        "The corners are written in percent, from the top left. `polygon(50% 0, 100% 100%, 0 100%)` starts in the middle of the top edge, goes to the bottom right and then to the bottom left. That is a triangle. Since the numbers are relative, the shape grows and shrinks with the element.",
      ],
    },
    {
      heading: "Triangles without tricks",
      paragraphs: [
        "For years, CSS triangles were made from an empty box with thick, partly invisible borders. It works, but you can't use a gradient or a picture, and changing the size means doing sums. With `clip-path` you take any box, set its width, height and background, and cut it.",
        "For a triangle with three equal sides, make the box about 1.155 times as wide as it is high, for example 116 by 100 pixels. The four triangle shapes here point up, down, right and left.",
      ],
      table: {
        caption: "Ideas for the ready-made shapes",
        head: ["Shape", "Good for"],
        rows: [
          ["Triangle", "Arrows on menus, corners of cards"],
          ["Slanted end", "The bottom edge of a page header"],
          ["Hexagon", "Team photos in a grid"],
          ["Badge", "Price stickers and seals"],
          ["Speech bubble", "Quotes and reviews"],
        ],
      },
    },
    {
      heading: "Three things that surprise people",
      paragraphs: [
        "Shadows and borders are cut off as well. If you want a shadow, put `filter: drop-shadow()` on an element around the shape. It then follows the new outline.",
        "A circle isn't measured by the width alone. Browsers take the diagonal of the box into account, so 50% only touches the edges if the box is square. The saved PNG follows the same rule.",
        "Curves aren't possible with corners. For soft organic shapes, use the blob mode of the [Border Radius Generator](/tools/border-radius-generator), and for a wavy edge the [SVG Wave Generator](/tools/svg-wave-generator).",
      ],
    },
  ],
  useCases: [
    "Giving the header of a website a slanted lower edge.",
    "Cutting a profile photo into a hexagon or a circle.",
    "Making arrows, ribbons and badges without image files.",
    "Saving a product photo in a star shape for a flyer.",
  ],
  faq: [
    {
      question: "Can I animate the shape?",
      answer:
        "Yes, as long as both shapes are of the same kind: two circles, two ellipses, or two polygons with the same number of corners. Start from one, move its corners here, and use the two results in a transition.",
    },
    {
      question: "How large is the saved PNG?",
      answer:
        "It has the size of the picture you opened, and everything outside the shape is see-through. Very large photos may have been reduced when they were opened, to suit the memory of your device.",
    },
    {
      question: "Is the hidden part of the picture safe from others?",
      answer:
        "Not with CSS. The whole picture is still sent to every visitor, and anyone can open it. If something must stay private, use the saved PNG, which no longer contains the hidden part.",
    },
    {
      question: "Does text flow around the shape?",
      answer:
        "Not by itself. Add float: left and the same polygon as shape-outside to the element, and the text will follow the outline.",
    },
  ],
});
