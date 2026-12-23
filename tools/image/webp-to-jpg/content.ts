import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the WebP pictures you saved onto the box.",
    "Choose a color for see-through parts, or keep white.",
    "Leave the quality at 90, or lower it for smaller files.",
    "Save the JPG files one by one or as a ZIP.",
  ],
  sections: [
    {
      heading: "Why your download ended up as WebP",
      paragraphs: [
        "Websites use WebP because pages load faster with it. When you save a picture, the browser stores just what the site has sent, even if the address ends in .jpg. That is fine for viewing, until you want to put the picture into an older version of Office, a photo book or an online form.",
        "Renaming the file from .webp to .jpg doesn't help. The content stays WebP, and strict programs notice. It has to be converted, which takes a moment here.",
      ],
    },
    {
      heading: "How much quality is lost",
      paragraphs: [
        "Most WebP pictures on the web have been compressed already. JPG compresses a second time, so give it some room: 90 keeps the second loss invisible. Going higher makes the file larger without making the picture better, because the detail isn't there any more.",
        "The JPG will often be larger than the WebP was. That is normal, as JPG is thirty years old and packs less tightly.",
      ],
    },
    {
      heading: "When PNG is the better choice",
      paragraphs: [
        "Logos, stickers and icons in WebP are often see-through. A JPG would put a colored box around them. For these, use [WebP to PNG](/tools/webp-to-png), which keeps the shape cut out.",
        "Moving WebP pictures become a still of the first frame. The tool points this out, so you aren't surprised later.",
      ],
    },
    {
      heading: "Whose picture is it?",
      paragraphs: [
        "Converting a picture doesn't change who owns it. For your own notes, that hardly matters. Before you print it, sell it or publish it on your site, ask the owner or look for a free license. Often the owner can also give you the original in better quality than the website shows.",
      ],
    },
  ],
  useCases: [
    "Placing a saved picture into a school project or a report.",
    "Sending product photos from a shop system to a printer.",
    "Uploading a picture to a site that refuses WebP.",
    "Collecting pictures for a presentation in one common format.",
  ],
  faq: [
    {
      question: "How do I open a WebP file without converting it?",
      answer:
        "Drag it into a browser window. All current browsers show WebP. The photo viewers of current Windows and macOS versions can open it as well.",
    },
    {
      question: "Can I stop websites from giving me WebP?",
      answer:
        "Not reliably. The site decides which format it sends. Some offer a separate download button with the original file, which is the best source if there is one.",
    },
    {
      question: "Does it work with many files?",
      answer:
        "Yes. Drop them all together. Each one keeps its name with the ending .jpg, and two files with the same name are told apart by a number.",
    },
    {
      question: "Why does my JPG have a white box around the logo?",
      answer:
        "The logo was see-through, which JPG doesn't support. Pick the color of your page as the background, or convert to PNG instead.",
    },
  ],
});
