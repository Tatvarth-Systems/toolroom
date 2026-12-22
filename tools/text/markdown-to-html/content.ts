import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste Markdown, open a .md file such as a README, or press Sample.",
    "Choose whether to remove unsafe HTML, add heading IDs, treat single line breaks as breaks, or make a full page.",
    "Switch between the HTML and a preview of how it looks.",
    "Copy the HTML, download it as a file, or copy the formatted result to paste into an email or a document.",
  ],
  sections: [
    {
      heading: "From Markdown to HTML you can publish",
      paragraphs: [
        "Paste any Markdown and the HTML appears as you type. The converter follows GitHub Flavored Markdown, so tables (with column alignment), task lists, strikethrough, fenced code blocks with their language kept as a `language-` class, and bare web addresses all come through. The output is plain, readable HTML with no classes or inline styles added, ready for a CMS, a static site, a help centre or an email template that brings its own styles.",
      ],
      table: {
        caption: "What the converter writes",
        head: ["Markdown", "HTML"],
        rows: [
          ["`## Setup`", '`<h2 id="setup">Setup</h2>`'],
          ["`**Save** now`", "`<p><strong>Save</strong> now</p>`"],
          ["`- [x] Done`", "a list item with a ticked, disabled checkbox"],
          ["`| Qty |` with `| ---: |`", '`<td align="right">` cells'],
          ["```` ```js ```` code fence", '`<pre><code class="language-js">`'],
        ],
      },
    },
    {
      heading: "Options that matter",
      paragraphs: [
        "Heading IDs gives every heading an anchor the way GitHub does: lower case, punctuation removed and spaces turned into hyphens, with `-1`, `-2` added to repeats. Links such as `#installation` and a table of contents then work in the HTML. Untick it if your site adds its own IDs.",
        "Line breaks as `<br>` turns a single line break into a visible break, as GitHub does in comments and issues. Normally Markdown joins lines that aren't separated by a blank line into one paragraph, which is right for READMEs and documents. Full HTML page wraps the result in a complete page with a title taken from the first heading and a small stylesheet that follows the reader's light or dark setting, so the downloaded file opens nicely on its own.",
      ],
    },
    {
      heading: "Safe HTML by default",
      paragraphs: [
        "Markdown allows raw HTML, which means a Markdown file from someone else can carry a `<script>` tag, an `onerror` attribute on an image or a `javascript:` link. Remove unsafe HTML, on by default, cleans the output with DOMPurify, the sanitiser used by many large sites, and the summary names exactly what was taken out. Ordinary HTML such as `<details>`, `<kbd>` or `<sup>` is kept.",
        "Untick it only for Markdown you wrote yourself and trust, such as a page that needs its own embed code. The preview is always cleaned, so nothing in the Markdown can run on this page either way. Pictures from other websites aren't loaded in the preview, keeping your browser from contacting them, but they stay in the HTML.",
        "Need to tidy or indent the result? Run it through the [HTML Formatter](/tools/html-formatter). To write and preview Markdown with a toolbar, use the [Markdown Editor](/tools/markdown-editor), and to go back from HTML, use [HTML to Markdown](/tools/html-to-markdown).",
      ],
    },
  ],
  useCases: [
    "Publishing a README or documentation page on a site that takes HTML.",
    "Pasting Markdown-written content into a CMS, help centre or newsletter tool.",
    "Turning release notes written in Markdown into an HTML email or web page.",
    "Checking that Markdown from someone else doesn't hide scripts before publishing it.",
  ],
  faq: [
    {
      question: "Is the HTML safe to publish?",
      answer:
        "With Remove unsafe HTML ticked, scripts, event handlers such as onclick, javascript: links, frames and style blocks are removed, and the summary lists what was taken out.",
    },
    {
      question: "Does it convert GitHub tables and task lists?",
      answer:
        "Yes. It follows GitHub Flavored Markdown, so tables with alignment, task lists, strikethrough, fenced code blocks and automatic links are all converted.",
    },
    {
      question: "Why do my line breaks disappear?",
      answer:
        "In Markdown, lines without a blank line between them form one paragraph. Leave a blank line between paragraphs, or tick Line breaks as <br> to keep every break.",
    },
    {
      question: "Can I get a complete HTML file?",
      answer:
        "Yes. Tick Full HTML page to wrap the result in a page with a title from your first heading and simple styles, then download it and open it in any browser.",
    },
  ],
});
