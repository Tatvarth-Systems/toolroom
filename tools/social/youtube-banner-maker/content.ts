import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a look. Its words already lie in the part that every device shows.",
    "Write the name of your channel and one short line about it.",
    "Choose a color, a gradient or a wide photo with a calm middle.",
    "Look at the previews for computer, tablet, phone and TV.",
    "Download the banner and add it in YouTube Studio under the settings of your channel.",
  ],
  sections: [
    {
      heading: "One picture, four different crops",
      paragraphs: [
        "A channel banner is the oddest format on YouTube. You upload a picture in the shape of a TV screen, but only TVs show all of it. Computers cut it down to a thin strip, and phones take only the middle of that strip. A name that was placed nicely in the upper third is gone on nearly every device.",
        "The frames on the canvas show these strips while you design. The inner frame matters most: what lies there is seen everywhere. The rest of the picture should look good, but it mustn't carry anything people need to know.",
      ],
    },
    {
      heading: "Which figures are official",
      paragraphs: [
        "Google's [help page](https://support.google.com/youtube/answer/10456525) names the smallest size, the recommended size, the largest file and the safe area. The safe area is given for the smallest size, so we scaled it up for the recommended one. The strips for computers and tablets aren't on that page. They are widely used figures, and YouTube may change them at any time.",
      ],
      table: {
        caption: "Parts of a banner of 2560 × 1440 pixels",
        head: ["Device", "Visible part", "Source"],
        rows: [
          ["TV", "2560 × 1440", "Official"],
          ["Computer", "about 2560 × 423", "Widely used"],
          ["Tablet", "about 1855 × 423", "Widely used"],
          ["Safe area, all devices", "about 1544 × 422", "Official, scaled up"],
        ],
      },
    },
    {
      heading: "What belongs in a banner",
      paragraphs: [
        "Say what the channel is about and, if you keep to it, when new videos appear. A visitor who knows that there is a new experiment every Friday has a reason to subscribe. Leave out links and social media handles, since nobody can click on a picture. YouTube has its own place for links below the name of the channel.",
        "Photos with detail everywhere fight with the words. Choose one with sky, a wall or a table in the middle, or darken it with the slider. The file is kept below the limit of 6 MB. This page isn't connected to YouTube.",
      ],
    },
  ],
  useCases: [
    "Setting up a new channel.",
    "Announcing a fixed day for new videos.",
    "Replacing a banner whose text is cut off on phones.",
    "Preparing banners for several channels of one organization.",
  ],
  faq: [
    {
      question: "What size is a YouTube banner?",
      answer:
        "2560 × 1440 pixels are recommended, and at least 2048 × 1152 are required. The file may have up to 6 MB.",
    },
    {
      question: "Why does my banner look cut off?",
      answer:
        "Every device shows another part. Only the middle of about 1544 × 422 pixels is visible everywhere, so move all words there.",
    },
    {
      question: "Can I use a banner I already have?",
      answer:
        "Yes. Add it as a photo in the background and compare it with the frames.",
    },
    {
      question: "Does the profile picture cover the banner?",
      answer:
        "On YouTube the picture of the channel stands below the banner, so it doesn't cover it.",
    },
    {
      question: "Is anything uploaded or marked?",
      answer: "No. The banner is made in your browser, without a watermark.",
    },
  ],
});
