import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a ready-made texture as a starting point.",
    "Choose one color, or two different ones for a gradient.",
    "Set the strength and fineness of the grain.",
    "Copy the CSS or save a PNG.",
  ],
  sections: [
    {
      heading: "Why designers add noise",
      paragraphs: [
        "Screens are perfectly flat, and large areas in one color can look cheap because of it. A little grain reminds us of paper, film and ink. It also has a practical use: soft gradients often show visible bands, and noise breaks them up.",
        'Good grain is hard to notice. If visitors think "what a nice texture", it is probably too strong. Behind text, stay with a low strength and check that small letters are still crisp.',
      ],
    },
    {
      heading: "How it works without an image",
      paragraphs: [
        "SVG has a filter named `feTurbulence` that makes the browser calculate noise by itself. The tool writes a tile of 256 × 256 pixels with this filter into your CSS. The whole snippet is about 600 characters, while a PNG with the same grain would need a hundred kilobytes or more, because randomness can't be compressed.",
        "The edges of the tile match, so it repeats without a seam. The grain is neutral on average. With soft light or overlay, your colors therefore keep their brightness.",
      ],
      table: {
        caption: "Which blend to choose",
        head: ["Blend", "Effect", "Good for"],
        rows: [
          ["Soft light", "Gentle, keeps colors", "Most backgrounds"],
          ["Overlay", "Stronger contrast", "Bold gradients, posters"],
          ["Multiply", "Only darkens", "Paper on light colors"],
          ["Normal", "Greys the color a little", "Pure black and pure white"],
        ],
      },
    },
    {
      heading: "Things to watch out for",
      paragraphs: [
        "On pure black or white, soft light and overlay do nothing, since there is no room to go lighter or darker. Use Normal there, or move the color slightly towards grey.",
        "Calculating noise takes some work. A header or a card is no problem, but don't put the filter on an area that moves or changes size all the time. In that case, save a PNG tile of 256 × 256 pixels and use that. On sharp phone screens the grain looks finer than on an ordinary monitor, so check both.",
        "Grain goes especially well with a [mesh gradient](/tools/mesh-gradient-generator). Choose Normal, copy only the grain layer and put it on top.",
      ],
    },
  ],
  useCases: [
    "Hiding color bands in a large gradient.",
    "Giving a website header a printed, handmade look.",
    "Making a paper or chalkboard background for slides.",
    "Adding film grain to a poster or album cover.",
  ],
  faq: [
    {
      question: "Does CSS noise work in every browser?",
      answer:
        "The filter and the blend modes work in current versions of Chrome, Edge, Firefox and Safari. The pattern of dots can differ slightly between them, which nobody will notice.",
    },
    {
      question: "How do I put grain on top of a photo?",
      answer:
        "Add your photo as another layer at the end of background-image, after the url with the grain, and remove the gradient if there is one. For the blend mode, write two values, such as `background-blend-mode: soft-light, normal`. The first one is for the grain, the second one keeps the photo as it is.",
    },
    {
      question: "Why is my PNG so large?",
      answer:
        "Noise is random, and PNG can only shrink repetition. Use the CSS on websites. For slides or documents you can convert the picture to JPG, which hides its losses well in grain.",
    },
    {
      question: "What does colored grain do?",
      answer:
        "It gives red, green and blue their own random pattern, like the grain of color film or the noise of a camera at night. Plain grain only makes spots lighter and darker.",
    },
  ],
});
