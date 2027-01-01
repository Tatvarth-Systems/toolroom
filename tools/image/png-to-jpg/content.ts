import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your PNG files onto the box, or paste a screenshot.",
    "If parts are see-through, pick the color to put behind them.",
    "Move the Quality slider if the file should be smaller or finer.",
    "Download the JPG, or a ZIP with all of them.",
  ],
  sections: [
    {
      heading: "What happens to see-through parts",
      paragraphs: [
        "JPG knows no transparency. Every pixel needs a color, and careless converters fill the gaps with black. This one uses white, which suits paper and most websites. If the picture goes onto a colored page or slide, enter that color instead, and the edges will blend in without a pale rim.",
        "Soft shadows and smooth edges are mixed with the color you choose, just as they would look when placed on top of it. If you don't know the final background yet, wait with converting, because the color can't be taken out again.",
      ],
    },
    {
      heading: "When it pays off",
      paragraphs: [
        "A photo saved as PNG is huge, because PNG writes down every pixel exactly. The same photo as JPG often needs a tenth of the space, and you won't see the difference. Email limits and upload forms are the usual reason to switch.",
        "For screenshots with text, line drawings and logos, stay with PNG if you can. JPG leaves a faint haze around sharp letters. If you must have a JPG, set the quality to 95 or more.",
      ],
      table: {
        caption: "Quality for typical pictures",
        head: ["Picture", "Quality"],
        rows: [
          ["Photo for email or a form", "80 to 90"],
          ["Photo for printing", "95"],
          ["Screenshot with small text", "95 to 100"],
          ["Small preview picture", "60 to 75"],
        ],
      },
    },
    {
      heading: "PNG files from phones and design programs",
      paragraphs: [
        "iPhones and many Android phones save screenshots as PNG. Design programs export PNG because nothing gets lost, which is right for passing work on but heavy for everyday use. Keep the PNG as your master copy and hand out the JPG. That way, a later change starts from the clean version and not from one that has been compressed before.",
        "If there is a strict limit, such as 100 KB, moving a slider by hand is tedious. [Compress Image to Size](/tools/compress-image-to-size) takes the limit and does the search for you, also from a PNG.",
      ],
    },
  ],
  useCases: [
    "Uploading a screenshot to a form that takes only JPG.",
    "Shrinking photos that an app exported as PNG.",
    "Giving a transparent product picture a white background for a marketplace.",
    "Placing a logo on a slide with a colored background.",
  ],
  faq: [
    {
      question: "Why is the background white after converting?",
      answer:
        "The PNG was see-through there, and a JPG can't be. Change the color with the field Color behind see-through parts. To keep the transparency, convert to WebP instead.",
    },
    {
      question: "Is JPG the same as JPEG?",
      answer:
        "Yes. The short ending comes from old Windows versions, which allowed only three letters. You can rename one to the other without changing the file.",
    },
    {
      question: "Can I get my PNG back from the JPG?",
      answer:
        "Not exactly. The details that JPG left out and the transparency are gone for good. Keep the original PNG if you may need it again.",
    },
    {
      question: "Does the size in pixels change?",
      answer:
        "No, only the way they are stored. A PNG of 1920 × 1080 becomes a JPG of 1920 × 1080.",
    },
  ],
});
