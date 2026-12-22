import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste one link, a list of links or a whole message.",
    "Copy the clean version. The words around the links stay the same.",
    "Look at the list below to see what was taken out of each link.",
  ],
  sections: [
    {
      heading: "What the long tail of a link does",
      paragraphs: [
        "A link to a product or a video needs only a short address. Whatever comes after it often tells the site where you found the link, which ad you clicked or who shared it with you. The si code in a YouTube link and the igsh code in an Instagram link are made when somebody taps Share, so everyone who opens it can be connected with that person.",
        "Without these codes the link leads to the same page. It is also shorter, looks more trustworthy in a message and doesn't distort the visitor statistics of the site.",
      ],
      table: {
        caption: "Common codes",
        head: ["Code", "Added by"],
        rows: [
          [
            "utm_source, utm_medium, utm_campaign",
            "Newsletters and campaigns, for statistics",
          ],
          ["fbclid", "Facebook and Instagram, for each click"],
          ["gclid, gbraid, wbraid", "Google Ads"],
          ["si, igsh", "The share buttons of YouTube, Spotify and Instagram"],
          [
            "ref, qid, crid, pd_rd_w",
            "Amazon, about how you found the product",
          ],
        ],
      },
    },
    {
      heading: "Links that take a detour",
      paragraphs: [
        "Some links don't lead to the page at all, but to a counter that passes you on. Facebook, Instagram, Google, LinkedIn and Reddit do this, and so does Outlook in many offices, where addresses turn into a long safelinks.protection.outlook.com link. The real address is inside such a link, so the page takes it out and gives you that.",
        "One thing to keep in mind: Outlook and other mail systems use the detour to check for dangerous pages. If you don't know the sender, look at the address that comes out before you open it.",
      ],
    },
    {
      heading: "Short links stay closed",
      paragraphs: [
        "With bit.ly, t.co or amzn.in the target isn't in the link. Only the service knows it, and asking would count as a click. This page doesn't contact anybody, so it marks such links instead. Open it yourself if you trust it, then paste the long address here.",
      ],
    },
    {
      heading: "What is left alone",
      paragraphs: [
        "Only codes known to be for tracking are removed. Everything else stays exactly as it was, since a link may need it: the product number, the page of a list or the starting time of a video. The same letter can be tracking on one site and important on another, so many rules apply only to their own site.",
        "Affiliate codes stay as well unless you tick the box. They pay a small commission to whoever recommended the product, and you may want them to have it. To change single values of a link, use the [URL Parser](/tools/url-parser).",
      ],
    },
  ],
  useCases: [
    "Sharing a product or a video without a tail of codes.",
    "Cleaning all links in a newsletter, an article or a list of sources.",
    "Finding the real address in an Outlook or Facebook link.",
    "Preparing links for print, slides or a QR code.",
  ],
  faq: [
    {
      question: "Does the link still work afterwards?",
      answer:
        "Yes, in nearly all cases, as only tracking codes go. If a page does open differently, use the original link. Links to log in, to pay or to unsubscribe are best left as they are.",
    },
    {
      question: "Do you open or store my links?",
      answer:
        "No. The links are only treated as text in your browser. No site is contacted, so no click is counted.",
    },
    {
      question: "Does this make me anonymous?",
      answer:
        "No. The site still sees your internet address and its cookies when you visit. A clean link only stops it from learning through which link you came.",
    },
    {
      question: "How many links can I clean at once?",
      answer:
        "As many as you can paste. A few thousand are no problem. The list of changes shows the first 100, but all links in the text are cleaned.",
    },
    {
      question: "Is it unfair to remove utm codes?",
      answer:
        "It is your choice what you pass on. If you run the campaign yourself, keep them, because otherwise your statistics won't show where visitors came from.",
    },
  ],
});
