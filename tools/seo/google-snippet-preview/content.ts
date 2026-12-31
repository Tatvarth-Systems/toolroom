import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a title, a description and the address of the page, or paste the source of a live page.",
    "Add the words people search for to see them in bold.",
    "Switch between Computer and Phone and look where the text is cut.",
    "Read the checks, change the wording, then copy the tags into the head of your page.",
    "For a whole site, choose Many pages and paste a list with the columns url, title and description.",
  ],
  sections: [
    {
      heading: "How long can a title and description be?",
      paragraphs: [
        "Google sets no limit. Its help pages say that titles and snippets are cut as needed, typically to fit the width of the device. Any exact number you read elsewhere, 60 characters for example, is somebody's estimate.",
        "Width is the better measure, because letters differ. A title full of W and M runs out of room long before one full of i and l. This page therefore measures your text in Arial, the way a browser draws it, and compares it with widths that preview tools commonly use. They are estimates too, so leave a little room.",
      ],
      table: {
        caption: "The widths this page works with (estimates)",
        head: ["Text", "Computer", "Phone"],
        rows: [
          ["Title", "about 580 pixels", "about 600 pixels on two lines"],
          ["Description", "about 920 pixels", "about 680 pixels"],
        ],
      },
    },
    {
      heading: "Writing a title people choose",
      paragraphs: [
        'Put what the page offers first and your brand last. If something gets cut, it is then the part that matters least. Say it the way your customer would: "AC repair in Pune, same day" beats "Welcome to our website".',
        'Every page needs its own title. When ten product pages are all called "Shop", neither Google nor a person with twenty open tabs can tell them apart. The Many pages view finds repeats in a list from a spreadsheet, a shop export or a crawler.',
      ],
    },
    {
      heading: "What the description is for",
      paragraphs: [
        "The meta description is your sales pitch below the title. It isn't a promise, though. Google often shows a passage from the page instead when that answers the search better. A clear description that fits the page raises the chance that yours is used.",
        "Use it to say what makes this page worth the click: a price, a place, a delivery time or a number of steps. Leave out lists of keywords. They read badly, and this is a text for people.",
      ],
    },
    {
      heading: "Why Google may show something else",
      paragraphs: [
        "Google can also rewrite a title. That happens when the title is blank, out of date, the same on many pages, or doesn't match the main heading. If your result looks different from the preview, compare the title with the heading first. The [On-Page SEO Checker](/tools/on-page-seo-checker) shows both.",
        "Changes take time as well. Google has to visit the page again before a new title appears, which can take days or weeks.",
      ],
    },
  ],
  useCases: [
    "Shop owners writing titles for new products.",
    "Bloggers comparing two headlines before publishing.",
    "Agencies checking a crawler export for titles that are missing, long or repeated.",
    "Developers who need clean title, description and canonical tags.",
  ],
  faq: [
    {
      question: "What is the best length for a meta description?",
      answer:
        "Google publishes no limit. About 150 characters usually fit on a computer and about 110 on a phone, so put the important part in the first 110.",
    },
    {
      question: "Why does Google show a different description?",
      answer:
        "It picks the text that fits the search best, which can be a passage from your page. A description that matches the content is more likely to be used.",
    },
    {
      question: "Does the meta description affect ranking?",
      answer:
        "Google doesn't use it to rank pages. It can still bring more visitors, because people read it before they decide what to open.",
    },
    {
      question: "Can I check a live page by its address?",
      answer:
        "Not directly, because a browser can't read other sites from here. Open the page, press Ctrl+U, copy the source and paste it. That also works for drafts.",
    },
    {
      question: "Is the preview exact?",
      answer:
        "No. Google changes its layout often and shows extras such as dates, ratings and site links. Use the preview to compare wordings and to avoid long texts.",
    },
  ],
});
