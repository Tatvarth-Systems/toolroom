import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose letters, an emoji or your own picture. SVG files work too.",
    "Set the colors, the shape and the size inside the icon.",
    "Look at the small tab previews, not at the large one.",
    "Save the ZIP and put the files in the top folder of your site.",
    "Paste the HTML into the head of your pages.",
  ],
  sections: [
    {
      heading: "The files you need, and no more",
      paragraphs: [
        "Older guides list twenty or more icon files. Today, a handful covers browsers, phones and search engines. The ZIP contains exactly these, together with the HTML for them.",
      ],
      table: {
        caption: "What is in the ZIP",
        head: ["File", "Used by"],
        rows: [
          [
            "favicon.ico",
            "Browser tabs and bookmarks. Holds 16, 32 and 48 pixels",
          ],
          ["icon-192.png", "Android home screens and sharp screens"],
          ["icon-512.png", "Larger places, listed in the manifest"],
          ["apple-touch-icon.png", "Home screen of iPhone and iPad"],
          ["site.webmanifest", "Tells Android the name and icons of the site"],
          ["head-tags.html", "The HTML to paste, for later"],
        ],
      },
    },
    {
      heading: "Design for 16 pixels",
      paragraphs: [
        "In a tab, the icon is about as large as a letter in this text. A full logo with a name turns into a gray smudge. Take one letter, one symbol or a part of the logo, and make it large. Thin lines disappear, and strong contrast helps.",
        "Check both tabs in the preview. A black icon without a background can't be seen in a dark window, and a white one gets lost in a light one. A colored background solves both.",
        "If you keep several sites open at once, such as a live version and a test version, give each its own color. You will find the right tab without reading a single title.",
      ],
    },
    {
      heading: "Why phones get their own version",
      paragraphs: [
        "iPhones cut the corners themselves, and see-through parts can turn black. The Apple icon is therefore always a full square with a solid background, whatever shape you choose for the tab. If you picked no background, it becomes white.",
        "If your site is an app that people install, you need a few more icons, among them one that can be cut into a circle. The [App Icon Generator](/tools/app-icon-generator) makes those.",
      ],
    },
    {
      heading: "When the new icon doesn't show up",
      paragraphs: [
        "Browsers remember favicons for a long time. Open `/favicon.ico` on your site directly and reload it, or try a private window. In Google's results, it can take days or longer until the new icon appears. Google asks for a square icon and recommends more than 48 pixels, which the PNG in the ZIP covers.",
      ],
    },
  ],
  useCases: [
    "Giving a new site an icon in a minute, before there is a logo.",
    "Turning a logo into an ICO file.",
    "Telling the test version of a site apart by another color.",
    "Replacing the default icon of a website builder.",
  ],
  faq: [
    {
      question: "Do I still need favicon.ico?",
      answer:
        "It is worth having. Browsers and other programs look for it at that address even when your HTML doesn't mention it. Without it, they get an error page.",
    },
    {
      question: "Where do the files go?",
      answer:
        "In the top folder, so that yoursite.com/favicon.ico opens. If they have to go somewhere else, change the addresses in the HTML and in site.webmanifest.",
    },
    {
      question: "Can I use an emoji as my logo?",
      answer:
        "As the icon of a small site, many people do. The emoji is drawn by your device, and the drawings belong to companies such as Apple, Google or Microsoft. Check their terms before using one as a trademark.",
    },
    {
      question: "How does this work in WordPress or Shopify?",
      answer:
        "They make the small sizes themselves. Upload icon-512.png under Site Icon or Favicon in the settings, and skip the rest.",
    },
  ],
});
