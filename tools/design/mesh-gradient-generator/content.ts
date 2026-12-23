import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Start with a ready-made look or press Surprise me.",
    "Drag the numbered spots to where you want each color.",
    "Change the color and size of the selected spot, or add another one.",
    "Copy the CSS, or save a PNG in the size you need.",
  ],
  sections: [
    {
      heading: "What a mesh gradient is",
      paragraphs: [
        "An ordinary gradient runs in one direction. A mesh gradient has several centers of color that melt into each other, a bit like wet watercolor. You see them behind app screens, on event posters and in the default wallpapers of phones and laptops.",
        "In design programs a mesh is a net of points with a color each. CSS has no such thing. The same look comes from stacking a few round gradients, each of which fades out to nothing. That is what this tool writes, so the result is plain CSS without an image file or a script.",
      ],
    },
    {
      heading: "How to get a good one",
      paragraphs: [
        "Fewer colors usually look better. Three to five spots are plenty, and neighbours on the color wheel blend more cleanly than opposites. If you want a surprise, add one small spot in a contrasting color near an edge.",
        "Leave a calm area where the headline goes. Move the strong colors to the corners, then use Darker or Lighter until text stands out. Those two buttons shift all colors together, so the mood stays the same.",
      ],
      table: {
        caption: "What each control changes",
        head: ["Control", "Effect"],
        rows: [
          ["Size of a spot", "How far the color reaches before it fades out"],
          [
            "Order",
            "Spot 1 lies on top, and later ones shine through beside it",
          ],
          ["Background", "Fills every gap, so it sets the overall tone"],
        ],
      },
    },
    {
      heading: "CSS or picture?",
      paragraphs: [
        "On a website, use the CSS. It weighs less than a small icon, stays sharp on every screen and adapts to any shape. The spots are placed in percent, so on a tall phone they move closer together sideways. Check the narrow version before you publish.",
        "For slides, documents and social media, save the PNG. Very soft gradients can show thin stripes on some screens. If you notice any, add a touch of grain with the [Noise Texture Generator](/tools/noise-texture-generator), or go for a simpler [linear gradient](/tools/gradient-generator).",
      ],
    },
  ],
  useCases: [
    "Giving the top of a landing page some color without a stock photo.",
    "Making a calm background for quotes, slides and announcements.",
    "Creating a phone or desktop wallpaper in your own colors.",
    "Filling empty profile covers and playlist pictures.",
  ],
  faq: [
    {
      question: "Does a mesh gradient slow my page down?",
      answer:
        "Not noticeably when it stands still. Browsers draw it once. Animating the spots is a different matter, because the whole area has to be drawn again for every frame.",
    },
    {
      question: "Can I move the spots without a mouse?",
      answer:
        "Yes. Go to a spot with the Tab key and use the arrow keys. On a phone or tablet, drag it with your finger.",
    },
    {
      question: "Can I use the background commercially?",
      answer:
        "Yes, on websites, in apps and in print, without credit. You made it from colors of your choice, and we claim no rights to it.",
    },
    {
      question: "Which size should I save for a phone wallpaper?",
      answer:
        "Choose Phone or story, 1080 × 1920, or enter the exact screen size of your phone under Other size. The numbered handles never appear in the saved picture.",
    },
  ],
});
