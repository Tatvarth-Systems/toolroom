import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a look and write a short version of your page's title.",
    "Add your logo and a photo if you like.",
    "Check both previews. The small one cuts off the left and right.",
    "Download the picture and put it on your website.",
    "Fill in the addresses, copy the tags and paste them into the head of the page.",
  ],
  sections: [
    {
      heading: "What an og:image does",
      paragraphs: [
        "When somebody pastes a link into a chat or a post, the app fetches the page and looks for a tag named og:image. The picture named there appears above the title. Without one, some apps take the first picture they find, which may be an icon or an advertisement, and others show nothing but text.",
        "One picture serves nearly all apps, because Facebook, LinkedIn, WhatsApp, Slack, X and many others read the same tag. That is why this page makes a single size, 1200 × 630 pixels, which is [what Facebook recommends](https://developers.facebook.com/docs/sharing/webmasters/images/) for sharp displays.",
      ],
    },
    {
      heading: "Design for the small version",
      paragraphs: [
        "A preview is often only as wide as a phone, and some chats shrink it to a little square. The square keeps the middle and loses both sides, so the most important word shouldn't stand at the edge. The previews on this page show both cases.",
        "Don't repeat the whole title, since the app prints it right below. Five or six large words, or the name of the topic with a good photo, work better.",
      ],
      table: {
        caption: "Tags that belong together",
        head: ["Tag", "What it does"],
        rows: [
          ["og:image", "Full address of the picture, starting with https"],
          [
            "og:image:width and height",
            "Lets the app show it at the first share",
          ],
          ["og:image:alt", "Describes it to people who can't see it"],
          ["twitter:card", "Asks X for the large version"],
        ],
      },
    },
    {
      heading: "When the old picture won't go away",
      paragraphs: [
        "Apps remember previews, sometimes for weeks. After a change, open the [Sharing Debugger](https://developers.facebook.com/tools/debug/) of Facebook or the [Post Inspector](https://www.linkedin.com/post-inspector/) of LinkedIn and have the page read again. The surest way is a new file name, because then the picture is new to every app.",
        "The address must work without a login, and it has to be complete. An address like /images/preview.jpg is overlooked by many apps. To check a page that is already online, paste its source into the [Open Graph Preview](/tools/open-graph-preview).",
      ],
    },
  ],
  useCases: [
    "Giving every article of a blog its own preview.",
    "Launching a product page that will be shared a lot.",
    "Adding a preview to a small site without a designer.",
    "Replacing a preview that shows the wrong picture.",
  ],
  faq: [
    {
      question: "What size should an OG image be?",
      answer:
        "1200 × 630 pixels. Facebook recommends it, and other apps show this shape without cutting off much.",
    },
    {
      question: "JPG or PNG?",
      answer:
        "JPG for photos and PNG for plain colors and text. Keep the file small, because some apps give up on heavy pictures.",
    },
    {
      question: "Where do I put the tags?",
      answer:
        "Into the head of the page. In WordPress and similar systems, an SEO plugin usually has a field for the preview picture, so you only choose the file there.",
    },
    {
      question: "Do I need one for each page?",
      answer:
        "No, but it helps. Use one general picture for the whole site and special ones for the pages that are shared most.",
    },
    {
      question: "Does this page host my picture?",
      answer:
        "No. It is made in your browser and downloaded. Put it on your own website, so that it stays under your control.",
    },
  ],
});
