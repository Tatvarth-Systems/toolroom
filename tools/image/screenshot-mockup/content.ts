import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a screenshot, or paste it from the clipboard.",
    "Choose what goes around it: browser, window, laptop, phone, tablet or nothing.",
    "Pick a background and set space and shadow.",
    "Choose a shape if the picture is for a slide or a post.",
    "Download it, or several at once as a ZIP.",
  ],
  sections: [
    {
      heading: "Why a bare screenshot looks unfinished",
      paragraphs: [
        "A screenshot has no edge. On a white page a white app runs out into nothing, and readers can't tell where your article ends and the program begins. A frame, some space and a soft shadow solve that, and the picture says at once what it shows: a website, a phone app or a program.",
        "On a product page or in a store listing, frames also bring order. Five screenshots with the same background and the same space look like a series, even when they were taken on different days.",
      ],
    },
    {
      heading: "Choosing the frame",
      paragraphs: [
        "Take the frame that fits the screenshot, since the picture is never stretched or cropped to suit a device. A tall screenshot in a phone looks right, a wide one gives a phone lying on its side. For a part of a page, a plain window or no frame at all is more honest than a laptop.",
        "The devices are simple drawings and don't copy a certain brand or model, so they won't look dated next year. In the browser, you can write your own address. A short one without https:// is easiest to read.",
      ],
      table: {
        caption: "Settings to start from",
        head: ["For", "Around it", "Shape"],
        rows: [
          ["Blog post or manual", "Window or browser", "Follows the picture"],
          ["Slides", "Laptop or browser", "16:9"],
          ["Link preview of a website", "Browser", "1200 × 630"],
          ["Post about an app", "Phone", "4:5 or 1:1"],
          ["Story", "Phone", "9:16"],
          ["Your own layout", "Any", "Follows the picture, see-through"],
        ],
      },
    },
    {
      heading: "Sharp results and private data",
      paragraphs: [
        "The screenshot keeps its own pixels and only gains room around it, so text stays sharp. PNG is chosen for that reason. If the file gets too heavy for a website, save it as WebP. To reach an exact size, such as 1200 × 630 pixels, choose the shape here and finish with the [Image Resizer](/tools/image-resizer).",
        "Look closely before you publish. Names, email addresses, open tabs and account numbers are easy to miss in your own screenshot. Cover them with the [Screenshot Annotator](/tools/screenshot-annotator) first, where you can also add arrows and numbered steps.",
      ],
    },
  ],
  useCases: [
    "Presenting a new feature on a product page.",
    "Making pictures for a portfolio or a case study.",
    "Giving screenshots in a manual one common look.",
    "Creating a link preview for a website or a repository.",
  ],
  faq: [
    {
      question: "How do I put a screenshot into a phone frame?",
      answer:
        "Take the screenshot on your phone, drop it here and choose Phone. The frame adapts to its proportions.",
    },
    {
      question: "Can I have a see-through background?",
      answer:
        "Yes. Choose the field with the checkerboard among the backgrounds, and save as PNG or WebP.",
    },
    {
      question: "Can I remove the address from the browser?",
      answer:
        "Yes. Empty the field, or choose Window, which has only the bar with three buttons.",
    },
    {
      question: "Will the result look like an iPhone or a MacBook?",
      answer:
        "No. The frames are neutral on purpose, so they stand for any phone or laptop.",
    },
    {
      question: "Can I frame several screenshots alike?",
      answer:
        "Yes. Drop them together. Each gets the same frame, background and space, and you save all of them as a ZIP.",
    },
  ],
});
