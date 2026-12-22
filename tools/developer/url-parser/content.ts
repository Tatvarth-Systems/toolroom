import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a link. Every part of it is listed at once.",
    "Change a query parameter in the list, add one or remove one. The link above follows.",
    "Press Remove tracking parameters to get a clean link to share.",
    "Copy the finished link, or the parameters as JSON.",
  ],
  sections: [
    {
      heading: "The parts of a link",
      paragraphs: [
        "Most links have three or four parts. In `https://shop.example:8443/shoes?size=9#reviews`, every part has its own job.",
      ],
      table: {
        caption: "What each part of a URL does",
        head: ["Part", "Example", "Purpose"],
        rows: [
          ["Scheme", "`https`", "How to connect"],
          ["Domain", "`shop.example`", "Which website"],
          ["Port", "`8443`", "Which door on the server; usually left out"],
          ["Path", "`/shoes`", "Which page"],
          ["Query", "`size=9`", "Extra details for the page"],
          [
            "Fragment",
            "`reviews`",
            "A place on the page; never sent to the server",
          ],
        ],
      },
    },
    {
      heading: "Tracking parameters",
      paragraphs: [
        "Links from newsletters, ads and social media often carry extra parameters that tell the website where you came from. `utm_source` and its relatives name a campaign. `gclid`, `fbclid` and `msclkid` identify a single click on Google, Facebook or Microsoft.",
        "The page itself normally works without them, and a link without them is shorter and says less about you when you pass it on. They are marked in the list, and one button removes them all. Parameters that are used for other things as well, such as `ref` or `source`, are left for you to decide.",
      ],
    },
    {
      heading: "Reading a suspicious link",
      paragraphs: [
        "The real website is the last part of the domain, just before the first single slash. `paypal.example.com` belongs to example.com. Everything before an @ sign is only a user name: `https://bank.example@evil.example` leads to evil.example, and this page says so.",
        "Domains can also contain letters from other alphabets that look like ordinary ones. They are shown together with the technical form that starts with `xn--`. To examine such letters one by one, use the [Unicode Inspector](/tools/unicode-inspector).",
      ],
    },
    {
      heading: "Links inside links",
      paragraphs: [
        "Redirects and login pages often carry a second link in a parameter, encoded so that it survives. When a value is a complete address, press Look into this address to take it apart in the same way.",
        "Values are shown decoded and are encoded again when you change them. Parameters you don't touch stay exactly as they were. To encode or decode a single piece of text, use the [URL Encoder](/tools/url-encoder).",
      ],
    },
  ],
  useCases: [
    "Finding the one parameter that breaks a page.",
    "Cleaning a link before sending it to somebody.",
    "Checking the tags of a campaign link.",
    "Turning a query string into JSON for a test.",
  ],
  faq: [
    {
      question: "How do I get the parameters out of a URL?",
      answer:
        "Paste the link. Each parameter appears on its own line with its decoded value, and you can copy them all as JSON.",
    },
    {
      question: "Is it safe to remove utm_source and gclid?",
      answer:
        "Yes. They only serve statistics. If you run the website, keep them in the links of your own campaigns, because your reports depend on them.",
    },
    {
      question: "Does this page open the link?",
      answer:
        "No. It only takes the text apart. Nothing is loaded, so you can examine a link from a suspicious message.",
    },
    {
      question: "Can it show where a short link leads?",
      answer:
        "No. Only the service behind the short link knows the target, and finding out means opening it.",
    },
    {
      question: "What does %20 mean in a link?",
      answer:
        "It is an encoded space. Characters that aren't allowed in a link are written as % and two hex digits. In the query, a + usually stands for a space as well.",
    },
  ],
});
