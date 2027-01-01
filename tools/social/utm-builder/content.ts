import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the pages you want to link to, one per line.",
    "Name the campaign, for example `diwali-sale`.",
    "Press the places where you will post, or type your own source and medium.",
    "Look at the Analytics channel under each place, and change the medium if it says Unassigned.",
    "Copy the links, or save them all as a CSV for your campaign sheet.",
  ],
  sections: [
    {
      heading: "Why untagged links leave you guessing",
      paragraphs: [
        "Somebody taps a link in your Instagram bio and buys a lamp. A link in a chat or a newsletter often tells your statistics nothing about where the visit began, and it ends up under Direct, together with people who typed your address. A UTM tag is a note attached to the link. The page opens as usual, and Google Analytics, like most other statistics programs, reads the note.",
        "Google recommends always setting three tags: the source, the medium and the campaign. Content tells two links in the same place apart, such as the bio and a story. Term is meant for paid keywords, and the campaign ID connects cost data that you import.",
      ],
      table: {
        caption: "What each tag answers",
        head: ["Tag", "Question", "Example"],
        rows: [
          ["utm_source", "Which site or list?", "instagram"],
          ["utm_medium", "What kind of channel?", "social"],
          ["utm_campaign", "Which promotion?", "diwali-sale"],
          ["utm_content", "Which link of several?", "bio"],
          ["utm_term", "Which paid keyword?", "brass lamp"],
          ["utm_id", "Which campaign ID?", "2026-10"],
        ],
      },
    },
    {
      heading: "The channel is decided by your wording",
      paragraphs: [
        "Google Analytics 4 sorts visits into channels such as Organic Social, Email or Paid Search, and it does so by comparing your words with fixed lists. This page applies the rules Google publishes, so you see the outcome before you post. The medium `social` usually leads to Organic Social, and `email` to Email, unless the source or the campaign name fits an earlier rule. The medium `paid_social` counts as paid, since it starts with paid.",
        "The lists hold surprises. The version we read on 24 December 2026 has `facebook`, `ig` and `whatsapp` among the social sources, but not `x`, `threads` or `insta`. A link tagged `x` and `post` therefore lands in Unassigned, while `x` and `social` works. A campaign name with the word shop in it can move a newsletter to Organic Shopping. Google may change its lists, so treat the channel shown here as a careful forecast.",
      ],
    },
    {
      heading: "Habits that keep reports readable",
      paragraphs: [
        "Analytics treats `Sale`, `sale` and `SALE` as three campaigns. That is why this builder writes small letters and swaps spaces for hyphens unless you tell it not to. Agree on one spelling with your team and keep the CSV as your list.",
        "Use tags only on links that lead to your site from outside. On links between your own pages they overwrite where the visitor came from. Never put names, phone numbers or email addresses into a tag, because Google forbids personal data in Analytics and anyone can read the link. For print, turn the finished link into a code with the [QR Code Generator](/tools/qr-code-generator). To take tags off a link you received, use the [Tracking Link Cleaner](/tools/tracking-link-cleaner).",
      ],
    },
  ],
  useCases: [
    "Shops comparing sales from Instagram, WhatsApp and a newsletter.",
    "Agencies tagging twenty pages for five platforms in one go.",
    "Event teams that want to know which poster was scanned.",
    "Analysts looking for the reason why visits show up as Unassigned.",
  ],
  faq: [
    {
      question: "Do UTM tags change my page or its ranking?",
      answer:
        "The page opens the same way. Search engines may see tagged addresses as copies, so give your pages a canonical link and don't use tags on links inside your site.",
    },
    {
      question: "What is the difference between source and medium?",
      answer:
        "The source is the exact place, such as facebook or your newsletter. The medium is the kind of place, such as social, email or cpc.",
    },
    {
      question: "Why does Analytics show Unassigned?",
      answer:
        "None of Google's channel rules fits your source and medium. Choose a medium that Google knows, such as social, email, referral or cpc.",
    },
    {
      question: "Are the links shortened or stored?",
      answer:
        "No. They are put together in your browser and point straight to your page. No service sits in between, so they work for as long as your page exists.",
    },
    {
      question: "What happens to parameters my link already has?",
      answer:
        "They stay, and so does the part after #. Only the six UTM tags are replaced, so you can paste an old campaign link and get a new one.",
    },
  ],
});
