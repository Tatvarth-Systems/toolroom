import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the addresses of your pages, one per line, or open a text or CSV file.",
    "Add the day a page last changed behind its address if you know it, such as 2027-01-05.",
    "Check the notes about lines that couldn't be read or sites that are mixed.",
    "Download sitemap.xml and upload it to the top folder of your site.",
    "Enter its address in Google Search Console, and add a Sitemap line to robots.txt.",
  ],
  sections: [
    {
      heading: "Do you need a sitemap?",
      paragraphs: [
        "A sitemap is a list of the pages you want search engines to know. It helps most when your site is new and few others link to it, when it is large, or when some pages are hard to reach through the menu. A site with ten pages that link to each other works without one, but it does no harm.",
        "It is a hint and not an order. Google may skip pages on the list and find others that aren't. A page that stays out of the results usually has another problem, such as thin content or a `noindex` tag.",
      ],
    },
    {
      heading: "Where to get the list of addresses",
      paragraphs: [
        "This page doesn't visit your site, so you bring the list. Shop systems and WordPress can export pages and products, and most of them write a sitemap by themselves. Look at yoursite.com/sitemap.xml before you make your own.",
        "For a hand-built site, a list of the files is a good start. If you have a page with many links, the [URL Extractor](/tools/url-extractor) pulls the addresses out of it. Short paths such as `/about` work too, once you enter your site.",
      ],
    },
    {
      heading: "What belongs in it",
      paragraphs: [
        "List each page once, with the one address you want people to see. Leave out pages that redirect, pages with noindex, and versions that only differ by sorting or tracking. All addresses must belong to the same site, and http, https and www count as different ones.",
        "The date is optional. Google uses it only if it proves right over time, so a sitemap that gives today's date to every page is worse than one without dates. The fields `priority` and `changefreq` are ignored by Google, which is why this tool doesn't write them.",
      ],
      table: {
        caption: "Limits for one sitemap file",
        head: ["What", "Limit"],
        rows: [
          ["Addresses", "50,000"],
          ["Size, unpacked", "50 MB"],
          ["Length of an address", "under 2,048 characters"],
          ["Encoding", "UTF-8"],
        ],
      },
    },
    {
      heading: "Large sites and existing sitemaps",
      paragraphs: [
        "Longer lists are split automatically. You get several numbered files and an index that names them, together in a ZIP. Upload them all, and give Google only the address of the index.",
        "Check a sitemap reads a file you already have. It looks for short addresses, mixed sites, repeats and dates in the wrong form, and it pulls out the plain list of addresses. That list is handy before a move to a new site. Files that end in .gz have to be unpacked first.",
      ],
    },
  ],
  useCases: [
    "Owners of hand-built sites without a plugin.",
    "Developers testing the sitemap their own system writes.",
    "Marketers who need the list of all pages from a competitor's or client's sitemap.",
    "Teams planning a move who want every old address in one list.",
  ],
  faq: [
    {
      question: "Can this tool crawl my website?",
      answer:
        "No. A browser can't read other sites from here, so you paste the list of addresses. In return there is no limit on the number of pages and nothing is uploaded.",
    },
    {
      question: "How do I submit a sitemap to Google?",
      answer:
        "Open Google Search Console, choose Sitemaps and enter the address of the file. You can also add a line to robots.txt: Sitemap: https://yoursite.com/sitemap.xml.",
    },
    {
      question: "How often should I update it?",
      answer:
        "Whenever pages are added or removed. A system that writes it automatically is best. If you make it by hand, renew it together with each larger change.",
    },
    {
      question: "Will a sitemap get my pages indexed?",
      answer:
        "It helps Google find them. Whether they are added to the index depends on the pages themselves, and there is no guarantee.",
    },
    {
      question: "What does a sitemap index do?",
      answer:
        "It is a sitemap that lists other sitemaps. You need it when a site has more than 50,000 addresses, because one file can't hold more.",
    },
  ],
});
