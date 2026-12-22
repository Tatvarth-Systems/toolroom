import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Escape to make HTML show as text, or Unescape to turn entities back into characters.",
    "Paste your text or code.",
    "When escaping, choose whether to change only the five special characters or everything outside plain ASCII.",
    "Pick how entities are written: names, decimal numbers or hex numbers.",
    "Copy the result, or press Swap to check that it converts back.",
  ],
  sections: [
    {
      heading: "Why HTML needs escaping",
      paragraphs: [
        "A browser reads `<` as the start of a tag. To show a tag as text, in a tutorial, a code sample or a support article, the `<` has to be written as `&lt;`. The five characters that matter are `&`, `<`, `>`, `\"` and `'`. Escape those and any text can be placed safely in the body of a page or inside a quoted attribute.",
        "Escaping is also the basic defence against cross-site scripting. If a comment containing a script tag is printed into a page without escaping, the browser runs it. Templating systems such as React, Vue, Django and Jinja in Flask escape values for you, so on a live site rely on those and use this tool for one-off snippets.",
      ],
    },
    {
      heading: "Names, decimal and hex",
      paragraphs: [
        "The same character can be written three ways, and browsers treat them the same. Names are the easiest to read, but not every character has one. The rupee sign, for example, only has numbers, so the tool uses the decimal form when you ask for names and there isn't one.",
        "Pages saved as UTF-8 can hold characters such as é, ₹ or हिन्दी directly, with no entities at all. Escaping everything outside ASCII is only useful when text passes through an old system or an email template that damages those characters.",
      ],
      table: {
        caption: "One character, three ways to write it",
        head: ["Character", "Name", "Decimal", "Hex"],
        rows: [
          ["<", "`&lt;`", "`&#60;`", "`&#x3C;`"],
          ["©", "`&copy;`", "`&#169;`", "`&#xA9;`"],
          ["€", "`&euro;`", "`&#8364;`", "`&#x20AC;`"],
          ["₹", "none", "`&#8377;`", "`&#x20B9;`"],
          ["👋", "none", "`&#128075;`", "`&#x1F44B;`"],
        ],
      },
    },
    {
      heading: "Fixing text that shows &amp;amp; or &#39;",
      paragraphs: [
        "When a page shows `&amp;` or `&#39;` to visitors, the text was escaped twice: once when it was saved and again when it was displayed. Paste it into Unescape and convert once to see what was stored. If entities remain, an Unescape again button appears; each pass removes one layer.",
        "Product feeds, RSS and exported blog posts are common places to find this. The lasting fix is to store plain text and escape it only at the moment it is put into HTML.",
      ],
    },
    {
      heading: "What this doesn't cover",
      paragraphs: [
        "HTML escaping is right for HTML and XML text. It is wrong for other places: a value going into a link needs the [URL Encoder](/tools/url-encoder), and one going into a JavaScript or SQL string needs the [String Escape](/tools/string-escaper) tool. Text placed inside a script tag or an unquoted attribute isn't made safe by HTML escaping.",
        "The non-breaking space, `&nbsp;`, decodes to a real non-breaking space, which looks like an ordinary one but doesn't match it in a search.",
      ],
    },
  ],
  useCases: [
    "Technical writers showing HTML or JSX code in an article.",
    "Developers cleaning up feed or CMS text full of `&#8217;` and `&nbsp;`.",
    "Email designers keeping symbols intact in older email clients.",
    "Students learning why a tag in their page text disappears.",
  ],
  faq: [
    {
      question: "How do I show HTML code on a web page without it running?",
      answer:
        "Escape it, then put the result inside a pre or code element. The browser shows the tags as text because each < is now written as an entity.",
    },
    {
      question: "What is &nbsp;?",
      answer:
        "A non-breaking space. It looks like a normal space, but the line never wraps at it and several in a row aren't collapsed into one.",
    },
    {
      question: "Why does an apostrophe become &#39; and not &apos;?",
      answer:
        "The name &apos; isn't part of HTML 4, so some older software doesn't know it. The number works everywhere. Both are understood when unescaping.",
    },
    {
      question: "Does it know all HTML5 entity names?",
      answer:
        "Yes when unescaping, because your browser is asked about the less common ones. When escaping, it uses the 252 names from HTML 4 and falls back to numbers for everything else.",
    },
  ],
});
