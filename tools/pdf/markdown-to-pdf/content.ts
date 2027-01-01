import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your Markdown, or press Open files and choose the .md file together with its pictures.",
    "Look at the preview and pick paper, edges, font and letter size.",
    "Add page numbers, a contents list or a new page for each main heading if you like.",
    "Press Save as PDF. The print window of your browser opens with the finished pages.",
    "Choose Save as PDF as the printer, then save.",
  ],
  sections: [
    {
      heading: "Why it goes through the print window",
      paragraphs: [
        "Your browser is very good at setting text: it breaks lines well, joins letters correctly in Hindi, Arabic and other scripts, and keeps the words in the PDF as text. So this tool prepares the pages and lets the browser write the file. You can search and copy the text afterwards, links can be clicked, and the file stays small.",
        "In Chrome and Edge the choice is called Save as PDF, in Firefox Save to PDF. In Safari on a Mac, open the PDF menu of the print window. If the date and a web address show up at the edges, switch off Headers and footers there. They come from the browser, not from your text.",
      ],
    },
    {
      heading: "What is understood",
      paragraphs: [
        "What everyday Markdown on GitHub has: headings, lists, tables, task lists, quotes, code blocks and struck out text. Footnotes, alert boxes such as [!NOTE] and codes such as :smile: are printed as they are typed. Notes at the top of a file between two --- lines, as used by Jekyll, Hugo and Obsidian, are left out; a title in them becomes the file name. Long code lines wrap instead of running off the paper, and a table that needs a second page repeats its heading row.",
      ],
      table: {
        caption: "Ways to start a new page, each on a line of its own",
        head: ["Write", "Known from"],
        rows: [
          ["<!-- pagebreak -->", "Many Markdown editors"],
          ["\\newpage or \\pagebreak", "Pandoc and LaTeX"],
          [
            '<div style="page-break-after: always; break-after: page;"></div>',
            "Typora and VS Code add-ons",
          ],
        ],
      },
    },
    {
      heading: "Pictures in your text",
      paragraphs: [
        "A Markdown file only names its pictures, it doesn't contain them. Select the .md file and the pictures together, and each one goes to its place. Folders in the path don't matter, only the file name does. If a picture is still missing, the page tells you which one.",
        "Pictures that sit on other sites, such as build badges in a README, are not loaded. Fetching them would tell those sites that you are working on this text. A small box with the description takes their place.",
      ],
    },
    {
      heading: "Writing and going back",
      paragraphs: [
        "You can change the text right here and watch the page follow. For longer writing, the [Markdown Editor](/tools/markdown-editor) has a toolbar and can keep a draft. To go the other way and get Markdown out of a PDF, use [PDF to Text](/tools/pdf-to-text).",
      ],
    },
  ],
  useCases: [
    "Sending a README or a specification to someone who doesn't use Markdown.",
    "Handing in notes from Obsidian or VS Code as a PDF.",
    "Printing meeting minutes with page numbers.",
    "Turning an answer from an AI chat into a document you can share.",
  ],
  faq: [
    {
      question: "Is my text sent to a server?",
      answer:
        "No. The text is turned into pages in your browser, and your browser writes the PDF. Nothing is uploaded or stored.",
    },
    {
      question: "Can I still select and search text in the PDF?",
      answer:
        "Yes. The PDF holds real text, not a picture of the page. Entries in the contents list lead to their headings.",
    },
    {
      question: "Why are there no page numbers in my browser?",
      answer:
        "Page numbers need a print feature that Chrome and Edge have and some other browsers lack. The page tells you if yours can't do it. Headers and footers in the print window are a stand-in.",
    },
    {
      question: "Are formulas and diagrams supported?",
      answer:
        "Not yet. LaTeX formulas and Mermaid diagrams appear as the code you typed. Export them as pictures and link those pictures in the text.",
    },
    {
      question: "Does the preview show where pages end?",
      answer:
        "It shows page breaks that you asked for. Where text flows on to the next page is decided in the print window, which shows every page before you save.",
    },
    {
      question: "How do I do this on a phone?",
      answer:
        "Press Save as PDF as usual. On Android choose Save as PDF at the top of the print screen. On an iPhone, open the page preview in the print sheet and use Share to save it to Files.",
    },
  ],
});
