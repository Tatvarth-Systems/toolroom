import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more pictures onto the box.",
    "Pick a ready-made border.",
    "Change its width and color, or add an inner line and rounded corners.",
    "With several pictures, click one in the list to see it framed.",
    "Download the picture, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "What a border is good for",
      paragraphs: [
        "A photo with a bright sky has no visible edge on a white page. It seems to run out into nothing. A thin gray or dark line is enough to hold it together, and that is why newspapers have always used one.",
        "A wide border does something else. It gives the picture room, as a mat does behind glass, and turns a snapshot into something to look at. In a feed full of photos that fill the screen, white space around yours makes people stop.",
      ],
    },
    {
      heading: "The border goes around, never over",
      paragraphs: [
        "The picture grows by the width of the border, and nothing of your photo is covered or cut off. A photo of 3000 × 2000 pixels with a border of 5% becomes 3200 × 2200 pixels. The width counts from the shorter side, so a batch of tall and wide photos gets borders that match.",
        "That also changes the shape a little. If a website asks for an exact size, add the border first and bring the result to size with the [Image Resizer](/tools/image-resizer) afterwards.",
      ],
      table: {
        caption: "Settings to start from",
        head: ["For", "Border", "Color"],
        rows: [
          ["Screenshots in a document", "0.4%", "Dark gray"],
          ["Photos on a white page", "0.4 to 1%", "Gray or black"],
          ["Prints to pin on a wall", "5 to 8%", "White"],
          ["Instant photo with a caption", "6%, bottom 16%", "Warm white"],
          ["Gallery look", "9 to 15% with an inner line", "White"],
        ],
      },
    },
    {
      heading: "Colors and corners",
      paragraphs: [
        "White, black and gray suit every photo. If you want a color, take one from the photo itself, perhaps the green of a door or the blue of a scarf. [Image Color Extractor](/tools/image-color-extractor) lists them for you with their codes.",
        "Rounded corners apply to the photo inside of the border, and the border fills the space behind them. For a photo with see-through corners and no border at all, use [Circle Crop](/tools/circle-crop), which also does rounded corners.",
        "Before you print, remember that photo labs often trim a millimetre or two. A very thin border may then come out uneven or disappear on one side. Choose at least 3% for prints.",
      ],
    },
  ],
  useCases: [
    "Making screenshots stand out from a white page in a manual.",
    "Giving holiday photos the look of instant pictures.",
    "Preparing a series of photos for an exhibition or a portfolio.",
    "Adding a white margin before printing, to hold or pin the photo by.",
  ],
  faq: [
    {
      question: "How do I add a white border to a photo?",
      answer:
        "Drop the photo. White is already chosen, so you only set the width with the Border slider and press Download.",
    },
    {
      question: "Can I make the border wider at the bottom only?",
      answer:
        "Yes, with More room at the bottom. Set Border to 0 as well if you want none on the other sides. That leaves a strip on which you can write a caption with [Add Text to Image](/tools/add-text-to-image).",
    },
    {
      question: "Does it work for many photos at once?",
      answer:
        "Yes. All of them get the same border, in the same proportion to their size, and you save them together as a ZIP.",
    },
    {
      question: "Will my photo be cropped?",
      answer:
        "No. The border is added on the outside. Only the rounded corners take away a small piece in each corner, if you turn them on.",
    },
    {
      question: "Can I get a border in my brand color?",
      answer:
        "Yes. Click the color box at the end of the row and enter the code, or use the picker of your device to take the color from the screen where the browser offers that.",
    },
  ],
});
