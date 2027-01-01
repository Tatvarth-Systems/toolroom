import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop an upright video or picture. It opens on your device.",
    "Choose where you will post. All of them shows what is hidden in at least one app.",
    "Play the video and look for text, faces and logos in the shaded areas.",
    "Press Check a text or logo and move the box over it to see how much each app covers.",
    "Save the overlay and lay it over your project in a video editor.",
  ],
  sections: [
    {
      heading: "What covers an upright video",
      paragraphs: [
        "Reels, TikTok and Shorts fill the whole phone screen with your video and then put their own things on top: the name of the account, the caption, the sound, and a column with buttons for likes and comments. Text that looked fine in the editor disappears behind them.",
        "The lower third is the usual trap, because that is where subtitles go. The middle, slightly above the center, is free in every app, so put the one line that everybody has to read there.",
      ],
    },
    {
      heading: "Where the figures come from",
      paragraphs: [
        "Google and Meta print numbers, both for ads. Google's drawing for upright YouTube ads, which also run in Shorts, keeps 288 pixels free at the top, 672 at the bottom, 48 on the left and 192 on the right. [Meta's guide](https://www.facebook.com/business/ads-guide/update/image/instagram-reels) asks for about 14% at the top, 35% at the bottom and 6% at each side, for Reels and Stories alike. TikTok offers templates to download, but we found no numbers on its pages. The figures for TikTok and for ordinary stories are the ones most widely used, and the page marks them as approximate.",
      ],
      table: {
        caption: "Covered edges on a screen of 1080 × 1920 pixels",
        head: ["App", "Top", "Bottom", "Left", "Right"],
        rows: [
          ["Instagram and Facebook Reels", "270", "672", "65", "65"],
          ["Instagram and Facebook Stories", "270", "384", "65", "65"],
          ["TikTok", "240", "660", "120", "120, and 300 beside the buttons"],
          ["YouTube Shorts", "288", "672", "48", "192"],
        ],
      },
    },
    {
      heading: "A guide, not a guarantee",
      paragraphs: [
        "Phones differ in height, apps move their buttons, and a long caption takes more room than a short one. Most of these figures were made for ads, which carry an extra button and therefore cover more than an ordinary post. If your text is clear of the shaded areas here, it has a good margin. Still, look at the preview in the app before you publish.",
        "The overlay is a see-through PNG of 1080 × 1920 pixels. Put it on the top track of your editor while you work, and remember to hide it before you export.",
      ],
    },
  ],
  useCases: [
    "Placing subtitles so that they don't end up behind the caption.",
    "Checking a finished video before it is posted in four apps.",
    "Giving a video editor an overlay instead of a long explanation.",
    "Finding a spot for the logo that stays visible in every app.",
  ],
  faq: [
    {
      question: "What is the safe zone of a Reel?",
      answer:
        "Meta advises for ads to leave 14% free at the top, 35% at the bottom and 6% at each side. On 1080 × 1920 pixels that leaves an area of about 950 × 980 pixels. Ordinary reels have no such button, so this leaves a margin.",
    },
    {
      question: "Is one zone safe in all apps?",
      answer:
        "Yes. Choose All of them. What isn't shaded there is free in Reels, Stories, TikTok and Shorts by the figures on this page.",
    },
    {
      question: "Is my video uploaded?",
      answer:
        "No. Your browser plays the file directly from your device, so even a large video opens at once and never leaves it.",
    },
    {
      question: "Why doesn't my iPhone video play?",
      answer:
        "iPhones often record in HEVC, and not every browser can play it. Try Safari, or choose Most Compatible under Camera, Formats in the settings of the phone before you record.",
    },
    {
      question: "Does this work for ads?",
      answer:
        "As a first check. For ads, use the official preview in the ads manager as well, since extra buttons and labels depend on the kind of ad.",
    },
    {
      question: "Is this page connected to these apps?",
      answer:
        "No. It is independent of Instagram, Facebook, TikTok and YouTube.",
    },
  ],
});
