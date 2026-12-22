import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste HTML code, or copy part of a web page, an email or a Google Doc and paste it straight into the box.",
    "Choose the Markdown style you prefer for headings, bullets, bold, italic, code blocks and links.",
    "Decide whether tables become Markdown tables and whether images are kept.",
    "Copy the Markdown or download it as a .md file.",
  ],
  sections: [
    {
      heading: "Paste formatted text, get Markdown",
      paragraphs: [
        "You don't need the HTML source. When you copy part of a web page, an email, a Google Doc or a Word document, the clipboard holds a formatted version alongside the plain text, and pasting into this box reads that formatted version. Headings, bold and italic, links, lists, quotes, code and tables come through as Markdown, ready for a README, a docs site, Obsidian, Notion or a static site generator. You can also paste HTML code or open an .html file.",
        "Google Docs writes bold and italic as styles rather than tags and wraps everything copied in a bold tag that isn't bold; the converter reads the styles, so only the text that looked bold becomes `**bold**`. Word's hidden markup, empty `<o:p>` tags and conditional comments are dropped. Scripts, style sheets, frames, drawings and form controls are removed too, so only the content is left.",
      ],
    },
    {
      heading: "Choose your Markdown style",
      paragraphs: [
        "Markdown often has two ways to write the same thing. Pick `#` headings or underlined ones, `-`, `*` or `+` for bullets, `_` or `*` for italic, `**` or `__` for bold, fenced or indented code blocks, and inline links or numbered references collected at the end. The defaults match what GitHub, Prettier and most style guides use. Lists use a single space after the marker, numbered lists keep the number they start from, and nested lists are indented to line up under their parent's text.",
      ],
      table: {
        caption: "How common HTML is written",
        head: ["HTML", "Markdown"],
        rows: [
          ["`<h2>Pricing</h2>`", "`## Pricing`"],
          ["`<strong>Free</strong> trial`", "`**Free** trial`"],
          ['`<a href="/faq">FAQ</a>`', "`[FAQ](/faq)`"],
          ["`<del>₹999</del> ₹799`", "`~~₹999~~ ₹799`"],
          ['`<input type="checkbox" checked>` in a list', "`- [x] item`"],
          ['`<pre><code class="language-py">`', "a ```` ```py ```` fence"],
        ],
      },
    },
    {
      heading: "Tables, images and links",
      paragraphs: [
        "Tables become GitHub-style Markdown tables, with alignment read from the `align` attribute or the `text-align` style. Markdown tables can't merge cells, so a cell that spans columns is followed by empty cells to keep the columns lined up, a `|` inside a cell is escaped, and line breaks in a cell become `<br>`. Email layouts often put tables inside tables just to position things; those are read as ordinary blocks rather than squeezed into one giant table. Untick Tables as Markdown to keep tables as HTML, which most Markdown renderers display as they are.",
        "Images become `![alt text](address)`. Pictures pasted from some apps arrive as very long `data:` addresses; untick Keep images to leave them out. Links are kept exactly as written, so relative links such as `/pricing` stay relative. For plain text without any Markdown marks, use [HTML to Text](/tools/html-to-text), and to check how the result looks, paste it into the [Markdown Editor](/tools/markdown-editor).",
      ],
    },
  ],
  useCases: [
    "Moving blog posts or help articles from a CMS to a Markdown-based docs site.",
    "Turning a Google Doc into Markdown for a README or a wiki.",
    "Saving a web page or an email as Markdown notes in Obsidian or Notion.",
    "Converting HTML tables into Markdown tables for documentation.",
  ],
  faq: [
    {
      question: "How do I convert a Google Doc to Markdown?",
      answer:
        "Select the text in Google Docs, copy it, and paste it into the box here. The formatting is read from the clipboard, so headings, bold, lists, links and tables become Markdown.",
    },
    {
      question: "Can I convert a whole web page?",
      answer:
        "Yes. Select the part of the page you want, copy and paste it, or paste the page's HTML source. Scripts, styles, form controls and frames are removed.",
    },
    {
      question: "What happens to tables with merged cells?",
      answer:
        "Markdown tables can't merge cells, so a cell spanning columns is followed by empty cells to keep columns lined up. Untick Tables as Markdown to keep complex tables as HTML.",
    },
    {
      question: "Is the HTML I paste sent anywhere?",
      answer:
        "No. The conversion happens in your browser, and nothing you paste is uploaded or stored, so it's safe for internal documents and private emails.",
    },
  ],
});
