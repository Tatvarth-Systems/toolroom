import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the color of your page, or one of the samples.",
    "Pick a surface: raised, domed, hollow or pressed.",
    "Set the light, the distance and the strength of the shades.",
    "Tick the visible edge if the shape can be clicked, then copy the CSS.",
  ],
  sections: [
    {
      heading: "How soft shapes are made",
      paragraphs: [
        "Neumorphism, also called soft UI, makes buttons and cards look as if they were pressed out of the page itself. The trick is that shape and page have exactly the same color. Only two shadows separate them: a lighter one towards the light and a darker one on the other side.",
        "Both must belong to the same color family. Plain black and white shadows look dirty on a colored page. This tool changes the lightness in OKLCH, a color model close to human vision, and leaves the hue alone, so clay stays clay and sage stays sage.",
      ],
      table: {
        caption: "The four surfaces",
        head: ["Surface", "Made with", "Reads as"],
        rows: [
          ["Raised", "Two outer shadows", "A card or an idle button"],
          ["Domed", "The same plus a gradient", "A key or a knob"],
          ["Hollow", "The gradient turned around", "A shallow dish"],
          ["Pressed", "Two inner shadows", "An active button or a field"],
        ],
      },
    },
    {
      heading: "Colors that work",
      paragraphs: [
        "The page color needs room on both sides. On pure white, the bright shadow is invisible, because nothing is lighter than white. On black, the dark one disappears. Light, slightly muted colors are the easiest. Dark greys work too, with a lower strength.",
        "Blur of about twice the distance looks natural. Less blur gives a harder, more plastic look. Keep the same light direction for everything on the page, or the illusion breaks at once.",
      ],
    },
    {
      heading: "The weak point: nobody sees the button",
      paragraphs: [
        "Soft shapes are pretty, but the difference between shape and page is tiny. In bright sunlight, on a cheap screen or with poor eyesight, buttons and fields simply vanish. The accessibility guidelines ask for a contrast of at least 3:1 for whatever shows that something is a control.",
        "The option for a visible edge adds a thin line that just reaches this value. It changes the look, but it makes the style usable. Another way is to keep soft shapes for decoration, such as cards and frames, and give real buttons a solid color. Clear labels and icons help as well. The [Color Contrast Grid](/tools/color-contrast-grid) shows which of your colors are strong enough.",
      ],
    },
  ],
  useCases: [
    "Designing a music player, a calculator or a smart home panel.",
    "Making a toggle or a pressed state for a button.",
    "Building calm cards for a dashboard or a portfolio.",
    "Improving an existing soft UI design that is hard to see.",
  ],
  faq: [
    {
      question: "Why doesn't it look right on my page?",
      answer:
        "The background behind the shape probably has another color. Page and shape must match exactly, so copy the color from the first line of the code to the page as well.",
    },
    {
      question: "How do I make a button that can be pressed?",
      answer:
        "Copy the code twice, once as Raised for the button and once as Pressed for its :active state. A short transition on box-shadow won't run between the two, because outer and inner shadows can't blend into each other.",
    },
    {
      question: "Does neumorphism work in dark mode?",
      answer:
        "Yes, with a dark grey instead of black. Try the Slate sample. The bright side should be subtle, or the shape starts to look like it glows.",
    },
    {
      question: "Is neumorphism the same as skeuomorphism?",
      answer:
        "No. Skeuomorphism copies real materials such as leather, wood or metal. Neumorphism only borrows light and shadow and keeps everything else plain.",
    },
  ],
});
