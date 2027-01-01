import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose between the cover of a person and that of a company page.",
    "Pick a look and write what you do in a few words.",
    "Set the background to a color, a gradient or a photo.",
    "Keep words out of the marked circle, where your photo will be.",
    "Compare with the preview for phones and download the picture.",
  ],
  sections: [
    {
      heading: "The corner that nobody plans for",
      paragraphs: [
        "LinkedIn puts your photo over the lower left of the cover. Many banners have a slogan there, and half of it is hidden. The words in the looks on this page start to the right of that corner. The marked circle shows roughly what gets covered on a computer.",
        "On a phone, the photo is large compared with the narrow cover, so it takes up more. The preview below the canvas shows this. LinkedIn publishes no figures for the overlap. Ours are estimates, and the overlap changes with the width of the window, so leave some room around the circle.",
      ],
    },
    {
      heading: "What to say in five seconds",
      paragraphs: [
        "The cover is the first thing on your profile, before anybody reads your headline. Say what you do for others instead of repeating your job title, which stands right below it. For a company, one clear sentence works better than a list of services.",
        "If you have nothing to say there, a quiet photo of your work, such as a workshop, a classroom or a building site, still beats the gray standard pattern. It also gives people something to talk about when they write to you.",
      ],
      table: {
        caption: "Covers on LinkedIn",
        head: ["Cover", "Pixels", "Largest file"],
        rows: [
          ["Personal profile", "1584 × 396", "8 MB"],
          ["Company page", "1512 × 256", "3 MB"],
        ],
      },
    },
    {
      heading: "Sizes from the source",
      paragraphs: [
        "These sizes come from LinkedIn's help pages for [profiles](https://www.linkedin.com/help/linkedin/answer/a568217) and for [company pages](https://www.linkedin.com/help/linkedin/answer/a563309). Many guides still give an older, smaller size for company covers, 1128 × 191.",
        "LinkedIn compresses what you upload. Its own advice is to prefer photos to logos, since fine lines and small letters suffer most. Use large words, and save as PNG if the edges look soft after uploading. This page isn't connected to LinkedIn, and you add the picture to your profile yourself.",
      ],
    },
  ],
  useCases: [
    "Telling visitors what you do before they scroll.",
    "Showing that you are looking for work or for new colleagues.",
    "Giving all members of a team a matching cover.",
    "Renewing the cover of a company page for a trade fair.",
  ],
  faq: [
    {
      question: "What size is a LinkedIn banner?",
      answer:
        "1584 × 396 pixels for a personal profile and 1512 × 256 for a company page, according to LinkedIn's help pages.",
    },
    {
      question: "Why is my banner blurry?",
      answer:
        "It was probably too small or was compressed heavily. Start with a large photo, use big letters and try PNG instead of JPG.",
    },
    {
      question: "Where should the text go?",
      answer:
        "To the right of the middle and not too close to the edges. The lower left belongs to your photo.",
    },
    {
      question: "Can I use the same cover for my profile and my company?",
      answer:
        "The shapes differ too much. Switch the size at the top: the words and colors come along, and you only adjust them.",
    },
    {
      question: "Is my photo uploaded?",
      answer:
        "No. The cover is made in your browser, and nothing is sent to us or to LinkedIn.",
    },
  ],
});
