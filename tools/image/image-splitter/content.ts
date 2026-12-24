import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a picture onto the box.",
    "Choose Grid or Strips of a height.",
    "Pick a usual grid, or enter how many pieces go across and down.",
    "Choose the shape of each piece and move the marked area where you want it.",
    "Press Download to get all pieces in a ZIP.",
  ],
  sections: [
    {
      heading: "A panorama to swipe through",
      paragraphs: [
        "A wide photo looks tiny in a feed. Cut into three pieces that people swipe through, it fills the screen three times and flows from one slide to the next. Choose 3 × 1 and set each piece to 4:5 or 1:1. The marked area takes the right shape by itself, and all pieces get exactly the same size, so nothing jumps at the seams. The [Carousel Splitter](/tools/carousel-splitter) does this in fewer steps and lets you swipe through the result.",
        "Look at the lines before you save. A face that is split between two slides looks odd. Move the marked area a little until the cut runs through sky, wall or water.",
      ],
    },
    {
      heading: "A large picture across a profile page",
      paragraphs: [
        "Nine posts can form one big picture on a profile. As the newest post goes to the top left, you have to publish the bottom right piece first. Tick Number from the end and the files are numbered in the order of posting, starting with 1.",
        "Networks change how their profile pages crop posts, so check there which shape is shown at the moment. For Instagram, the [Instagram Grid Maker](/tools/instagram-grid-maker) knows the shape and shows a preview. Keep in mind that each later post moves the whole picture on by one place, unless you add three at a time.",
      ],
    },
    {
      heading: "Strips for long pictures",
      paragraphs: [
        "Long screenshots and infographics get shrunk until nobody can read them. Strips of a height cut such a picture from top to bottom into parts that fit a screen or a sheet of paper. The last strip is as high as what is left over.",
        "To print them, split into pieces with the shape of an A4 page and put these into one file with [Images to PDF](/tools/images-to-pdf). For a poster, cut the picture into 2 × 2 or 3 × 3 pieces of that shape, print each on its own sheet and tape them together.",
        "Pieces keep every pixel of the original, as nothing is scaled. A picture of 3000 pixels across gives three pieces of 1000. If they are too small for your purpose, only a larger original helps.",
      ],
      table: {
        caption: "Common ways to split",
        head: ["For", "Pieces", "Shape of each"],
        rows: [
          ["Swipeable panorama", "3 × 1 or more", "4:5 or 1:1"],
          ["Picture on a profile page", "3 × 3", "As the network shows it"],
          ["Poster from A4 sheets", "2 × 2 or 3 × 3", "A4 page"],
          ["Two pages in one scan", "2 × 1", "Whatever comes out"],
        ],
      },
    },
  ],
  useCases: [
    "Turning a landscape photo into a seamless carousel.",
    "Printing a poster on ordinary A4 sheets.",
    "Cutting a long infographic into slides.",
    "Making puzzle pieces or picture cards for a class.",
  ],
  faq: [
    {
      question: "How do I split a picture into 9 equal parts?",
      answer:
        "Drop it, press 3 × 3 and then Download. For squares, set Each piece to 1:1 first.",
    },
    {
      question: "In which order do I post the pieces?",
      answer:
        "For a profile page, start with the last piece. Tick Number from the end, then post the files in the order of their numbers. For a carousel leave it off, because slides are shown from left to right.",
    },
    {
      question: "Do the pieces lose quality?",
      answer:
        "PNG pieces are exact copies of their part. JPG, WebP and AVIF pieces are saved again at a high quality, so any difference is very hard to see.",
    },
    {
      question: "How many pieces are possible?",
      answer:
        "Up to 20 across and 20 down, and no more than 100 pieces at once.",
    },
    {
      question: "Can I put the pieces back together?",
      answer:
        "Yes, a row or a column at a time, with [Combine Images](/tools/combine-images). Keep the original anyway.",
    },
  ],
});
