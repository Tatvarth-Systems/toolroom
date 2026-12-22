import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste HTML code into the left box, open a saved `.html` file, or copy part of a web page or email and paste it straight in.",
    "Choose whether links keep only their words or also show the address in brackets.",
    "Read the plain text on the right, with paragraphs, lists and table rows on their own lines.",
    "Copy the text or download it as a `.txt` file.",
  ],
  sections: [
    {
      heading: "What the converter keeps and what it removes",
      paragraphs: [
        "Every tag is removed, along with things that are never meant to be read: scripts, styles, the page head, comments, inline SVG drawings and embedded frames. What is left is the text a visitor would see, laid out so it still makes sense. Paragraphs, headings, quotes and tables are separated by an empty line, while `<br>` tags, list items, table rows and `<div>` blocks start a new line.",
        "Lists keep their shape: bulleted items start with `•`, numbered items with `1.`, `2.` and so on, and nested lists are indented. Table cells are separated by a tab, so you can paste a converted table into Excel or Google Sheets and each value lands in its own column. Text inside `<pre>` blocks keeps its spacing exactly, which matters for code samples. HTML entities are turned back into characters, so `&amp;` becomes `&` and `&#8377;` becomes `₹`.",
      ],
      table: {
        caption: "How HTML elements become plain text",
        head: ["HTML", "Plain text"],
        rows: [
          [
            "`<p>`, `<h1>` to `<h6>`, `<table>`",
            "Own block, with an empty line around it",
          ],
          ["`<br>`, `<li>`, `<tr>`, `<div>`", "A new line"],
          ["`<li>` in `<ul>` / `<ol>`", "`• item` / `1. item`"],
          ["`<td>`, `<th>`", "Cells separated by a tab"],
          ['`<a href="…">words</a>`', "`words`, or `words (address)`"],
          ['`<img alt="…">`', "The alt text, if you keep it"],
          ["`<script>`, `<style>`, comments", "Removed completely"],
        ],
      },
    },
    {
      heading: "Copying from a web page or an email",
      paragraphs: [
        "You don't need to view a page's source. Select part of any web page, an email in Gmail or Outlook, or a Word document, copy it and paste it into the left box. When you copy, your browser stores an HTML version of the selection alongside the plain one, and this tool reads the HTML version. The box shows that HTML and the result on the right is clean text with the structure kept, which is often tidier than what a normal paste gives you.",
        "This is handy for turning a newsletter into plain text, pulling the words out of a product page, or getting a readable copy of an email with tracking links and styling stripped away.",
      ],
    },
    {
      heading: "Links and images",
      paragraphs: [
        "Link text only keeps the words of each link, which reads naturally. Text and address adds the link in brackets, like `full range (https://example.com/monsoon)`, so nothing is lost, which suits plain-text emails and notes. Links that point to a spot on the same page (`#top`) or run a script are written as text only. Email links show just the address.",
        "Images can't become text, but many have a description in their `alt` attribute for screen readers. With Use image descriptions on, that description is written where the image was. Turn it off for pages that use decorative images with unhelpful descriptions.",
      ],
    },
    {
      heading: "Private by design",
      paragraphs: [
        "The HTML is read in your browser and never sent anywhere, and nothing in it is run: scripts are removed as text, not executed, and images and other files it points to are not loaded. That makes it safe for internal pages, customer emails and code from a staging site. To tidy the text afterwards, the [Text Cleaner](/tools/text-cleaner) removes curly quotes and hidden characters. To read or format the HTML itself, use the [HTML Formatter](/tools/html-formatter), or decode just its entities with the [HTML Entity Encoder](/tools/html-entity-encoder).",
      ],
    },
  ],
  useCases: [
    "Marketers making a plain-text version of an HTML newsletter.",
    "Writers pulling the text out of a web page or CMS export to edit it.",
    "Developers stripping tags from HTML stored in a database or API response.",
    "Analysts copying a web table into a spreadsheet as tab-separated values.",
  ],
  faq: [
    {
      question: "How do I remove all HTML tags from text?",
      answer:
        "Paste the HTML into the left box. Every tag is removed and the readable text appears on the right, with paragraphs and lists still on separate lines.",
    },
    {
      question: "Does it keep line breaks and paragraphs?",
      answer:
        "Yes. Paragraphs and headings are separated by an empty line, and br tags, list items, table rows and div blocks each start a new line.",
    },
    {
      question: "Can I keep the links?",
      answer:
        "Choose Text and address and each link's address is written in brackets after its words. Link text only drops the addresses.",
    },
    {
      question: "Is it safe to paste HTML with scripts in it?",
      answer:
        "Yes. The HTML is never rendered or run. Scripts, styles and comments are removed as text, and nothing the page links to is loaded.",
    },
    {
      question: "Can I convert a saved web page file?",
      answer:
        "Yes. Use Open file to choose a .html or .htm file, or drop it on the box. It is read on your device and converted straight away.",
    },
  ],
});
