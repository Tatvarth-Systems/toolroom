import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your pictures onto the box, or paste one.",
    "Choose JPG, PNG, WebP or AVIF under Convert to.",
    "Set the quality, or leave it as suggested.",
    "Save one picture, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "Which format should I take?",
      paragraphs: [
        "Ask who will open the file. For a form, an office program, a print shop or a relative, take JPG: everything opens it. For your own website, WebP does the same job with fewer bytes. For a logo, a drawing or a screenshot with small text, PNG keeps edges clean.",
        "AVIF makes the smallest photos of all, but writing it takes long, and some programs still refuse it. Use it for pictures that many visitors will load, not for a photo you send once.",
      ],
      table: {
        caption: "What each format can do",
        head: ["Format", "See-through parts", "Loses detail", "Opens in"],
        rows: [
          ["JPG", "No", "A little", "Everything"],
          ["PNG", "Yes", "No", "Everything"],
          [
            "WebP",
            "Yes",
            "A little, or none if you choose",
            "Browsers, newer programs",
          ],
          ["AVIF", "Yes", "A little", "Current browsers, few programs"],
        ],
      },
    },
    {
      heading: "What it opens",
      paragraphs: [
        "You can mix formats in one go: JPG, PNG, WebP, AVIF, GIF, BMP, HEIC from an iPhone and TIFF from a scanner. A TIFF with several pages gives one picture for each page. Of a moving GIF or WebP, only the first frame is saved.",
        "The format is read from the content and not from the name, so a file with a wrong ending is still understood. SVG drawings work differently, as they have no pixels. Use [SVG to PNG](/tools/svg-to-png) for those.",
      ],
    },
    {
      heading: "What changes and what stays",
      paragraphs: [
        "Width and height stay the same. Photos lying on their side are saved upright. Hidden details such as the place, the time and the camera are left out of the new file.",
        "Converting can't bring back what an earlier format threw away. A blurry JPG becomes an equally blurry PNG, only larger. So start from the best version you have, and convert once rather than from format to format. If you need several formats, make each of them from the original: switch the target above, and the same pictures are converted again.",
      ],
    },
  ],
  useCases: [
    "Bringing a mixed folder of photos into one format.",
    "Turning old BMP drawings into something that can be sent by email.",
    "Saving a single frame of a GIF as a picture.",
    "Preparing a client's files for a website or a print order.",
  ],
  faq: [
    {
      question: "How many pictures can I convert at once?",
      answer:
        "There is no fixed number. They are converted one after another on your device, so a hundred phone photos simply take longer than ten.",
    },
    {
      question: "Are my pictures sent to a server?",
      answer:
        "No. The converter runs inside the page. For HEIC, the page loads a reader from this site once, but your photo doesn't go anywhere.",
    },
    {
      question: "What happens if a file already has the chosen format?",
      answer:
        "The picture data is copied without compressing it again, and only hidden details are taken out. A photo that has to be turned upright is the exception. To make such a file smaller, use the Image Compressor.",
    },
    {
      question: "Why did my file get larger?",
      answer:
        "PNG stores every pixel, so a photo grows when it goes from JPG to PNG, often several times over. For photos, JPG or WebP is the better target.",
    },
    {
      question: "Can I convert RAW files from a camera?",
      answer:
        "No. RAW files need to be developed first, with the program of the camera maker or a photo editor. Export a JPG or TIFF there.",
    },
  ],
});
