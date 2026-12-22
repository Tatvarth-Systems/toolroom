import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your HTML or drop a file. A whole page or a small fragment both work.",
    "Choose the indentation and whether long lines should wrap.",
    "For tags with many attributes, try One per line.",
    "Copy the result or download it as a file.",
  ],
  sections: [
    {
      heading: "One pass for the whole page",
      paragraphs: [
        "Real pages mix three languages. This formatter indents the HTML, and also lays out the CSS in `<style>` and the JavaScript in `<script>`, each by its own rules. That makes it useful for minified pages, email templates and markup copied from a page builder, where everything sits on one line.",
        "Nested tags become visible as steps, so you can see which `</div>` closes which box, and where one is missing: the indentation no longer returns to the left edge at the end.",
      ],
    },
    {
      heading: "Spaces that show on the page",
      paragraphs: [
        "In HTML a line break between two words or two inline tags is shown as a space. Splitting `<b>Tool</b>Room` over two lines would put a gap in the middle of the word. The formatter knows which tags are inline, such as `<a>`, `<b>` and `<span>`, and doesn't add space between them where there was none.",
        "The contents of `<pre>` and `<textarea>` are never touched, because every space in them is visible. One thing to watch is CSS: if your stylesheet turns block elements into inline ones, a new line between them can show as a small gap.",
      ],
      table: {
        caption: "What is moved and what is left alone",
        head: ["Part of the page", "What happens"],
        rows: [
          [
            "Block tags such as `<div>` and `<li>`",
            "Each on its own line, indented",
          ],
          ["Inline tags such as `<a>` and `<b>`", "Kept in the line of text"],
          ["`<pre>` and `<textarea>`", "Left exactly as they are"],
          ["`<style>` and `<script>`", "Formatted as CSS and JavaScript"],
        ],
      },
    },
    {
      heading: "Templates and components",
      paragraphs: [
        "Template tags such as `{{ user.name }}`, `<?php … ?>` and `<%= … %>` are kept, so you can format Handlebars, PHP, EJS and similar files. Check the result where a template tag opens an element that another one closes, since the formatter can't run the template.",
        "JSX looks like HTML but is JavaScript, so use a JavaScript formatter such as Prettier for it. To turn a drawing into a component, there is [SVG to JSX](/tools/svg-to-jsx).",
      ],
    },
    {
      heading: "It formats, it doesn't repair",
      paragraphs: [
        "Browsers accept broken HTML and guess what was meant. The formatter doesn't close missing tags or correct nesting, because a wrong guess would change your page. If the layout of the result looks odd from some point on, look at that point for a tag that isn't closed.",
        "To make a stylesheet smaller for a live site, use the [CSS Minifier](/tools/css-minifier). For text that should appear as code on a page, encode it with the [HTML Entity Encoder](/tools/html-entity-encoder).",
      ],
    },
  ],
  useCases: [
    "Reading the source of a page that was minified.",
    "Cleaning up an email template exported from a newsletter tool.",
    "Finding a missing closing tag that breaks a layout.",
    "Students learning how the parts of a page are nested.",
  ],
  faq: [
    {
      question: "How do I beautify HTML code?",
      answer:
        "Paste it on the left. The indented version appears on the right straight away, with any CSS and JavaScript inside it formatted too.",
    },
    {
      question: "Can it unminify HTML?",
      answer:
        "Yes, it brings back line breaks and indentation. Comments that were removed when the page was minified can't be restored, and shortened names in scripts stay short.",
    },
    {
      question: "Will formatting change how my page looks?",
      answer:
        "Normally not. The exception is block elements that your CSS displays inline, where a new line between two tags can appear as a small gap.",
    },
    {
      question: "Does it work with Vue, PHP or Handlebars files?",
      answer:
        "Yes, for the markup in them. Template tags are kept as they are. For JSX, use a JavaScript formatter instead.",
    },
    {
      question: "Is my code sent to a server?",
      answer:
        "No, the formatting is done by your browser. Nothing you paste leaves your device.",
    },
  ],
});
