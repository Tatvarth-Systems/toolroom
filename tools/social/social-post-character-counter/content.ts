import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type your post or paste it, or press Sample to see how it works.",
    "Look at the bars: each platform shows how much of its limit you have used.",
    "Switch to Titles or Bios when you write a video title, a pin title or a profile text.",
    "If a bar is red, the part that doesn't fit is marked below your text.",
    "Check the preview to see which words show before `more`, then copy the text.",
  ],
  sections: [
    {
      heading: "One text, many ways of counting",
      paragraphs: [
        "Platforms don't agree on what a character is, so one post can fit in one place and be too long in another, even at the same limit. X gives each emoji the weight of two characters, and does the same for Chinese, Japanese and Korean letters. Every link counts as 23 there, whether it is short or fills three lines. In Hindi, X counts vowel signs on their own, which makes `नमस्ते` six characters.",
        "Threads follows another idea: its rules for apps count an emoji by its size in bytes, so a single 😀 takes four. Bluesky counts what you see, so a family emoji made of seven parts is one. Mastodon counts links as 23 and leaves out the server name of a mention. This counter applies each of these rules to the same text at the same time.",
        "Some platforms publish a limit but not how they count. For those the tool takes most emoji for two characters or more, which is on the careful side. If the bar says your text fits, a surprise is unlikely when you post it.",
      ],
      table: {
        caption: "How the same text counts on four platforms",
        head: ["Text", "X", "Threads", "Bluesky", "Mastodon"],
        rows: [
          ["`Hello`", "5", "5", "5", "5"],
          ["`😀`", "2", "4", "1", "1"],
          ["`日本語`", "6", "3", "3", "3"],
          ["A link with 90 characters", "23", "90", "90", "23"],
        ],
      },
    },
    {
      heading: "Which limits are official",
      paragraphs: [
        "Most limits here come from pages that the platforms publish themselves, checked in December 2026. A few, such as the length of a Facebook post or an X bio, are widely reported, but we found no official page that states them. Those are labelled, so you know which numbers to treat with care.",
        "Limits also depend on where you post. Paid X accounts can write longer posts, and a Mastodon server can set its own limit. The figures here are the ones for ordinary accounts. The names of the platforms belong to their owners, and this tool isn't connected to any of them.",
      ],
    },
    {
      heading: "The first line does the work",
      paragraphs: [
        "Instagram and LinkedIn show only the beginning of a post in the feed, followed by a link to read on. No platform publishes the exact place, since it depends on the screen and on how wide the letters are. The preview cuts at a typical length: about 125 characters for Instagram, and about 210 characters or three lines for LinkedIn.",
        "Put the reason to read into that part. If a text is too long for X, Threads or Bluesky, the [Thread Splitter](/tools/thread-splitter) divides it into posts that fit. For plain counts of words, letters and bytes, use the [Character Counter](/tools/character-counter).",
      ],
    },
  ],
  useCases: [
    "Marketers who publish the same announcement on five platforms.",
    "Shop owners who want to know if a post in Hindi or Marathi fits on X.",
    "Video makers checking a title and a description before they upload.",
    "Writers trimming a bio to the last character.",
  ],
  faq: [
    {
      question: "How many characters can I use in a post on X?",
      answer:
        "A standard account has 280. Emoji and Chinese, Japanese or Korean letters use two each, and every link uses 23. This tool counts that way, so the number should match the one X shows.",
    },
    {
      question: "How many hashtags does Instagram allow?",
      answer:
        "Instagram's help page says you can use up to 5 tags on a post. Older guides still mention 30. The counter shows a note as soon as a post has more than 5.",
    },
    {
      question: "Why does my post fit on Bluesky but not on X?",
      answer:
        "Bluesky allows 300 characters and counts each emoji as one. X allows 280 and counts each emoji as two. A post with many emoji can therefore pass on one and fail on the other.",
    },
    {
      question: "Can you see what I write?",
      answer:
        "No. The counting runs in your browser, and the text isn't sent or saved. When you close the page, it is gone.",
    },
  ],
});
