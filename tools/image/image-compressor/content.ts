import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more pictures onto the box, or paste one.",
    "Move the Quality slider. Every file is made again by itself.",
    "Drag the line across the picture to compare. Real pixels shows each dot.",
    "If the picture is only for a screen, also limit the longest side.",
    "Download a single file, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "What the quality slider does",
      paragraphs: [
        "JPG and WebP save space by leaving out what eyes barely notice, such as tiny changes of color in a busy area. The slider decides how strict they are. Between 70 and 85, most photos look the same as before at a fraction of the size. Below 50, you start to see blocks in the sky and smudges around letters.",
        "Look at the hard parts: faces, hair, text and smooth skies. Switch to Real pixels and drag the line over them. If you can't tell the sides apart there, nobody else will.",
      ],
    },
    {
      heading: "How PNG files get smaller",
      paragraphs: [
        "PNG has no quality setting, as it stores every pixel exactly. The trick is to use fewer colors. Below 100, this tool picks up to 256 colors that suit your picture and mixes them finely, so screenshots, logos and drawings usually look unchanged. See-through parts stay see-through.",
        "At 100, no color is touched. The file is only packed more tightly, which saves less. For a photo saved as PNG, neither helps as much as switching to JPG or WebP.",
      ],
      table: {
        caption: "Which format for what",
        head: ["Picture", "Good choice"],
        rows: [
          ["Photo for email, forms or print", "JPG"],
          ["Photo on your website", "WebP, or AVIF if you have time"],
          ["Logo, icon or screenshot", "PNG or WebP"],
          ["Picture with see-through parts", "PNG or WebP"],
        ],
      },
    },
    {
      heading: "When a file doesn't get smaller",
      paragraphs: [
        "Pictures from messengers and websites have often been compressed before. Doing it again costs quality and gains nothing. When the new file isn't smaller, the tool keeps your picture as it was and tells you so. Only hidden details such as the place and the camera are taken out.",
        "Pixels matter more than quality. A photo with 4000 pixels across, shown 800 wide on a page, wastes most of its size. Limiting the longest side to 1920 is often the largest saving of all. For exact dimensions, there is the [Image Resizer](/tools/image-resizer).",
      ],
    },
    {
      heading: "The engine behind it",
      paragraphs: [
        "JPG files are written by MozJPEG, WebP by libwebp, AVIF by libaom, and PNG files are packed by OxiPNG. These are the open-source encoders many websites run on their servers. Here they run inside the page, so a 10 MB photo doesn't have to travel anywhere first.",
      ],
    },
  ],
  useCases: [
    "Making a web page load faster by shrinking its photos and screenshots.",
    "Getting twenty holiday photos into one email.",
    "Saving space in a presentation or a document full of pictures.",
    "Checking how low the quality can go before customers would notice.",
  ],
  faq: [
    {
      question: "Which quality should I choose?",
      answer:
        "Start at 75. Go up to 85 for photos that matter, such as a portfolio, and down to 60 for small pictures in a list. The comparison shows whether you went too far.",
    },
    {
      question: "How do I get a photo below 50 KB or 100 KB?",
      answer:
        "Use Compress Image to Size for that. You type the limit, and it finds the best quality and dimensions that stay below it.",
    },
    {
      question: "Is there a limit on files or file size?",
      answer:
        "There is none set by us. Your device does the work, so its memory is the limit. Very large photos may be too much for an older phone.",
    },
    {
      question: "Does compressing remove the location from my photos?",
      answer:
        "Yes. The new file holds only the picture. Place, time, camera model and other hidden details aren't copied.",
    },
    {
      question: "Why is AVIF marked as slow?",
      answer:
        "AVIF makes the smallest photos but needs far more calculation. With a large photo that takes a while, above all on a phone. WebP is much quicker and also clearly smaller than JPG.",
    },
    {
      question: "Can I compress a moving GIF?",
      answer:
        "Not here. Only the first frame would be saved, and the tool warns you when a file is a moving picture.",
    },
  ],
});
