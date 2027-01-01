import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste SVG code, or drop an SVG file on the box.",
    "Compare the pictures before and after, and read whether any pixels changed.",
    "Lower the number of decimals step by step while the picture still looks right.",
    "Copy the code or save the smaller file.",
  ],
  sections: [
    {
      heading: "What makes SVG files so large",
      paragraphs: [
        "An SVG is text, and drawing programs write a lot of it. They store which layer was open, how far you had zoomed in and what the file was called on your computer. None of that is needed to show the picture. Sometimes it is even something you would rather not publish.",
        "The second part is numbers. A curve saved as `12.500000,34.249998` looks no different from `12.5 34.25` but takes twice the space. The optimizer shortens numbers, joins shapes that belong together and drops everything that can't be seen. It is based on SVGO, the open-source tool many developers use.",
      ],
      table: {
        caption: "What the settings do",
        head: ["Setting", "Leave it on when"],
        rows: [
          [
            "Remove scripts",
            "The file is only a picture, which is nearly always",
          ],
          ["Keep the title", "The code goes straight into a web page"],
          [
            "Keep IDs and classes",
            "Your CSS or JavaScript refers to them. Hidden and empty parts stay too",
          ],
          ["Drop width and height", "CSS decides how large the picture is"],
          ["Readable code", "You want to edit the code by hand"],
        ],
      },
    },
    {
      heading: "How many decimals are enough",
      paragraphs: [
        "Three decimals are a safe start. For icons on a grid of 24 by 24, two are usually enough. A large illustration measured in thousands of units often gets by with one or none. If you go too low, curves become bumpy and thin lines shift.",
        "You don't have to guess. The page draws both versions, compares them pixel by pixel and tells you how much has changed. A few changed pixels along an edge can't be seen. Have a closer look at the pictures from about one percent.",
      ],
    },
    {
      heading: "What it can't fix",
      paragraphs: [
        "If a photo is embedded in the SVG, the file stays large. The page tells you when that is the case. Real text needs its font on the device of every visitor, so turn text into paths in your drawing program before you export a logo.",
        "Files with animations or with styles for dark mode deserve a careful look. The comparison only sees one still picture. For a React project, take the finished code to [SVG to JSX](/tools/svg-to-jsx). A file with many icons as symbols keeps all of them, together with their IDs. For programs that don't open SVG, there is [SVG to PNG](/tools/svg-to-png).",
      ],
    },
  ],
  useCases: [
    "Making logos and icons lighter before they go on a website.",
    "Removing file names and editor data before sharing a drawing.",
    "Cleaning up icons before they are pasted into HTML.",
    "Checking a downloaded SVG for scripts.",
  ],
  faq: [
    {
      question: "Will my SVG look different afterwards?",
      answer:
        "It shouldn't. The page compares both versions and shows the share of changed pixels. If it isn't zero and you can see a difference, allow more decimals.",
    },
    {
      question: "Why does the file still open at the right size?",
      answer:
        "The viewBox always stays, so the picture can be scaled without being cropped. Width and height are only removed if you ask for it.",
    },
    {
      question: "Is it safe to use an SVG from the internet?",
      answer:
        "An SVG can contain scripts, which matters when its code is pasted into a page. This tool removes script tags, event handlers and javascript links, but it isn't a security check. Use files from sources you trust, and show others with an img tag, where scripts don't run.",
    },
    {
      question: "Why are there two file sizes?",
      answer:
        "Most web servers compress SVG before sending it. The second pair of numbers is closer to what visitors download, and the saving there is often smaller than on disk.",
    },
  ],
});
