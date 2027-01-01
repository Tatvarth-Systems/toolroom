import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your pictures onto the box, choose them, or paste a screenshot.",
    "Pick how to measure: pixels, percent, or a print size in cm, mm or inches.",
    "Type a width, a height or both. Leave one side empty to keep the shape.",
    "If you set both sides, choose what happens when the shape differs.",
    "Check the new sizes in the list and press Download.",
  ],
  sections: [
    {
      heading: "Which size do you need?",
      paragraphs: [
        "A phone photo is around 4000 pixels wide. That is right for a poster and far too much for an email or a web page, where a third of it looks the same and loads several times faster. Upload forms are often strict too, and reject a picture that is a few pixels off.",
        "If someone gave you numbers, type them in. If not, the sizes below are a sensible start. Social networks change their layouts now and then, so check their help pages before a large campaign.",
      ],
      table: {
        caption: "Sizes for common jobs",
        head: ["Job", "Width × height in pixels"],
        rows: [
          ["Photo in an email", "1000 wide"],
          ["Photo on a website", "1600 wide"],
          ["Square post", "1080 × 1080"],
          ["Story or reel", "1080 × 1920"],
          ["Preview of a shared link", "1200 × 630"],
          ["Print of 15 × 10 cm at 300 dpi", "1772 × 1181"],
        ],
      },
    },
    {
      heading: "When the new shape doesn't match the old one",
      paragraphs: [
        "A wide photo can't become a square without a decision. Stay inside keeps the whole picture, so one side ends up shorter than you asked. Fill meets both numbers exactly and cuts off equal strips on two sides. Exact size with white edges also meets both numbers but adds borders instead of cutting. Stretch squeezes the picture, which suits textures and hardly anything else.",
        "Fill always keeps the middle. When the important part sits near an edge, mark it by hand with the [Image Cropper](/tools/image-cropper) first.",
      ],
    },
    {
      heading: "Making pictures larger",
      paragraphs: [
        "Shrinking a picture is safe. Enlarging it adds pixels, but no detail that the camera didn't catch, so the result gets softer the further you go. Up to about one and a half times the old size usually looks fine. For that reason small pictures stay as they are unless you tick Enlarge small pictures. Fill and Stretch always reach both numbers, so they enlarge where it is needed.",
        "Print sizes work the same way. There, the picture always reaches the length on paper that you typed. The dots per inch are written into JPG and PNG files, so a print dialog shows the right centimetres. WebP and AVIF files are saved without that note.",
      ],
    },
    {
      heading: "Size on the screen and size on the disk",
      paragraphs: [
        "Dimensions are counted in pixels, file size in kilobytes. Fewer pixels nearly always mean a smaller file, but you can't predict by how much. When a form has a limit such as 50 KB, use [Compress Image to Size](/tools/compress-image-to-size), which works towards that number.",
      ],
    },
  ],
  useCases: [
    "Preparing a folder of product photos for an online shop in one go.",
    "Meeting the exact pixel size that a job or college form asks for.",
    "Shrinking phone photos before they go into an email or a presentation.",
    "Setting a photo to 15 × 10 cm for the print shop.",
  ],
  faq: [
    {
      question: "How do I resize a photo without stretching it?",
      answer:
        "Type only the width or only the height. The other side follows, and the shape stays the same. If you need both numbers exactly, choose Fill or white edges instead of Stretch.",
    },
    {
      question: "Can I resize many pictures at once?",
      answer:
        "Yes. Add as many as you like. The same settings apply to all of them, and you get the results one by one or together in a ZIP file.",
    },
    {
      question: "Does resizing lower the quality?",
      answer:
        "A smaller picture has less detail, but it looks sharp at its new size. JPG and WebP files are also compressed again, which you control with the quality slider. PNG files keep every color.",
    },
    {
      question: "How many pixels are 3.5 × 4.5 cm?",
      answer:
        "That depends on the dots per inch. At 300 dpi it is 413 × 531 pixels, and at 200 dpi 276 × 354. Choose Print size, type the centimetres, and the tool works it out.",
    },
    {
      question: "Are my photos uploaded?",
      answer:
        "No. The browser on your own device does the work. The location and camera details stored inside the photo are left out of the new file as well.",
    },
  ],
});
