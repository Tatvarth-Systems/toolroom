import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more photos onto the box.",
    "Look at the small previews, which show your own photo, and pick an effect.",
    "Make it finer or coarser, and set how strong it is.",
    "Choose the colors, for the effects that have two.",
    "Download the picture, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "Eight effects and what suits them",
      paragraphs: [
        "An effect works when it goes with the photo. A pencil sketch needs clear edges, so buildings, pets and faces in good light come out well, while a foggy landscape leaves an empty sheet. Pixel art and the retro screen do best with one large subject on a calm background, because everything small disappears.",
        "A bad photo can gain the most. Blur, noise and odd colors no longer matter once a picture is reduced to dots or two colors. Many posters are made from pictures that nobody would hang up as they are.",
      ],
      table: {
        caption: "Which effect for which photo",
        head: ["Effect", "What it does", "Good for"],
        rows: [
          [
            "Pencil sketch",
            "Keeps only the edges, gray or in color",
            "Portraits, houses, pets",
          ],
          ["Cartoon", "Smooth areas and dark outlines", "People, food, toys"],
          ["Halftone", "Dots like in a newspaper", "Posters, shirts"],
          [
            "Duotone",
            "One color for dark, one for light",
            "Covers, event pages",
          ],
          ["Pixel art", "Large squares, few shades", "Avatars, game graphics"],
          ["Retro screen", "Two colors in a fixed pattern", "Icons, stickers"],
          ["Glitch", "Torn bands and shifted colors", "Music, technology"],
          [
            "Dreamy glow",
            "Light parts shine softly",
            "Weddings, evening light",
          ],
        ],
      },
    },
    {
      heading: "Finding the right strength",
      paragraphs: [
        "Begin with the size of the dots, lines or squares. Coarse patterns still read from far away, on a poster or a small phone screen. Fine ones look better in print and from near by. The setting follows the size of the photo, so a small and a large copy of the same picture look alike.",
        "Then try less strength. At 100% the photo is replaced completely. At 40 or 50% the original shines through, which gives a duotone a natural touch and makes a glow believable. Tick Show the original to compare.",
      ],
    },
    {
      heading: "Using the result",
      paragraphs: [
        "With text on top, choose duotone or halftone in calm colors and write on it with [Add Text to Image](/tools/add-text-to-image). To match a brand, take its two main colors, a dark one and a light one. They need enough difference, or the picture turns to mud.",
        "Fine patterns suffer when a file is compressed a lot or shrunk later on. Bring a photo to its final size first, with the [Image Resizer](/tools/image-resizer), and save sketches and dots as PNG.",
      ],
    },
  ],
  useCases: [
    "Making a poster from a photo that isn't sharp enough.",
    "Turning family photos into sketches to print and color in.",
    "Giving all pictures of an event page the same two colors.",
    "Making a pixel avatar for a profile or a game.",
  ],
  faq: [
    {
      question: "How do I turn a photo into a sketch?",
      answer:
        "Drop it. Pencil sketch is already chosen. Raise Softness for broader strokes, tick In color if you want colored pencils, and press Download.",
    },
    {
      question: "Are these effects made with AI?",
      answer:
        "No. Each one is a fixed calculation on the pixels of your photo. Nothing is invented, and the same settings always give the same picture.",
    },
    {
      question: "Can I use several effects together?",
      answer:
        "One at a time. Save the picture, drop it again and choose the next one.",
    },
    {
      question: "Does it work for many photos at once?",
      answer:
        "Yes. All photos get the same effect and settings, and you can save them together as a ZIP.",
    },
    {
      question: "Why does the cartoon look messy?",
      answer:
        "The photo has a lot of fine detail, such as leaves or hair. Raise Smoothness, or switch Outlines off.",
    },
  ],
});
