import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a starting point, such as WordPress or Online shop.",
    "List the paths that crawlers should leave alone, one per line, and any exceptions.",
    "Tick the AI crawlers you want to keep out, and enter the address of your sitemap.",
    "Try some addresses at the bottom of the page and see which line decides.",
    "Save the file as robots.txt in the top folder of your site, so that it opens at yoursite.com/robots.txt.",
  ],
  sections: [
    {
      heading: "What robots.txt can and can't do",
      paragraphs: [
        "A robots.txt file asks crawlers to stay away from parts of a site. Search engines and most large AI companies follow it. Nothing forces them to, and bad bots ignore it. The file is public too, so never list a secret address in it.",
        "It also doesn't remove pages from Google. A blocked page can still appear in the results, without a description, when other sites link to it. To keep a page out, leave it open to crawlers and give it a `noindex` robots tag. Google has to read the page to see that tag.",
      ],
    },
    {
      heading: "How Google picks the rule",
      paragraphs: [
        "Google first looks for the group that names the crawler. If there is one, only that group counts and the rules for everybody else are ignored. This surprises many people: a separate group for Googlebot doesn't add to the general rules, it replaces them.",
        "Within the group, the longest matching path wins, wherever it stands in the file. If an Allow and a Disallow are equally long, Allow wins. The tester on this page works by these rules and names the line that decides.",
      ],
      table: {
        caption: "Paths and what they cover",
        head: ["Rule", "Covers", "Doesn't cover"],
        rows: [
          ["/fish", "/fish, /fish.html, /fishheads", "/Fish, /catfish"],
          ["/fish/", "/fish/, /fish/salmon.htm", "/fish, /fish.html"],
          ["/*.php", "/index.php, /a/b.php?x", "/windows.PHP"],
          ["/*.php$", "/index.php", "/index.php?x"],
        ],
      },
    },
    {
      heading: "AI crawlers: training or search?",
      paragraphs: [
        "AI companies use separate names for separate jobs. GPTBot, ClaudeBot and CCBot collect text that may train models. OAI-SearchBot, Claude-SearchBot and PerplexityBot find pages to show in answers, often with a link to you. You can block the first kind and keep the second.",
        "Google-Extended and Applebot-Extended aren't crawlers at all. They are switches in the file that say whether pages already fetched for search may be used for AI models.",
        "A third kind visits when a person asks an assistant to open a page. OpenAI says that robots.txt rules may not apply to ChatGPT-User, and Perplexity says that its user fetcher generally ignores them. They aren't in the list, because a tick would promise too much. The names here were checked with their owners in December 2026.",
      ],
    },
    {
      heading: "Mistakes that cost visitors",
      paragraphs: [
        "The worst one is `Disallow: /` left over from a test site. It closes everything. The second is blocking style sheets and scripts, because Google then can't see the page as people do. Both are flagged when you check a file here.",
        "Lines such as `Noindex:` and `Crawl-delay:` have no effect on Google. And each host needs its own file: the one at example.com says nothing about shop.example.com.",
      ],
    },
  ],
  useCases: [
    "Site owners who don't want their texts used to train AI models.",
    "Shops keeping crawlers out of cart, checkout and sorted lists.",
    "Developers testing a rule with wildcards before it goes live.",
    "Teams finding out why Google can't fetch a page.",
  ],
  faq: [
    {
      question: "Where does robots.txt go?",
      answer:
        "In the top folder of the site, so that it opens at yoursite.com/robots.txt. A file in a subfolder is ignored, and every subdomain needs its own.",
    },
    {
      question: "Does blocking GPTBot affect my Google ranking?",
      answer:
        "No. GPTBot belongs to OpenAI and has nothing to do with Google Search. Google-Extended doesn't affect Search either. Only rules for Googlebot, or for all crawlers, do.",
    },
    {
      question: "How do I block all crawlers?",
      answer:
        "Use User-agent: * followed by Disallow: /. It suits test sites, together with a password. On a live site it makes your pages disappear from search over time.",
    },
    {
      question: "Do I need a robots.txt at all?",
      answer:
        "No. Without one, crawlers may visit everything, which is fine for most small sites. It is still a handy place to name your sitemap.",
    },
    {
      question: "How soon does a change take effect?",
      answer:
        "Google usually keeps a copy for up to 24 hours. Others set their own pace, so allow a few days.",
    },
  ],
});
