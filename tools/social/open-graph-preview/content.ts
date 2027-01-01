import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Fill in title, description and addresses, or switch to Paste page source.",
    "For a live page, open it, press Ctrl+U, or Cmd+Option+U on a Mac, and paste what you see.",
    "Press Show my picture and choose the preview picture from your device.",
    "Go through the checks, then copy the tags into the head of your page.",
  ],
  sections: [
    {
      heading: "Where the preview of a link comes from",
      paragraphs: [
        "When somebody pastes your link into a chat or a post, the app fetches the page and looks for a handful of tags in its source. They are called Open Graph tags, and their names begin with `og:`. Without them, each app guesses. It may take the logo as the picture, or the cookie notice as the description.",
        "The standard asks for four: title, type, picture and address. A description isn't required, but most previews show it. X looks for one more, `twitter:card`, which decides between a large and a small picture.",
      ],
      table: {
        caption: "The tags that matter",
        head: ["Tag", "What it does"],
        rows: [
          ["og:title", "The headline of the preview"],
          ["og:description", "One or two sentences below it"],
          ["og:image", "Full address of the picture"],
          ["og:url", "The one address that counts for this page"],
          ["og:type", "website or article, for example"],
          ["og:image:alt", "Describes the picture for people who can't see it"],
          ["twitter:card", "Large or small picture on X"],
        ],
      },
    },
    {
      heading: "Why this page asks for the source",
      paragraphs: [
        "Most checkers fetch your page from their own server. That fails for drafts, for pages behind a login and for a site that still runs on your computer. Here everything stays in your browser. A browser doesn't allow one site to read another, so you paste the source yourself. In return it works for any page that you can open.",
        "One thing to watch: apps read the source as the server sends it. If your tags are added later by a script, many of them see nothing. The view you get with Ctrl+U shows exactly that first version, which makes it the right thing to paste. The inspector of your browser shows the page after scripts have run.",
      ],
    },
    {
      heading: "The picture",
      paragraphs: [
        "Facebook asks for at least 200 × 200 pixels, recommends 1200 × 630 and accepts files up to 8 MB. Pictures with another shape lose their edges, so keep faces and words in the middle. The address must be complete, with https and the domain. A short one such as `/img/a.jpg` is among the most common mistakes, and the check points it out.",
        "The previews here show the two usual layouts, one with a large and one with a small picture. They aren't copies of a particular app, and details such as where a title is cut differ. To bring a photo to the right shape, use [Image Resizer](/tools/image-resizer).",
        "If an app still shows an old preview after you changed the tags, it has kept a copy. Facebook's Sharing Debugger and LinkedIn's Post Inspector fetch the page again when you enter the address there.",
      ],
    },
  ],
  useCases: [
    "Developers checking tags before a page goes live.",
    "Bloggers whose links show the wrong picture.",
    "Marketers testing two titles for an announcement.",
    "Shop owners writing tags for a page without a plugin.",
  ],
  faq: [
    {
      question: "Can I just enter a web address?",
      answer:
        "No, a browser can't read other websites from here. Open the page, view its source with Ctrl+U and paste it. That also works for drafts and pages behind a login.",
    },
    {
      question: "What size should an og:image have?",
      answer:
        "1200 × 630 pixels is what Facebook recommends for sharp screens, and the shape suits other platforms as well. Stay below 5 MB, the limit of LinkedIn. Facebook takes up to 8 MB.",
    },
    {
      question: "Why does my link still show the old picture?",
      answer:
        "The platform keeps a copy of the preview. Enter the address in Facebook's Sharing Debugger or LinkedIn's Post Inspector to have it fetched again.",
    },
    {
      question: "Do Open Graph tags help with search results?",
      answer:
        "They are made for link previews. For search results, the page title and the content matter, along with the meta description that may appear below the title.",
    },
    {
      question: "Is my page source uploaded?",
      answer:
        "No. The source and the picture are read in your browser and aren't sent anywhere.",
    },
  ],
});
