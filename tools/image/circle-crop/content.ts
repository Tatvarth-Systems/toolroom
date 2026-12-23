import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a photo onto the box, choose one, or paste it.",
    "Choose Circle, Rounded square or Rounded corners.",
    "Drag the shape over the part you want, and its corners to resize it.",
    "Add a ring in your color if you like.",
    "Choose a size and press Download.",
  ],
  sections: [
    {
      heading: "Do you need a round file at all?",
      paragraphs: [
        "Every picture file is a rectangle. A round one is a square whose corners are see-through. For profile pictures on social networks you usually don't need that: they ask for a square and round it off themselves. A photo that is already round can even get dark or white corners there. Give those sites a square from the [Image Cropper](/tools/image-cropper).",
        "You do need it wherever the picture is shown as it is: on a slide, in a document, in an email signature, on a website, on a business card or on top of another picture.",
      ],
    },
    {
      heading: "PNG, WebP or JPG",
      paragraphs: [
        "PNG and WebP can store see-through corners. PNG is understood by every program, WebP makes much smaller files and suits websites. JPG can't do it. If you choose it, the corners get a color, so pick the one of the page the picture will be on.",
        "If you see black or white corners somewhere although you saved a PNG, the program or website has turned it into a JPG. The file is fine, and there is nothing you can change about it here.",
      ],
      table: {
        caption: "Which size for what",
        head: ["Used in", "Size"],
        rows: [
          ["Email signature", "128 to 256 pixels"],
          ["Team page on a website", "400 to 512 pixels"],
          ["Slides", "512 to 1024 pixels"],
          ["Print, 3 cm wide", "At least 355 pixels"],
        ],
      },
    },
    {
      heading: "Getting the cut right",
      paragraphs: [
        "For portraits, leave some air above the hair and put the eyes a little above the middle. A circle takes away the corners, so a face that fills a square nicely may touch the edge of a circle. Make the shape about a fifth larger than you first thought.",
        "Logos need more room still. Everything has to fit inside the circle, including the ends of long words. A wide logo becomes tiny that way, and only its symbol may be the better choice.",
        "A ring separates the photo from its background and gives a row of team photos a common look. Two or three percent look fine, more than six look like a badge.",
      ],
    },
  ],
  useCases: [
    "Putting round portraits on a team page or an about slide.",
    "Making a round photo for an email signature or business card.",
    "Giving screenshots rounded corners for a presentation.",
    "Cutting a round logo out of a square picture.",
  ],
  faq: [
    {
      question: "How do I crop a picture into a circle?",
      answer:
        "Drop it here. A circle is already marked, as large as the picture allows. Drag it over the face or logo and press Download.",
    },
    {
      question: "Why does my round picture have a white background?",
      answer:
        "It was saved as JPG, or the program showing it can't deal with see-through parts. Choose PNG here and insert the file itself rather than a screenshot of it.",
    },
    {
      question: "Can I make an oval?",
      answer:
        "Not a true oval. With Rounded corners and full roundness, a rectangle turns into the shape of a pill, with straight sides between two half circles.",
    },
    {
      question: "What does the size setting do?",
      answer:
        "As cropped keeps every pixel you marked. The others scale the result to that length. A small photo doesn't gain detail when you choose a larger size.",
    },
    {
      question: "Can I round the corners without cropping?",
      answer:
        "Yes. Choose Rounded corners. The whole picture is marked then, and only the four corners are cut off, as much as you set with Roundness.",
    },
  ],
});
