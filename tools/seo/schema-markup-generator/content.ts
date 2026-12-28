import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what the page is about, such as a local business, a product or an event.",
    "Replace the example with your own details. Press Clear to start with empty boxes.",
    "Look at the checks: first what Google requires, then what it recommends.",
    "Copy the markup and paste it into the page, in the head or anywhere in the body.",
    "When the page is live, test it with Google's Rich Results Test.",
  ],
  sections: [
    {
      heading: "What structured data does",
      paragraphs: [
        'A person sees at once that "₹249" is a price and "Mon to Fri, 9 to 6" are opening hours. A search engine has to guess. Structured data takes the guessing away. It repeats the facts of the page in a form that machines read, using the shared vocabulary of schema.org.',
        "Google can use it to show more than a title: the price and stock of a product, the date and place of an event, the photo of a recipe. It decides for each search whether to do so. The markup makes a page eligible, never certain, and it isn't a shortcut to a higher position.",
      ],
    },
    {
      heading: "Which type suits which page",
      paragraphs: [
        "Pick the type that describes the main thing on the page. A page may carry several blocks, for example a product and its breadcrumbs. Make them one after the other and paste both.",
      ],
      table: {
        caption: "Types on this page and what Google requires",
        head: ["Type", "Use it for", "Google requires"],
        rows: [
          [
            "Local business",
            "Contact or home page of a shop or clinic",
            "Name and address",
          ],
          ["Organisation", "Home page of a company", "Nothing in particular"],
          [
            "Product",
            "A page that sells one product",
            "Name, picture and price",
          ],
          ["Article", "News, guides and blog posts", "Nothing in particular"],
          ["Event", "One event with a venue", "Name, start and address"],
          [
            "Job posting",
            "One open job",
            "Title, company, description, date and place",
          ],
          ["Breadcrumbs", "Any page below the home page", "At least two steps"],
          ["Recipe", "One dish", "Name and picture"],
          [
            "Video",
            "A page about one video",
            "Title, preview picture and upload date",
          ],
        ],
      },
    },
    {
      heading: "Rules that keep you out of trouble",
      paragraphs: [
        "Only mark up what visitors can see on the page. A rating that appears nowhere, or a price that differs from the shop, breaks Google's guidelines and can cost the site its rich results.",
        "Keep it current. An event that has moved needs its new date, and a job that is filled should lose its page or get a closing date in the past. If your shop system writes structured data by itself, change it there. Two blocks that disagree are worse than one.",
      ],
    },
    {
      heading: "Why there is no FAQ type here",
      paragraphs: [
        "Questions and answers used to unfold below a search result. Google first limited that to government and health sites in 2023 and ended it in May 2026. How-to results had gone before. The markup is still valid and does no harm, but it no longer changes how your page looks on Google, so your time is better spent on the types above.",
      ],
    },
    {
      heading: "Where to paste it",
      paragraphs: [
        "The result is one `script` tag. It is data and never runs as code. In WordPress, use a Custom HTML block or a plugin for header code. In Shopify, add it to the template of the theme. To see whether a page already has structured data, paste its source into the [On-Page SEO Checker](/tools/on-page-seo-checker).",
      ],
    },
  ],
  useCases: [
    "Clinics, cafes and shops that want their address and hours understood.",
    "Small online shops without a plugin for product data.",
    "Organisers announcing a concert, course or fair.",
    "HR teams who want a job to be eligible for Google's job search.",
    "Developers who need a correct starting point for a template.",
  ],
  faq: [
    {
      question: "Will schema markup improve my ranking?",
      answer:
        "Not by itself. It helps Google understand the page and makes it eligible for richer results, which can bring more clicks. Google decides when to show them.",
    },
    {
      question: "Is JSON-LD better than microdata?",
      answer:
        "Google reads both and recommends JSON-LD. It sits in one block, apart from the visible text, so it is easier to add and to change.",
    },
    {
      question: "Does Google still show FAQ results?",
      answer:
        "No. Google ended FAQ rich results in May 2026. FAQ markup remains valid and can stay on your pages, but it has no effect on how results look.",
    },
    {
      question: "How do I test the markup?",
      answer:
        "Use Google's Rich Results Test at search.google.com/test/rich-results. It takes an address or pasted code. The checks here cover required fields and formats, not everything Google looks at.",
    },
    {
      question: "Can I add ratings to my own business?",
      answer:
        "Google doesn't show stars for reviews about a business on its own site. Product ratings are fine if they come from real reviews that visitors can see on the page.",
    },
  ],
});
