import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste text, HTML or an export that contains links, open a file, or copy part of a web page and paste it in.",
    "Keep Remove duplicates on to list each link once, and tick Remove tracking to strip utm_ and click IDs.",
    "Tick Websites only to list each site once instead of every page, and filter with Only with or Leave out.",
    "Copy the list, or download a CSV with each link's website and how often it appeared.",
  ],
  sections: [
    {
      heading: "Links found cleanly, even in messy text",
      paragraphs: [
        "Links in emails, chat exports, documents and HTML rarely sit on their own. They end with a full stop, sit inside brackets, follow a quote mark, or are buried in `href` attributes. The extractor finds every address that starts with `http://`, `https://` or `www.` and trims the punctuation that belongs to the sentence rather than the link. Brackets that are part of the address are kept, so a Wikipedia link such as `…/wiki/Pune_(disambiguation)` stays whole while the bracket closing your sentence doesn't. Links copied from HTML source have `&amp;` turned back into `&`, so they open correctly.",
        "Links starting with `www.` are listed with `https://` in front, ready to open. Untick Include www. links if your text has many web-like strings that aren't links. When you copy part of a web page or email and paste it here, the tool reads the HTML, so you get the real address behind every linked word or button, not just the visible text.",
      ],
    },
    {
      heading: "Removing tracking parameters",
      paragraphs: [
        "Links from newsletters, ads and social media often carry tracking tags that say where a click came from: `utm_source`, `utm_medium` and `utm_campaign` from campaign tools, `fbclid` from Facebook, `gclid` from Google Ads, `igshid` from Instagram, `mc_cid` from Mailchimp and others. They make links long, and sharing them passes the tracking on. Tick Remove tracking and those parameters are removed while the rest of the address, including real parameters such as a product ID or a search term, stays as it was. The summary says how many links were cleaned.",
      ],
      table: {
        caption: "Examples of cleanup",
        head: ["Found in text", "Listed as"],
        rows: [
          ["`(see https://shop.example/sale).`", "`https://shop.example/sale`"],
          ["`www.shop.example/help`", "`https://www.shop.example/help`"],
          [
            "`…/item?id=7&utm_source=mail`, with Remove tracking",
            "`…/item?id=7`",
          ],
          ['`href="…?a=1&amp;b=2"`', "`…?a=1&b=2`"],
          ["Any link, with Websites only", "`shop.example`"],
        ],
      },
    },
    {
      heading: "Lists of websites, duplicates and filters",
      paragraphs: [
        "Remove duplicates lists each link once. Links that differ only by a trailing slash, or by capitals in the website name, count as the same. Websites only lists each site once, with `www.` removed, which answers questions such as which sites an article cites or which domains appear in a backlink export. Sort them as found, A to Z, or grouped by website. Only with keeps links containing any of the words you type, such as your own domain, and Leave out drops links containing words such as `facebook, instagram`.",
        "Everything runs in your browser, so internal pages, private documents and customer emails never leave your device. To break one link into its parts and read each parameter, use the [URL Parser](/tools/url-parser). To collect email addresses instead, use the [Email Extractor](/tools/email-extractor).",
      ],
    },
  ],
  useCases: [
    "Collecting every link from a newsletter or a long email thread.",
    "Listing the sources an article or report links to.",
    "Cleaning tracking tags from links before sharing them.",
    "Getting the list of websites in a backlink or analytics export.",
  ],
  faq: [
    {
      question: "How do I extract all links from a web page?",
      answer:
        "Select the page content, copy it and paste it into the box. The page's HTML is read, so the address behind every linked word is listed, not just the visible text.",
    },
    {
      question: "How do I remove utm parameters from links?",
      answer:
        "Tick Remove tracking. utm_ tags, fbclid, gclid and similar click IDs are removed from every link, and other parameters such as product IDs stay.",
    },
    {
      question: "Can I get only the domain names?",
      answer:
        "Yes. Tick Websites only and each website is listed once, without www., however many of its pages appear in your text.",
    },
    {
      question: "Does it find links without http?",
      answer:
        "It finds links starting with www. and adds https:// to them. Bare names such as example.com without www. are not listed, to avoid matching ordinary words.",
    },
  ],
});
