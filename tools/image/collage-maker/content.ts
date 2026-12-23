import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop up to 24 photos onto the box.",
    "Choose the shape of the collage, such as a square or a 6 × 4 print.",
    "Click one of the layouts, or press Shuffle for another order.",
    "Drag a photo to move it inside of its place, and click it to zoom in.",
    "Set the gaps, corners and background color, then press Download.",
  ],
  sections: [
    {
      heading: "Start with the number of photos",
      paragraphs: [
        "Layouts are drawn for exactly as many photos as you have added. There are no empty boxes to fill and no photo is left over. Add one more or take one away, and new layouts appear.",
        "Fewer photos make a stronger collage. Three to five leave room for faces, and one of them can be large while the others tell the rest of the story. With nine or more, choose an even grid. It works best when the photos have something in common, such as the same trip, light or color.",
      ],
    },
    {
      heading: "Get every photo to sit right",
      paragraphs: [
        "A place in a collage rarely has the shape of the photo, so something at the edges is hidden. The middle is shown at first, which cuts off heads in portraits more often than you would like. Drag the photo until the face is where it belongs. With the keyboard, move to a photo and use the arrow keys.",
        "Click a photo and a zoom slider appears below, which helps when somebody stands far away. If a photo is in the wrong place altogether, swap it with the next, or drag the small pictures further down into another order.",
      ],
    },
    {
      heading: "Sizes for screens and for paper",
      paragraphs: [
        "2160 pixels on the longest side is plenty for any social network. For a print, take 3600 pixels: on a 6 × 4 inch photo that is 600 dots per inch, and a sheet of A4 still gets about 300.",
        "Labs often trim the edges by a millimetre or two. Leave some space around the photos for prints, so that a narrow border doesn't end up uneven. To write a date or a greeting on the finished collage, open it in [Add Text to Image](/tools/add-text-to-image).",
      ],
      table: {
        caption: "Which shape for what",
        head: ["Shape", "Good for"],
        rows: [
          ["1:1", "Posts, profile pages and album covers"],
          ["4:5", "Portrait posts that fill more of the screen"],
          ["9:16", "Stories and phone wallpapers"],
          ["3:2 or 2:3", "Photo prints of 6 × 4 inches"],
          ["A4", "Printing at home, posters for a class"],
        ],
      },
    },
  ],
  useCases: [
    "Making a birthday or anniversary picture for the family group.",
    "Showing a product from several sides in one post.",
    "Printing several small photos on one 6 × 4 inch print.",
    "Putting the highlights of a school event on one page.",
  ],
  faq: [
    {
      question: "Is there a watermark on the collage?",
      answer:
        "No. You also need no account, and the photos stay on your device.",
    },
    {
      question: "How do I put several photos on one print?",
      answer:
        "Choose 3:2 or 2:3 as the shape and 3600 pixels as the longest side. Save the collage and have it printed as a normal 6 × 4 inch photo.",
    },
    {
      question: "Can photos be shown without cutting anything off?",
      answer:
        "Not in a collage, since every place is filled. To bring a single photo to a shape without losing its edges, use [Fit Image Without Cropping](/tools/fit-image-without-cropping).",
    },
    {
      question: "Can I have a collage without gaps?",
      answer: "Yes. Set Space between and Space around to 0.",
    },
    {
      question: "Is my collage kept if I close the page?",
      answer:
        "No. Nothing is stored, so download it before you leave. Layout and settings can't be opened again later.",
    },
  ],
});
