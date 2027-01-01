import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Start typing Markdown, open a .md file, or press Sample to see an example.",
    "Select text and use the toolbar, or press Ctrl+B, Ctrl+I and Ctrl+K (⌘ on a Mac) for bold, italic and links.",
    "Watch the preview update as you write, or switch to Write or Preview to give one of them the whole width.",
    "Tick Keep draft in this browser if you want to come back to it later.",
    "Copy or download the Markdown, the HTML, or formatted text to paste into an email or a document.",
  ],
  sections: [
    {
      heading: "A Markdown editor that stays out of the way",
      paragraphs: [
        "Markdown is plain text with a few marks for formatting: `#` for headings, `**` for bold, `-` for lists and `[text](link)` for links. It's how README files, GitHub issues, documentation sites, Notion, Obsidian, Reddit and many CMSs expect text to be written. This editor shows the formatted result next to what you type, so you can check a README or a set of notes before you publish them.",
        "The toolbar adds headings, bold, italic, strikethrough, links, code, quotes, bulleted, numbered and task lists, tables and horizontal lines. Each button works on the selected text, and the ones for bold, italic, strikethrough, headings, quotes and lists also remove what they added. Press Enter at the end of a list item and the next bullet, number or checkbox is added for you; press Enter on an empty item to end the list. Every change, including Clear, can be undone with Ctrl+Z or ⌘Z.",
      ],
      table: {
        caption: "Markdown at a glance",
        head: ["You type", "You get"],
        rows: [
          ["`## Heading`", "A second-level heading"],
          ["`**bold**` and `_italic_`", "Bold and italic text"],
          ["`[ToolRoom](https://example.com)`", "A link"],
          ["`- [ ] Task`", "A checkbox list item"],
          ["`| a | b |` rows", "A table"],
          ["Three backticks around lines", "A code block"],
        ],
      },
    },
    {
      heading: "GitHub flavoured Markdown",
      paragraphs: [
        "The preview follows GitHub Flavored Markdown, the version most sites use: tables with column alignment, task lists, strikethrough with `~~`, web addresses that become links on their own, and fenced code blocks. Headings get the same anchors GitHub gives them, so a link such as `[Setup](#setup)` jumps to that heading in the preview. Code blocks are shown in a monospaced font without colour highlighting, and footnotes, maths and diagrams are shown as plain text.",
        "You can mix HTML into Markdown, for example `<details>` for a section that opens on click. Anything that could run code, such as a `<script>` tag, an `onclick` attribute or a `javascript:` link, is removed before the preview is drawn and from the HTML you export. Pictures linked from other websites aren't loaded in the preview, so nothing you paste makes your browser contact another site; they still appear in the HTML you export and wherever you publish it.",
      ],
    },
    {
      heading: "Saving and exporting your work",
      paragraphs: [
        "Nothing you write is uploaded. If you tick Keep draft in this browser, the text is saved in this browser's own storage as you type and is there the next time you open the editor on this device. Untick it to delete the saved copy. Without it, closing the tab discards the text, so download it first if you need it.",
        "Download .md saves the Markdown file itself. Download .html saves a complete web page with readable styles that follow the reader's light or dark setting, titled from your first heading. Copy HTML gives you the HTML for a CMS or a template, and Copy formatted puts the rendered text on the clipboard, so headings, bold, lists, links and tables paste properly into Gmail, Outlook, Google Docs or Word. The word count and reading time under the editor count only the words a reader sees, not the Markdown marks.",
        "To convert existing files in one step, use [Markdown to HTML](/tools/markdown-to-html), or go the other way with [HTML to Markdown](/tools/html-to-markdown) to turn a web page or a Google Doc into Markdown you can edit here.",
      ],
    },
  ],
  useCases: [
    "Writing and checking a README before pushing it to GitHub or GitLab.",
    "Drafting documentation, release notes or a blog post in Markdown.",
    "Writing notes in Markdown and pasting them, formatted, into an email or Google Docs.",
    "Learning Markdown with the result shown beside every change.",
  ],
  faq: [
    {
      question: "Is my text uploaded or stored anywhere?",
      answer:
        "No. The editor and preview run in your browser. Your text is saved only if you tick Keep draft in this browser, and then only in this browser's storage on this device.",
    },
    {
      question: "Does it support GitHub Markdown?",
      answer:
        "Yes. Tables, task lists, strikethrough, automatic links, fenced code blocks and GitHub-style heading anchors all work. Footnotes and maths are shown as plain text.",
    },
    {
      question:
        "How do I paste Markdown into Gmail or Google Docs with formatting?",
      answer:
        "Write or paste the Markdown here, then press Copy formatted and paste into the email or document. Headings, bold, lists, links and tables keep their formatting.",
    },
    {
      question: "Why don't images from other websites show in the preview?",
      answer:
        "The page doesn't load anything from other sites, so nothing you paste can contact them. The images are still in the HTML you export and will show where you publish it.",
    },
    {
      question: "Can I undo a change made with the toolbar?",
      answer:
        "Yes. Toolbar buttons, shortcuts, Sample and Clear all edit the text the same way typing does, so Ctrl+Z or ⌘Z undoes them one step at a time.",
    },
  ],
});
