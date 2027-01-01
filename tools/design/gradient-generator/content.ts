import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick one of the ready-made gradients or press Surprise me.",
    "Choose linear, radial or conic and set the angle or center.",
    "Change, move, add or remove colors.",
    "Copy the CSS, or choose a size and save the gradient as PNG.",
  ],
  sections: [
    {
      heading: "Why some gradients turn grey in the middle",
      paragraphs: [
        "Take a gradient from blue to yellow. In plain CSS, the browser averages the red, green and blue values, and halfway between these two that gives `#808080`, a dull grey. It happens with many pairs from opposite sides of the color wheel.",
        'Current browsers can mix colors in better ways. In OKLab the middle of the same gradient is a soft blue, `#6cabc7`. In OKLCH the gradient travels around the color wheel and passes through a strong turquoise, `#00cfbd`. You can switch between them under "How colors mix" and see the difference at once.',
      ],
      table: {
        caption: "Three ways to mix",
        head: ["Setting", "Looks like", "Use it for"],
        rows: [
          ["Even (OKLab)", "Smooth, natural steps", "Almost everything"],
          [
            "Vivid (OKLCH)",
            "Extra colors in between",
            "Rainbows, bold graphics",
          ],
          ["Classic (sRGB)", "Can turn grey or dark", "Matching an old design"],
        ],
      },
    },
    {
      heading: "Linear, radial or conic",
      paragraphs: [
        "A linear gradient runs in one direction. 0° points up, 90° points right and 180° points down. A radial gradient grows out of a point like the light of a lamp, which works well behind a product. A conic gradient sweeps around a point like the hand of a clock. With the same color at the start and at the end it has no visible seam.",
        "The code has two lines when you use the newer mixing. The first is for older browsers, which skip the second one because they don't understand it. So nobody sees an empty background.",
      ],
    },
    {
      heading: "Tips for text and large areas",
      paragraphs: [
        "Text on a gradient has to be readable everywhere, not just on average. Test it against the lightest and the darkest color with the [Contrast Checker](/tools/contrast-checker). Neighbouring colors are the safest choice for large areas behind content.",
        "On big screens, a gradient between two similar colors can show visible bands. A little grain hides them, and the [Noise Texture Generator](/tools/noise-texture-generator) adds it with a few lines of CSS.",
      ],
    },
  ],
  useCases: [
    "Creating a header, button or card background for a website.",
    "Saving a gradient picture for slides, a story or a phone wallpaper.",
    "Fixing an existing gradient that looks dull in the middle.",
    "Sending an idea to a teammate as a link.",
  ],
  faq: [
    {
      question: "Do all browsers support these gradients?",
      answer:
        "Linear, radial and conic gradients work in every current browser. Mixing in OKLab or OKLCH needs a version from 2023 or later in most of them. Older ones use the first line of the code instead.",
    },
    {
      question: "How do I make a transparent gradient?",
      answer:
        "Copy the CSS and add two digits to a HEX code, such as #0f766e00 for fully see-through. The colors in this tool itself are solid.",
    },
    {
      question: "Can I use the gradient in Figma or Canva?",
      answer:
        "Yes. Save it as PNG in the size you need and place it as an image. If you want to rebuild it there, copy the HEX codes and their positions.",
    },
    {
      question: "Why does the PNG look slightly different in another program?",
      answer:
        "The file holds the same colors as the preview. Some programs convert images to another color profile, which can shift bright shades a little.",
    },
  ],
});
