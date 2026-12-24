import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write or paste your text. An empty line starts a new slide.",
    "Make the first line of each slide its heading. Lines with a dash become a list.",
    "Pick a look and a shape, and add your name or logo.",
    "Read through the slides and shorten what is marked as too small.",
    "Save the PDF, and add it on LinkedIn as a document to a new post.",
  ],
  sections: [
    {
      heading: "Why LinkedIn wants a PDF",
      paragraphs: [
        "LinkedIn shows documents as pages to swipe through. Such a post is commonly called a carousel, although you upload an ordinary file. The slides made here become the pages of one PDF, each page in the shape of a slide and without a white edge.",
        "LinkedIn's [help page](https://www.linkedin.com/help/linkedin/answer/a518909) allows up to 100 MB and 300 pages. You will stay far below both. It also says that a document can't be exchanged after it was posted, and that members can download it. Read all slides once more before you publish.",
      ],
    },
    {
      heading: "Writing first, design second",
      paragraphs: [
        "In most programs you start with an empty slide and push boxes around. Here you only write. The first slide becomes a cover with large letters, the others get a heading and a text, and a slide with a single line is set large. Each text gets the size that fits, and all slides share the same edges and colors.",
        "If a slide holds too much, the letters shrink and a note below the preview names it. Split it with an empty line. One thought for each slide is a good rule.",
      ],
      table: {
        caption: "A plan for eight slides",
        head: ["Slide", "Content"],
        rows: [
          ["1", "The question or the result, in up to eight words"],
          ["2", "Who it is for, or why it matters"],
          ["3 to 7", "One step or example each"],
          ["8", "A summary, or a question for the comments"],
        ],
      },
    },
    {
      heading: "More than LinkedIn",
      paragraphs: [
        "Save pictures gives you the same slides as single files in a ZIP. Instagram takes up to 20 of them in one post, and the portrait shape suits its feed.",
        "The words on the slides are part of a picture, in the PDF too. Screen readers can't read them, so put the main points into the text of your post. This page isn't connected to LinkedIn and doesn't post anything.",
      ],
    },
  ],
  useCases: [
    "Turning a blog article into a post that people can swipe through.",
    "Explaining a process step by step.",
    "Sharing the main points of a talk or a report.",
    "Making handouts with one idea on each page.",
  ],
  faq: [
    {
      question: "How do I upload a carousel to LinkedIn?",
      answer:
        "Start a post on a computer, choose to add a document, select the PDF and give it a title. The pages then appear side by side.",
    },
    {
      question: "Which shape is best?",
      answer:
        "Portrait takes up the most room in the feed on a phone. Square works too. Landscape suits slides that you also want to present.",
    },
    {
      question: "How many slides can I make?",
      answer:
        "Up to 40 at once. For a post, five to ten are easier to finish reading.",
    },
    {
      question: "Can I change single slides?",
      answer:
        "You change their text, and the layout follows. For a slide with its own design, use the [Social Image Maker](/tools/social-image-maker) and add it with [Images to PDF](/tools/images-to-pdf).",
    },
    {
      question: "Can I edit the slides later?",
      answer:
        "Keep your text. Paste it again, and the slides are there in a few seconds. The PDF itself holds finished pictures.",
    },
    {
      question: "Is my text uploaded?",
      answer: "No. Slides and PDF are made in your browser.",
    },
  ],
});
