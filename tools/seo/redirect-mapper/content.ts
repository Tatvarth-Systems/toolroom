import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Collect the addresses of the old site, for example from its sitemap or from Search Console.",
    "Paste them on the left and the addresses of the new site on the right.",
    "Look at the pages marked No match and Please check, and choose a target.",
    "Pick your server and copy the finished redirects.",
    "Keep the table as a CSV file, so that you can look up later what went where.",
  ],
  sections: [
    {
      heading: "Why a new website often loses visitors",
      paragraphs: [
        "A new design usually brings new addresses. Google still knows the old ones, and so do bookmarks, mails and other websites. If the old addresses end in an error page, the visits they brought are gone, and the standing the pages earned over years goes with them.",
        "A redirect map prevents that. It is a plain table that says for every old page which new page takes its place. Making it by hand is dull work, so this page prepares it and leaves you the doubtful cases.",
      ],
    },
    {
      heading: "How pages are matched",
      paragraphs: [
        'First it looks for the same path, ignoring capitals, slashes at the end and endings such as .html or .php. Then it looks for the same last part in another folder. After that it compares words. Rare words count more than common ones, so "kettle" says more than "steel" in a shop full of steel.',
        "Addresses such as `/p?id=77` contain no words. Add the title of the page behind the address, with a space or comma between them, and the title is compared instead. Most crawlers and shop exports can give you both columns.",
      ],
      table: {
        caption: "What the marks mean",
        head: ["Mark", "Meaning", "What to do"],
        rows: [
          ["Same path", "Only the domain or the ending changed", "Nothing"],
          ["Good match", "Same last part, or nearly all words", "A quick look"],
          ["Please check", "Some words agree", "Open both pages"],
          [
            "No match",
            "Nothing similar found",
            "Choose a page, or leave it empty",
          ],
        ],
      },
    },
    {
      heading: "Where to find all old addresses",
      paragraphs: [
        "Start while the old site is still online. Its sitemap lists most pages: paste it into the [Sitemap Generator and Checker](/tools/sitemap-generator) to get a plain list. The Pages table in Search Console shows which ones Google sends visitors to. These matter most, so check them by hand.",
        "Think of files as well. PDF price lists and pictures are often linked from elsewhere and are easily forgotten.",
      ],
    },
    {
      heading: "On the day of the move",
      paragraphs: [
        "Switch on the redirects together with the new site, not a week later. Then submit the new sitemap in Search Console. If the domain changed too, use the Change of Address tool there.",
        "Expect some movement. Google says that most pages of a small or medium site take a few weeks to move over. Watch the report for pages that aren't found, and add the redirects you missed.",
      ],
    },
  ],
  useCases: [
    "Agencies launching a redesigned site for a client.",
    "Shops moving from one system to another.",
    "Companies joining two websites into one.",
    "Teams tidying up folders and page names.",
  ],
  faq: [
    {
      question: "How many pages can it handle?",
      answer:
        "Lists with 5,000 addresses on each side take about a second on an ordinary computer. There is no fixed limit, but very long lists take longer to show.",
    },
    {
      question: "Does it open the pages to compare them?",
      answer:
        "No. A browser can't read other sites from here, so it compares addresses and the titles you add. That is why doubtful pairs are marked for you to check.",
    },
    {
      question: "What should I do with pages that have no successor?",
      answer:
        'If a close alternative exists, such as the category of a discontinued product, choose that. Otherwise leave the row empty. The old address then ends in "not found", which is correct.',
    },
    {
      question: "Can several old pages lead to one new page?",
      answer:
        "Yes, if the new page covers what they were about. Google accepts that when content was joined. Sending everything to the home page is different and may count as an error.",
    },
    {
      question: "Are my lists uploaded?",
      answer:
        "No. Matching runs in your browser, so you can plan a move that nobody should know about yet. The lists are gone when you close the page, so save the CSV.",
    },
  ],
});
