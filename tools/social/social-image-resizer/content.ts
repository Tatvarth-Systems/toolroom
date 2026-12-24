import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a photo, as large as you have it.",
    "Choose the sizes you need, one by one or as a set, such as all stories.",
    "Press on the most important spot of the photo, for example a face. Every crop moves there.",
    "Press Adjust on a size that needs a crop of its own, or keep the whole photo with blurred edges.",
    "Download all pictures in one ZIP, named by platform and size.",
  ],
  sections: [
    {
      heading: "Why cropping to the middle isn't enough",
      paragraphs: [
        "A group photo is wide, a story is tall, and a LinkedIn cover is a narrow strip. One photo has to survive all of them. Tools that always cut around the middle lose whoever stands at the side. Here you mark the spot that counts once, and each size gets the largest possible part of the photo around it.",
        "Near an edge, the crop stops at the edge, so no empty space appears. The spot is then no longer in the middle, but it is still in the picture.",
      ],
    },
    {
      heading: "When a crop can't work",
      paragraphs: [
        "Some shapes are too far apart. A landscape photo keeps little more than a third of its width in a story. For those cases, press Adjust and keep the whole photo. It then stands complete in the new shape, and the space around it is filled with a blurred copy.",
        "Covers are the other hard case. They are so wide that a portrait leaves only a band across the face. Choose a second photo with calm surroundings for them, or accept the blurred edges.",
      ],
      table: {
        caption: "How much of a 3:2 photo is left",
        head: ["Target", "Shape", "Part that stays"],
        rows: [
          ["Square post", "1:1", "67%"],
          ["Portrait post", "4:5", "53%"],
          ["Story", "9:16", "38%"],
          ["Link preview", "1.9:1", "79%"],
          ["X header", "3:1", "50%"],
        ],
      },
    },
    {
      heading: "What is saved",
      paragraphs: [
        "Each file has exactly the pixels of the chosen size. JPG is saved in high quality and suits photos. PNG keeps the hard edges of logos and screenshots, but gets heavier. Where a platform names a largest file size, such as 2 MB for a profile photo on X, the picture is compressed just enough to stay below it.",
        "Details such as the place and time of the photo aren't carried over into the new files. All sizes come from the [Social Image Size Guide](/tools/social-image-size-guide), which also links to the sources.",
      ],
    },
  ],
  useCases: [
    "Announcing one event on five platforms with a single photo.",
    "Refreshing the covers and profile pictures of a business on the same day.",
    "Turning a product photo into a post, a story and a link preview.",
    "Preparing posts for a client who sends only one picture.",
  ],
  faq: [
    {
      question: "Does the photo lose quality?",
      answer:
        "A little is unavoidable, since each size is a new, smaller picture. Start from the original photo instead of one that was sent through a chat app, which has already been compressed.",
    },
    {
      question: "What if my photo is too small?",
      answer:
        "It is enlarged to the exact size, and a note under the preview says by how much. Up to about one and a half times usually looks fine on a phone. Beyond that, look for a larger original.",
    },
    {
      question: "Can I set my own size?",
      answer:
        "Not here. The [Image Resizer](/tools/image-resizer) takes any width and height.",
    },
    {
      question: "Can I add text or a logo?",
      answer:
        "Add them first with [Add Text to Image](/tools/add-text-to-image), but keep them close together, because every size cuts off something else.",
    },
    {
      question: "Are my photos uploaded?",
      answer:
        "No. They are opened, cropped and saved by your browser, and the ZIP is put together on your device.",
    },
  ],
});
