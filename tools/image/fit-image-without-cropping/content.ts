import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more pictures onto the box.",
    "Choose a shape, or enter your own width and height.",
    "Pick what fills the space: a blurred copy, a matching color or one color.",
    "Add space on all sides or round the corners if you like.",
    "Download the picture, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "When cropping takes too much",
      paragraphs: [
        "Apps and shops ask for squares, but cameras don't take them. Turn a group photo into a square by cropping and the people at the sides are gone. The same happens to a poster with text up to its edges, or to a tall bottle in a product photo.",
        "This tool goes the other way. The photo stays whole and the canvas around it grows until the shape is right. A photo of 3000 × 2000 pixels becomes a square of 3000 × 3000, with 500 pixels of filling above and below.",
      ],
    },
    {
      heading: "Three ways to fill the space",
      paragraphs: [
        "The blurred copy is what you know from the news when a phone video is shown on TV. Its colors always match, because they come from the photo itself. Darken it a little if the edge of the photo is hard to make out.",
        "Matching color takes the average along the edges of the photo. With a studio shot on a plain backdrop, the photo often seems to continue into the space. White is what many shops and marketplaces want for product photos. For your brand color, enter its code.",
      ],
      table: {
        caption: "What to choose for which photo",
        head: ["Photo", "Filling", "Extra"],
        rows: [
          [
            "Holiday or party photo for a story",
            "Blurred photo",
            "Darken by 10 to 30%",
          ],
          [
            "Product on a plain background",
            "Matching color",
            "Space on all sides 5%",
          ],
          ["Product for a marketplace", "White", "As the shop asks"],
          ["Poster or quote", "One color", "None"],
        ],
      },
    },
    {
      heading: "Size and quality",
      paragraphs: [
        "Left at As large as needed, the photo itself isn't scaled and only gains space around it. Only a result of more than 60 million pixels is made smaller. Many apps shrink pictures on upload anyway, so a smaller file looks the same there. The number is the longer side: 1080 pixels suit a square, and 1920 an upright picture. Small photos are enlarged to reach the number you choose, which makes them softer.",
        "With several files, every photo gets the same shape, whatever it looked like before. That makes a shop page or a catalog look tidy at once. If the edges can go after all, [Image Cropper](/tools/image-cropper) cuts to the same shapes, and you decide which part stays.",
      ],
    },
  ],
  useCases: [
    "Posting a wide group photo as a square with everyone in it.",
    "Turning a landscape photo into a full-screen story.",
    "Bringing all product photos of a shop to one shape.",
    "Preparing a link preview of 1200 × 630 pixels from an upright photo.",
  ],
  faq: [
    {
      question: "How do I make a picture square without cropping it?",
      answer:
        "Drop it here. 1:1 is already chosen, and the space is filled with a blurred copy of the photo. Press Download and you are done.",
    },
    {
      question: "Can I get white bars instead of the blur?",
      answer: "Yes. Choose One color, which starts with white.",
    },
    {
      question: "Is my photo stretched?",
      answer:
        "No, its proportions stay as they are. Only the space around it is new.",
    },
    {
      question: "Can the background be see-through?",
      answer: "Not with this tool, because the space is always filled.",
    },
    {
      question: "Can AI continue the scene into the space?",
      answer:
        "No. Tools that do this invent what isn't there. Here the filling is made only from the colors of your own photo or one that you choose.",
    },
  ],
});
