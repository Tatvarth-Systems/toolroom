import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your text, or write it in the box.",
    "Choose X, Threads, Bluesky or Mastodon.",
    "Decide where the numbers go, or leave them out.",
    "Put a line with `---` wherever you want a new post to begin.",
    "Copy the posts one by one. A tick shows which ones you have already copied.",
  ],
  sections: [
    {
      heading: "Posts that end where a thought ends",
      paragraphs: [
        "A thread reads badly when posts stop in the middle of a sentence. This splitter fills each post as far as the limit allows and then looks back for a good place to stop: the end of a paragraph first, then the end of a sentence, and only then a space between two words. It gives up looking once a post would be less than half full, so you don't end up with a trail of tiny posts.",
        "It never cuts through a word, an emoji or a link, unless one word alone is longer than a whole post. The numbers are counted too. If a thread grows from nine posts to ten, the longer numbers are taken into account and the text is divided again.",
      ],
    },
    {
      heading: "Counted by the platform's own rules",
      paragraphs: [
        "A splitter that simply counts letters gets threads wrong as soon as a link or an emoji appears. On X, a link uses 23 characters however long it is, and an emoji uses two. Mastodon also counts links as 23. Bluesky counts every visible character once, and links in full. The number under each post follows the platform you picked, and changes when you switch.",
        "The limits are the ones for ordinary accounts. If you pay for a longer limit on X, you may not need a thread at all, but shorter posts still give people more places to reply.",
      ],
      table: {
        caption: "Limits used for each post",
        head: ["Platform", "Characters per post", "How links count"],
        rows: [
          ["X", "280", "23 each"],
          ["Threads", "500", "In full"],
          ["Bluesky", "300", "In full"],
          ["Mastodon", "500", "23 each"],
        ],
      },
    },
    {
      heading: "Writing a thread people finish",
      paragraphs: [
        "Give the first post a line of its own. It is the only one most people see, so say what they will learn, and put `---` below it to keep it separate. After that, one idea for each post works well, because people reply to single posts and share them without the rest.",
        "Numbers at the end help readers see how far they are. Numbers at the start are easier to spot when posts get shared one at a time. To check how a single post does on other platforms, use the [Social Post Character Counter](/tools/social-post-character-counter). To cut text by words, lines or your own length, use the [Text Splitter](/tools/text-splitter).",
      ],
    },
  ],
  useCases: [
    "Writers turning a blog post into a thread.",
    "Teachers sharing a lesson in short steps.",
    "Teams posting a long notice or an incident update.",
    "Open-source projects announcing a release on Mastodon and Bluesky.",
  ],
  faq: [
    {
      question: "How do I post the thread on X?",
      answer:
        "Copy the first post and paste it into a new post. Press the plus button to add the next one, paste again, and repeat. Then publish all posts together.",
    },
    {
      question: "Do the numbers count toward the limit?",
      answer:
        "Yes. The splitter leaves room for them, so each post fits with its number included.",
    },
    {
      question: "Can I choose where a post ends?",
      answer:
        "Yes. Put a line with three dashes, ---, at that place. A new post starts there and the dashes are left out.",
    },
    {
      question: "Does this tool post for me?",
      answer:
        "No. It has no access to your accounts. You copy the posts and publish them yourself, and your text stays in your browser.",
    },
  ],
});
