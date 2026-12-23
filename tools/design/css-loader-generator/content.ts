import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose one of the eight loaders.",
    "Set the color, size and speed.",
    "Match the page color in the preview to your own page.",
    "Copy the HTML and the CSS, and remove the element when loading is done.",
  ],
  sections: [
    {
      heading: "Which loader for which wait",
      paragraphs: [
        "A loader answers one question: is something happening? For very short waits it does more harm than good. If the answer usually comes within half a second, show nothing at first, because a spinner that flashes up briefly makes a page feel slower.",
        "For lists, cards and articles, a placeholder in the shape of the content works better than a spinner. People see what is coming, and the page doesn't jump when it arrives. If a task takes longer than about ten seconds, show real progress or at least say what is going on.",
      ],
      table: {
        caption: "A loader for every place",
        head: ["Loader", "Fits"],
        rows: [
          ["Ring, comet", "Buttons, small panels, whole pages"],
          ["Dots, bars", "Chats, voice input, playful apps"],
          ["Pulse", "Searching for a place or a device"],
          ["Line", "The top edge of a page or card"],
          ["Placeholder", "Text, pictures and lists"],
        ],
      },
    },
    {
      heading: "One element, no image",
      paragraphs: [
        "Every loader here is a single `div`. The dots and bars aren't separate elements, but small gradients in the background whose position or size changes. The comet is a round gradient with a hole cut into it by a mask. So there is nothing to download, and the loader is there as soon as the page is.",
        "Ring, comet, pulse and tile only turn, grow or fade. Browsers leave that to the graphics chip, so they keep running smoothly even while the page is busy. The others redraw a small area, which is fine for one or two of them. For a long list of placeholders, keep the number on screen low.",
      ],
    },
    {
      heading: "Loaders for everyone",
      paragraphs: [
        'Somebody who listens to a page can\'t see a spinner. The HTML therefore has a role and a label, which screen readers can pick up as "Loading". Put the finished content in place of the loader, so that the message goes away as well.',
        "Constant movement makes some people feel unwell. If they have asked their device for less motion, the code runs the loader at a quarter of its speed. It still shows that something is happening, but in a calm way. Make sure the color stands out from the page too, at least 3:1 in the [Contrast Checker](/tools/contrast-checker).",
      ],
    },
  ],
  useCases: [
    "Showing that a form is being sent.",
    "Filling a page with grey placeholders until the data arrives.",
    "Replacing an old loading GIF with a sharp, light version.",
    "Adding a loading bar to the top of a web app.",
  ],
  faq: [
    {
      question: "How do I center the loader on the page?",
      answer:
        "Put it into an element with display: grid, place-items: center and min-height: 100vh.",
    },
    {
      question: "How do I show it only while something loads?",
      answer:
        "With a little JavaScript: set the hidden attribute on the loader when the data has arrived. The code here doesn't change the display property, so hidden works without extra rules.",
    },
    {
      question: "Can I use two different loaders on one page?",
      answer:
        "Yes, but rename one of them. Change loader to another word everywhere in its CSS, including the name after @keyframes, and in its HTML.",
    },
    {
      question: "Can I put a loader inside a button?",
      answer:
        "Yes. Use a ring of 16 to 20 pixels with a line width of 2 and the text color of the button. Disable the button in the meantime so that nobody sends the form twice.",
    },
  ],
});
