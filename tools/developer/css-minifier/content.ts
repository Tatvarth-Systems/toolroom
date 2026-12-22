import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your CSS or drop a `.css` file.",
    "Leave Minify on for a smaller file, or choose Beautify to read a minified one.",
    "Keep licence comments ticked if you use someone else's library.",
    "Look at the sizes under the boxes, then copy or download the result.",
  ],
  sections: [
    {
      heading: "What is removed, and what isn't",
      paragraphs: [
        "A browser has to download and read your stylesheet before it shows the page, so a smaller file helps. The minifier takes out what only people need: comments, indentation, spaces around brackets and commas, the last semicolon and rules with nothing in them. It also writes some values in a shorter way.",
        "It is careful on purpose. Rules are never merged or reordered, and units aren't dropped, because such changes can alter a page in ways that are hard to find. The result does the same as the original.",
      ],
      table: {
        caption: "Examples of what is shortened",
        head: ["Before", "After"],
        rows: [
          ["`color: #ffffff;`", "`color:#fff`"],
          ["`margin: 0.5rem  auto;`", "`margin:.5rem auto`"],
          ["`.card > h2 , .panel`", "`.card>h2,.panel`"],
          ["`width: calc(100% - 2rem)`", "`width:calc(100% - 2rem)`"],
        ],
      },
    },
    {
      heading: "Spaces that have to stay",
      paragraphs: [
        "Some minifiers break styles by removing a space that matters. Inside `calc()`, a plus or minus needs a space on both sides. In a selector, `.menu :hover` and `.menu:hover` are two different things. Text in quotes, addresses in `url()` and escaped class names such as `.sm\\:flex` must not be touched at all. These are all kept.",
        "Custom properties such as `--brand` get special care, as scripts can read them as text. Only the spacing around their values is reduced.",
      ],
    },
    {
      heading: "Minified size and gzip size",
      paragraphs: [
        "Most servers compress files before sending them, so the figure that visitors feel is the one marked with gzip. Minifying and compressing work together: gzip handles repeated text well, but comments still cost space until they are removed.",
        "If your site is built with Vite, Next.js or a similar tool, its production build minifies CSS already, and there is no need to do it by hand. This page is for everything else: a theme, a landing page, an email or a snippet for a site builder.",
      ],
    },
    {
      heading: "Sass, Less and mistakes in the file",
      paragraphs: [
        "Compile Sass and Less to CSS first. The `//` comments they allow aren't part of CSS, where they make the browser skip the rule that follows, so the minifier stops and points to the first one. Nested rules, now a normal part of CSS, work fine.",
        "It also stops at a bracket, quote or comment that is never closed, and names the line. To put a small image straight into your CSS, convert it with the [Base64 Encoder](/tools/base64-encoder).",
      ],
    },
  ],
  useCases: [
    "Site owners shrinking the stylesheet of a theme that has no build step.",
    "Reading the CSS of a live site by beautifying its minified file.",
    "Finding the unclosed bracket that makes half a stylesheet stop working.",
    "Fitting styles into the custom CSS box of a site builder with a length limit.",
  ],
  faq: [
    {
      question: "How do I minify CSS?",
      answer:
        "Paste your stylesheet on the left and copy the small version from the right. Save it as a separate file, such as styles.min.css, and keep the original for editing.",
    },
    {
      question: "Can minifying break my site?",
      answer:
        "It shouldn't, since only comments, spacing and longer ways of writing the same value are changed. If your original has a mistake such as a missing bracket, you get an error instead of a broken file.",
    },
    {
      question: "How do I unminify CSS?",
      answer:
        "Choose Beautify. Every declaration gets its own line again. Comments that were removed earlier can't be brought back.",
    },
    {
      question: "Why are some comments still there?",
      answer:
        "Comments that start with /*! usually hold a licence that asks to be kept. Untick the box to remove them as well.",
    },
    {
      question: "Does it remove unused CSS?",
      answer:
        "No. That needs your pages as well, to see which classes are used. The Coverage panel in Chrome's developer tools can show you.",
    },
  ],
});
