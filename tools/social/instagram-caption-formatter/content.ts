import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write or paste your caption, with empty lines where you want them.",
    "Choose what holds the empty lines open. The invisible character suits most captions.",
    "Tick Move hashtags to the end to gather them in one block.",
    "Check the bars for length, hashtags and mentions.",
    "Copy the caption and paste it into Instagram.",
  ],
  sections: [
    {
      heading: "Why line breaks go missing",
      paragraphs: [
        "You leave space between two paragraphs, publish, and the caption comes out as one solid block. The usual cause can't be seen: a space after the last word of a line, often added by the keyboard after an emoji or a full stop, or an empty line that gets dropped along the way when text passes through a notes app or a planning tool.",
        "This formatter takes out spaces at the end of every line. Then it puts something into each empty line, so there is nothing left to drop. The invisible character is an empty Braille cell, `U+2800`. It looks like nothing, but an app doesn't treat it as a space. If it ever shows up as a small box on a device, choose the dot or the bullet instead, which people have used for years.",
        "Recent versions of Instagram keep empty lines better than older ones did. If your captions already come out right, choose Leave empty, and the tool only cleans up the ends of the lines.",
      ],
    },
    {
      heading: "Hashtags: five, not thirty",
      paragraphs: [
        "For years the limit was 30 hashtags, and many guides still say so. Instagram's help page now says you can use up to 5 tags on a post. The bar turns red when a caption has more, so you can drop the weakest ones before you publish.",
        "Moving the hashtags to the end keeps the text easy to read. The tool collects them in the order you wrote them and leaves out repeats, whatever their capitals. A hashtag inside a sentence leaves its word behind, so `fresh #bread today` still reads `fresh bread today`. To clean up a longer list first, use the [Hashtag Formatter](/tools/hashtag-formatter).",
      ],
      table: {
        caption: "Limits for one Instagram post",
        head: ["What", "Most"],
        rows: [
          ["Caption", "2,200 characters"],
          ["Hashtags", "5"],
          ["Mentions", "20"],
        ],
      },
    },
    {
      heading: "What people see before they tap",
      paragraphs: [
        "In the feed, a caption is cut after about two lines, or roughly 125 characters. Instagram doesn't publish the exact place. The preview shows a typical cut, so you can check that the opening makes sense by itself. Start with the offer, the question or the place, and leave the thanks and the hashtags for later.",
        "For the picture above the caption, [Fit Image Without Cropping](/tools/fit-image-without-cropping) brings any photo to 4:5 with nothing cut off. This tool isn't connected to Instagram, whose name belongs to its owner.",
      ],
    },
  ],
  useCases: [
    "Shops writing captions with prices, times and an address on separate lines.",
    "Creators who draft in a notes app and lose their paragraphs.",
    "Social media managers preparing captions for clients.",
    "Anyone cutting an old block of 30 hashtags down to 5.",
  ],
  faq: [
    {
      question: "How do I add line breaks to an Instagram caption?",
      answer:
        "Write the caption here with empty lines between the paragraphs, then press Copy caption and paste it into Instagram. The empty lines hold an invisible character, so they aren't dropped.",
    },
    {
      question: "Is the invisible character allowed?",
      answer:
        "Yes, it is an ordinary Unicode character, the empty Braille cell. It counts toward the 2,200 characters like any other, one for each empty line.",
    },
    {
      question: "Does it work for bios and comments?",
      answer:
        "The spacing works wherever Instagram takes several lines of text, so you can use it for a bio too. The bars show the limits for captions. A bio is much shorter, at about 150 characters.",
    },
    {
      question: "Is my caption saved?",
      answer:
        "No. It stays in this browser tab and is gone when you close it. Keep a copy if you want to post it later.",
    },
  ],
});
