import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the address of the page that people should share.",
    "Add a text and hashtags for the platforms that accept them.",
    "Press Try it to see what a visitor will find.",
    "Copy a single link, or untick what you don't need and copy the HTML.",
  ],
  sections: [
    {
      heading: "A share button is only a link",
      paragraphs: [
        "Most share buttons on websites come with a script from the platform or from a button service. The script loads for every visitor, whether they share or not, slows the page and may follow people around. None of that is needed. Every large platform has an address that opens a finished post, and a plain link to it does the same job.",
        "This page writes those addresses for ten platforms and wraps them in short HTML that you can style as you like. Nobody is contacted until a visitor taps the link. The same links work outside websites too: in a newsletter that asks readers to pass it on, in a PDF, or behind a QR code at an event.",
      ],
    },
    {
      heading: "What each platform takes over",
      paragraphs: [
        "You can suggest a text, but not everywhere. Facebook and LinkedIn accept nothing but the address and build the rest from the page itself. If the title or the picture is wrong there, no share link can repair it. Check the page with the [Open Graph Preview](/tools/open-graph-preview) instead.",
        "Some links are described by the platforms, others have simply worked for years. We say so beside each one. In December 2026 all of the undocumented ones still led to the right place or its sign-in page, but test them from time to time.",
      ],
      table: {
        caption: "What the visitor finds filled in",
        head: ["Platform", "Link", "Text", "Officially described"],
        rows: [
          ["WhatsApp, Telegram", "Yes", "Yes", "Yes"],
          ["X, Threads, Bluesky", "Yes", "Yes", "Yes"],
          ["Pinterest", "Yes, with a picture", "Yes", "Its button is"],
          ["Facebook, LinkedIn", "Yes", "No", "Not in this form"],
          ["Reddit", "Yes", "As the title", "No"],
          ["Email", "Yes", "Yes", "Yes, as an internet standard"],
        ],
      },
    },
    {
      heading: "Texts that people want to post",
      paragraphs: [
        "Write the text from the reader's side. `This recipe finally worked for me` gets posted, while `Check out our new blog post` sounds wrong in someone else's mouth. Keep it short enough for X and Bluesky, where a warning appears here if it is too long. Two hashtags are plenty.",
        "Instagram, TikTok and YouTube are missing on purpose. They have no address that opens a post with your link in it. To see in your statistics which shares bring visitors, tag the page address with the [UTM Builder](/tools/utm-builder) before you enter it here, and use a separate link for each platform.",
      ],
    },
  ],
  useCases: [
    "Bloggers replacing a slow share button plugin.",
    "Charities asking newsletter readers to spread a petition.",
    "Developers who need the right parameters without searching for them.",
    "Organisers with a ready invitation for WhatsApp and Telegram.",
  ],
  faq: [
    {
      question: "How do I create a share link for Facebook?",
      answer:
        "Enter the address of your page and copy the Facebook link. Whoever opens it gets Facebook's share window with your page. Text can't be filled in there.",
    },
    {
      question: "Why does LinkedIn ignore my text?",
      answer:
        "Its share link takes only the address. LinkedIn reads the title and the picture from the page, so set the Open Graph tags there.",
    },
    {
      question: "Do these links count how often a page is shared?",
      answer:
        "No. They contain no counter. Tag the address with UTM parameters to see the visits that come from each platform.",
    },
    {
      question: "Do I need a cookie notice for them?",
      answer:
        "A plain link loads nothing from the platform until it is tapped, unlike the usual buttons with scripts. For your own duties, ask someone who knows the law in your country.",
    },
  ],
});
