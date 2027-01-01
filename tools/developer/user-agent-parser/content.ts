import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open the page to see the user agent of your own browser.",
    "Paste another one to look it up, or press an example.",
    "Paste many lines, or a piece of a server log, to get a table with counts.",
    "Read the notes, which say what the text can't tell you.",
  ],
  sections: [
    {
      heading: "What a user agent is",
      paragraphs: [
        "Your browser introduces itself to every website with one line of text. It was meant to help websites, but over the years every browser copied parts of the others so that it wouldn't be turned away. That is why Chrome also mentions Mozilla, WebKit and Safari.",
        "This page looks for the parts that really identify the browser and ignores the rest. It also names the engine that draws the page, which matters more than the brand when something looks wrong: Edge, Opera and Samsung Internet all use the same engine as Chrome.",
      ],
    },
    {
      heading: "What it no longer tells you",
      paragraphs: [
        "To make tracking harder, browsers now send fixed values. A user agent is fine for statistics and for finding bots, but not for exact versions.",
      ],
      table: {
        caption: "Values that aren't what they seem",
        head: ["In the text", "What it really means"],
        rows: [
          ["`Windows NT 10.0`", "Windows 10 or Windows 11"],
          ["`Mac OS X 10_15_7`", "Any newer version of macOS, or an iPad"],
          ["`iPhone OS 18_…` with `Version/26` or higher", "iOS 26 or newer"],
          ["`Android 10; K`", "Any Android version and any phone, in Chrome"],
          ["`Chrome/160.0.0.0`", "Version 160; the zeros are always there"],
        ],
      },
    },
    {
      heading: "Finding bots in your log",
      paragraphs: [
        "Paste the lines of an access log in the usual combined format. The page takes the user agent out of each line, counts equal ones and sorts them. Search engines, AI crawlers, SEO tools, link previews and scripts are named with their kind, so you can see how much of your traffic isn't human.",
        "A user agent is easy to fake. Anybody can call their program Googlebot. Before you give a crawler special treatment, compare its IP address with the list the operator publishes.",
      ],
    },
    {
      heading: "Better ways to detect a browser",
      paragraphs: [
        'If you write a website, ask for the feature rather than the browser. `@supports` in CSS and a check such as `"share" in navigator` in JavaScript keep working when new browsers appear.',
        "To test how a server treats other clients, send your own user agent with a header from the [cURL Builder](/tools/curl-builder).",
      ],
    },
  ],
  useCases: [
    "Finding out which browser a customer with a problem uses.",
    "Seeing which AI crawlers visit a website.",
    "Telling support your browser and version.",
    "Checking that a rule for bots matches the right ones.",
  ],
  faq: [
    {
      question: "What is my user agent?",
      answer:
        "It is shown in the box when you open the page, together with the browser, system and device it stands for.",
    },
    {
      question: "Why does it say Windows 10 when I have Windows 11?",
      answer:
        "Both send the same text. In Chrome and Edge, this page can also ask the browser directly and then shows your real system.",
    },
    {
      question: "Can a user agent identify me?",
      answer:
        "Not by itself, because a great many people send the same one. Combined with other details it can help to recognise a device.",
    },
    {
      question: "How do I recognise Googlebot?",
      answer:
        "Its text contains Googlebot. That alone proves nothing, so check that the IP address belongs to Google.",
    },
    {
      question: "Is my user agent or log sent to you?",
      answer:
        "The text you paste stays in your browser. Your browser sends its own user agent to every website you visit, including this one.",
    },
  ],
});
