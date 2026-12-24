import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick one of the ready-made looks, or start with only a text.",
    "Choose where the picture will appear. The size follows from that.",
    "Tap a text to change its words, font, color and size, and drag it to its place.",
    "Set the background to a color, a gradient or a photo of your own, and add a logo.",
    "Download the picture as JPG or PNG.",
  ],
  sections: [
    {
      heading: "One design, many sizes",
      paragraphs: [
        "Announcements rarely go to one place only. Finish the picture for your main platform, save it, then choose the next size. Texts, colors, photo and logo come along and are fitted to the new shape. You only move what doesn't sit well, for example when a tall story turns into a flat cover.",
        "All sizes come from the [Social Image Size Guide](/tools/social-image-size-guide), which names the source of each. Where a platform limits the size of the file, the picture is compressed just enough to be accepted.",
      ],
    },
    {
      heading: "The guides show what gets lost",
      paragraphs: [
        "Some places don't show the whole picture. Profile photos are cut to a circle, a channel banner on YouTube is only seen in full on a TV, and Reels and TikTok lay their buttons over an upright picture. For these sizes a guide appears over your design. It isn't saved with the picture, and you can switch it off.",
      ],
      table: {
        caption: "What to look out for",
        head: ["Picture", "Keep in mind"],
        rows: [
          ["Story or reel", "Leave the top and the lower third free of text"],
          ["Profile photo", "Corners disappear, so put a logo in the middle"],
          ["YouTube banner", "Text belongs inside the frame in the middle"],
          ["Link preview", "Shown small, so five or six words are enough"],
        ],
      },
    },
    {
      heading: "Text that can be read on a phone",
      paragraphs: [
        "A picture that is 1080 pixels wide shrinks to the width of a hand. Letters that look generous on a large monitor become hard to read there. Hold your phone at arm's length: if you can't read the smallest line, make it larger or remove it. Usually one large line, one small one and the logo are enough.",
        "Contrast matters just as much. On a photo, darken the background with the slider, or give the text a box or an outline. Screen readers can't read words inside a picture, so repeat the message in the post or in its alternative text.",
        "There is no watermark on the result, and no account is needed. The example texts are only placeholders for your own.",
      ],
    },
  ],
  useCases: [
    "Announcing opening hours, an offer or an event without a design program.",
    "Making matching covers for several profiles.",
    "Turning a tip or an answer into a picture that can be shared.",
    "Preparing notices for a school, a club or a neighborhood group.",
  ],
  faq: [
    {
      question: "Is there a watermark?",
      answer:
        "No. The picture contains only what you put on it, and you can use it for business too.",
    },
    {
      question: "Can I use my own font?",
      answer:
        "Not at the moment. There are three plain typefaces, one for headlines and four that look like handwriting.",
    },
    {
      question: "Can I go back to a design later?",
      answer:
        "Only while the page is open, since nothing is stored. Save the picture before you leave. The page asks if you try to close it with unsaved changes.",
    },
    {
      question: "What if I need another size?",
      answer:
        "Make the picture in the closest shape and bring it to your size with the [Image Resizer](/tools/image-resizer).",
    },
    {
      question: "Should I save as JPG or PNG?",
      answer:
        "JPG for photos, since the file is much smaller. PNG for plain colors and text, because edges stay perfectly sharp.",
    },
    {
      question: "Are my photos and logo uploaded?",
      answer: "No. The picture is put together by your browser on your device.",
    },
  ],
});
