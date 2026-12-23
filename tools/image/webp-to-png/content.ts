import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop WebP files such as logos, icons or stickers onto the box.",
    "The gray squares in the small picture show what is see-through.",
    "Tick the option for up to 256 colors if a file is too large.",
    "Download the PNG files, alone or together.",
  ],
  sections: [
    {
      heading: "Transparency stays, down to the soft edge",
      paragraphs: [
        "Both formats store for each pixel how see-through it is, in 256 steps. That includes smooth edges, shadows and glass effects. The PNG takes over these values, so a logo sits as cleanly on a dark page as it did before.",
        "After converting, test it on the background you will use. A rim that was hidden on white can show up on black, and it was then in the WebP file already. Such rims appear when a logo was cut out from a white page. Only the original drawing, or careful work in an editor, gets rid of them.",
      ],
    },
    {
      heading: "Nothing is lost on the way",
      paragraphs: [
        "PNG keeps each pixel of the opened picture as it is. If the WebP was saved with loss, its small faults come along, but no new ones are added. This makes PNG the right stop before editing in a program that doesn't know WebP.",
        "The price is size. A photo in PNG can be ten times as large as in WebP. For photos without see-through parts, [WebP to JPG](/tools/webp-to-jpg) is the more practical way.",
      ],
      table: {
        caption: "PNG or JPG from a WebP?",
        head: ["Your picture", "Take"],
        rows: [
          ["Logo, icon or sticker", "PNG"],
          ["Screenshot or chart", "PNG"],
          ["Product cut out of its background", "PNG"],
          ["Photo without see-through parts", "JPG"],
        ],
      },
    },
    {
      heading: "Stickers, icons and game graphics",
      paragraphs: [
        "Chat stickers are WebP files with 512 × 512 pixels. As PNG, you can place them in a document or change them in any drawing program. A moving sticker becomes a still of its first frame.",
        "For a website icon, go one step further: the [Favicon Generator](/tools/favicon-generator) makes all needed sizes from one PNG. Start with the largest version of the logo you can find, since small icons can be made from a large picture but not the other way round.",
      ],
    },
  ],
  useCases: [
    "Opening a brand's logo in a design program that lacks WebP.",
    "Using a chat sticker in a document or on a printed card.",
    "Handing over graphics to somebody with older software.",
    "Collecting see-through icons for a presentation.",
  ],
  faq: [
    {
      question: "My PNG has a white background. What went wrong?",
      answer:
        "Most likely the WebP had a white background too. Look at the small picture in the list: gray squares mean see-through, plain white means white.",
    },
    {
      question: "Does the option with 256 colors keep transparency?",
      answer:
        "Yes. See-through and half see-through colors are part of the 256. Pictures with many soft shadows can look a little coarser, so compare before you replace the original.",
    },
    {
      question: "Can I convert an animated WebP to a moving file?",
      answer:
        "Not here. A normal PNG holds one picture, so only the first frame is saved, and the list tells you when that happens.",
    },
    {
      question: "Will the PNG have the same dimensions?",
      answer:
        "Yes, to the pixel. If you need another size, convert first and then use the Image Resizer.",
    },
  ],
});
