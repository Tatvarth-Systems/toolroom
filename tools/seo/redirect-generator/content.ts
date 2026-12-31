import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a list with the old and the new address on each line, or open a CSV file.",
    "Read the checks. Loops are taken out and chains are shortened for you.",
    "Choose your server, such as Apache, Nginx or Next.js.",
    "Copy the rules to the place named below them.",
    "Open a few old addresses in a private window and see where you land.",
  ],
  sections: [
    {
      heading: "301, 302, 307 or 308?",
      paragraphs: [
        "Use a permanent redirect when a page has moved for good. Google then shows the new address in its results. Use a temporary one when the old page comes back, for example during repairs. Google keeps showing the old address in that case.",
        "The higher numbers do the same job with one difference: the browser repeats the request exactly, so a form that was sent to the old address arrives complete. For ordinary pages it makes no difference.",
      ],
      table: {
        caption: "Which code to use",
        head: ["Code", "Meaning", "Typical use"],
        rows: [
          ["301", "Moved for good", "A new address for a page"],
          ["308", "Moved for good, request repeated", "Forms and APIs"],
          ["302", "Moved for now", "Sale or repair page"],
          ["307", "Moved for now, request repeated", "Forms during repairs"],
        ],
      },
    },
    {
      heading: "What each server can do",
      paragraphs: [
        "Old shop systems use addresses such as `/product.php?id=12`. The part after the question mark is where many rules fail, because simple redirect formats only look at the path. Apache, Nginx and Next.js can look at it. The `_redirects` file on Cloudflare Pages and Cloudflare's bulk list can't. Netlify can in its own `_redirects` file, but with a different kind of rule that this page doesn't write. Lines that a format can't express are listed separately here instead of being dropped in silence.",
        "Every rule matches one exact page. The plain `Redirect` command of Apache works on beginnings: a rule for /shop also catches /shop/tea, which surprises many people. The rules written here don't do that. They do accept the address with and without a slash at the end.",
      ],
    },
    {
      heading: "Moving a whole domain",
      paragraphs: [
        "Choose Whole site to send http to https, www to the bare domain or an old domain to a new one. Everything leads to the final address in a single step and the path is kept. For Next.js and Cloudflare, the step from http to https is a setting of the host. Two separate rules, first to https and then to www, would make each visitor wait twice.",
        "The old domain has to stay registered and needs a valid certificate, or browsers show a warning before the redirect can work. If the single pages have new addresses as well, use the [Redirect Mapper](/tools/redirect-mapper) to pair them first.",
      ],
    },
    {
      heading: "How long to keep redirects",
      paragraphs: [
        "Google asks for at least one year, and longer is better. Links in old mails, bookmarks and other websites don't expire. Permanent redirects don't cost a page its standing: Google says that they cause no loss in PageRank.",
        "Avoid sending hundreds of old pages to the home page. Google may treat that like a page that doesn't exist, and visitors don't find what they came for. If there is no fitting page, an honest \"not found\" is better.",
      ],
    },
  ],
  useCases: [
    "Shops that changed their system and with it every product address.",
    "Site owners switching from http to https or dropping www.",
    "Developers moving .htaccess rules to Nginx, Cloudflare or Next.js.",
    "Companies that bought a second domain or changed their name.",
  ],
  faq: [
    {
      question: "Where is my .htaccess file?",
      answer:
        "In the main folder of the site, often called public_html. The dot hides it, so turn on hidden files in your file manager. Keep a copy before you change it, because one typo can take the site offline.",
    },
    {
      question: "Why does my browser still show the old redirect?",
      answer:
        "Browsers remember permanent redirects, sometimes for a long time. Test in a private window, or use 302 while you try things out and change to 301 at the end.",
    },
    {
      question: "Can I paste an existing .htaccess file?",
      answer:
        "Lines that start with Redirect are read, so you can turn them into rules for another server. RewriteRule and RedirectMatch lines use patterns and have to be converted by hand.",
    },
    {
      question: "What is a redirect chain?",
      answer:
        "An address that leads to another address that redirects again. Each step costs time, and Googlebot gives up after 10. This page rewrites chains so that every old address leads straight to the last one.",
    },
    {
      question: "Are the rules tested?",
      answer:
        "The Apache and Next.js rules were run on real servers with difficult addresses. Nginx rules follow its documentation, so test them with nginx -t before you reload.",
    },
  ],
});
