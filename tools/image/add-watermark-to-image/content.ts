import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more pictures onto the box.",
    "Type your name, or switch to Logo and choose a picture of it.",
    "Choose One place for a signature or All over for a repeated mark.",
    "Set size, strength, angle and position. The preview shows the result.",
    "Download the picture, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "A signature or a shield?",
      paragraphs: [
        "A small mark in a corner tells people whose work it is. It hardly disturbs the picture, and anybody who likes it can find you. It takes one crop to get rid of it, though. That is fine for photos you want to see shared.",
        "A mark repeated all over the picture is there to make copies useless. Use it for previews that a customer has to approve before paying, or for goods that others like to advertise with your photos. At a strength of 20 to 35% the picture can still be judged while the mark crosses every important part.",
      ],
    },
    {
      heading: "What a watermark can't do",
      paragraphs: [
        "No visible mark is safe from somebody with patience. Image programs can fill in small areas, and newer ones remove whole patterns. A watermark raises the effort and shows that the picture belongs to someone, nothing more. If a photo is valuable, publish a small version and keep the large one. The [Image Resizer](/tools/image-resizer) does that for a whole batch.",
        "Keep your originals without a watermark. Once saved, it is part of the picture and can't be taken out cleanly, not even by you.",
      ],
    },
    {
      heading: "Making it look good",
      paragraphs: [
        "White text with a thin outline can be read on snow as well as on a night sky, so it suits a mixed batch. The outline takes the opposite tone of your color by itself. For logos, use a PNG with a see-through background. A JPG brings its white box along.",
        "Size is measured against the width of each picture. A mark of 30% therefore looks alike on a photo from a phone and on one from a large camera, and you needn't adjust it for each file. On tall pictures, the same setting gives a smaller mark in relation to the height.",
      ],
      table: {
        caption: "Settings to start from",
        head: ["For", "Where", "Width", "Strength"],
        rows: [
          ["Signature", "A corner", "15 to 30%", "60 to 90%"],
          [
            "Draft for a customer",
            "All over, slanted",
            "About 28%",
            "20 to 35%",
          ],
          ["Product photo", "Logo in the middle", "40 to 60%", "About 15%"],
        ],
      },
    },
  ],
  useCases: [
    "Signing photos before they go on a website or into a group.",
    "Sending drafts to a customer who hasn't paid yet.",
    "Marking all pictures of a shop catalog with the logo in one go.",
    "Adding the name of a school or club to event photos.",
  ],
  faq: [
    {
      question: "How do I watermark many photos at once?",
      answer:
        "Drop them all together. Every picture gets the same mark in the same place, and the button saves them as one ZIP. Click a picture in the list to see it large.",
    },
    {
      question: "Can I use my logo?",
      answer:
        "Yes. Switch to Logo and choose the file. PNG and WebP keep their see-through parts. Very large logos are reduced to 900 pixels, which is enough for the usual sizes.",
    },
    {
      question: "Do you add a mark of your own?",
      answer:
        "No. The file contains your picture and your mark, and nothing that points to this website.",
    },
    {
      question: "How do I type the copyright sign?",
      answer:
        "It is already in the text box, so you only replace the name. You can also copy it from here: ©. A line such as © 2026 and your name is the usual form.",
    },
    {
      question: "I want to mark a copy of my ID. Is this the right tool?",
      answer:
        "It works, but [ID Card Watermark](/tools/id-card-watermark) is made for it. It writes the purpose and date across the document so that a copy can't be used for anything else.",
    },
  ],
});
