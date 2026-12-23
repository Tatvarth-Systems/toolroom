import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the pictures of your page onto the box, in any mix of formats.",
    "Start with the quality at 82 and look at the new sizes.",
    "For logos and screenshots, tick Keep every pixel.",
    "Download the ZIP and upload the files to your site.",
  ],
  sections: [
    {
      heading: "What WebP brings to a website",
      paragraphs: [
        "Pictures are the heaviest part of most pages. According to Google, which developed the format, WebP photos are 25 to 34 percent smaller than JPG files of the same quality, and lossless ones 26 percent smaller than PNG. Visitors on a phone notice that, and so do speed tests such as Lighthouse.",
        "It also joins two things that used to be separate: a photo can have see-through parts and still be small. A cut-out product picture that needs 800 KB as PNG often fits into less than 100 KB.",
      ],
    },
    {
      heading: "Quality or every pixel?",
      paragraphs: [
        "For photos, use the slider. Between 75 and 85 is a good range, and 82 is a careful start. For graphics with hard edges, flat colors and small text, tick Keep every pixel. Such files are often even smaller this way, and letters stay crisp.",
        "Don't make WebP files from JPG files that are heavily compressed. You would keep their faults and save little. Go back to the original photo when you can.",
      ],
    },
    {
      heading: "Putting the files on your page",
      paragraphs: [
        "Every current browser shows WebP, so a plain img tag is enough. Current versions of WordPress and most shop systems accept uploads in this format. Keep the JPG or PNG originals in a safe place for print and for later changes, and keep file names short and telling, as search engines read them too.",
        "Converting is half of the work. A picture with 4000 pixels that is shown 800 wide still wastes most of its data. Bring it to the right width with the [Image Resizer](/tools/image-resizer) first, which can save as WebP in the same step.",
      ],
      table: {
        caption: "Sensible widths for the web",
        head: ["Place", "Width in pixels"],
        rows: [
          ["Full-width banner", "1920 to 2560"],
          ["Picture in an article", "1200 to 1600"],
          ["Product in a list", "600 to 800"],
          ["Small preview", "300 to 400"],
        ],
      },
    },
  ],
  useCases: [
    "Speeding up a slow shop or portfolio page.",
    "Following the hint of a speed test to serve modern formats.",
    "Shrinking see-through product pictures that are too heavy as PNG.",
    "Converting the photos of a blog post in one go.",
  ],
  faq: [
    {
      question: "Do all browsers support WebP?",
      answer:
        "All current ones do: Chrome, Edge, Firefox, and Safari on Mac and iPhone. Only very old devices are left out. For email newsletters, stay with JPG and PNG, as some mail programs don't show WebP.",
    },
    {
      question: "Is WebP better than AVIF?",
      answer:
        "AVIF is smaller at the same look, above all for photos. WebP is made much faster and is accepted by more programs. If you want to compare, the Image Converter saves both.",
    },
    {
      question: "Will this improve my search ranking?",
      answer:
        "Not directly. Speed is one of many signals, and smaller pictures help with it. Good content and useful alt texts matter more.",
    },
    {
      question: "Does the lossless option make photos smaller?",
      answer:
        "Compared with PNG, usually yes. Compared with JPG, no: a lossless photo is several times larger. Use the slider for photos.",
    },
  ],
});
