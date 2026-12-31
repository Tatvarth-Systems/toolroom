import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write your post, or paste a draft.",
    "Select a few words and press B for bold or I for italic.",
    "Select lines to turn them into bullets, numbers, arrows or ticks.",
    "Look at the preview to see what shows before `more`.",
    "Press Copy for LinkedIn and paste the post into LinkedIn.",
  ],
  sections: [
    {
      heading: "How bold text gets into a LinkedIn post",
      paragraphs: [
        "The box for a LinkedIn post has no button for bold or italic. What it does accept is any character from Unicode, the standard list of letters that phones and computers share. That list holds extra alphabets for mathematics, among them a complete set of bold and slanted Latin letters. This formatter swaps your plain letters for those, so the look stays when you paste the text.",
        "The result is not formatting in the usual sense. `𝗕` is another character than `B`, just as `Б` is. That is why it works in posts, comments, headlines and messages, and why it comes with the drawbacks below. Underline and strikethrough work differently: they add a thin line as an extra character behind each letter.",
      ],
    },
    {
      heading: "Use it for a few words only",
      paragraphs: [
        "Screen readers, which blind people use, may read styled letters one at a time, call them mathematical symbols, or skip them. Search has trouble with them too, so a bold job title or product name may not be found. Keep names, links, hashtags and anything important in plain letters.",
        "A bold first line and one or two highlights are enough. If you have been handed a post in which everything is bold, press Remove formatting without selecting anything, and the whole text turns plain again. Letters outside the English alphabet, such as `é`, `ñ` or Hindi, have no bold twin in Unicode, so they stay as they are.",
        "Styled letters also use up more room. A bold letter takes two places instead of one, and the counter below the box includes that. LinkedIn's help page gives 3,000 characters as the most for a post.",
      ],
    },
    {
      heading: "The lines before the cut",
      paragraphs: [
        "In the feed, LinkedIn shows the first few lines of a post and hides the rest behind a link. The preview cuts after about 210 characters or three lines, which is typical for a phone. LinkedIn doesn't publish an exact figure, so leave a little room. Short lines and an empty line after the opening make people more likely to see that there is more.",
        "To see how the same text does on X or Threads, open the [Social Post Character Counter](/tools/social-post-character-counter). The [Readability Checker](/tools/readability-checker) finds sentences that are too long. This page isn't connected to LinkedIn, whose name belongs to its owner.",
      ],
    },
  ],
  useCases: [
    "Founders and freelancers who write their own LinkedIn posts.",
    "Recruiters highlighting the role and place in a job post.",
    "Marketing teams preparing posts for colleagues.",
    "Anyone who wants a headline or an About text with a clean list.",
  ],
  faq: [
    {
      question: "Is it safe to use bold text on LinkedIn?",
      answer:
        "Styled letters are ordinary Unicode characters, and LinkedIn accepts them. We know of no rule against them. Use them sparingly, because screen readers and search handle them badly.",
    },
    {
      question: "Why do some letters stay plain?",
      answer:
        "Unicode has bold and italic forms only for the 26 English letters and Greek, and bold ones for digits. Accented letters and other alphabets have none, and this tool leaves Greek alone, so they are left as they are.",
    },
    {
      question: "Why do I see boxes instead of letters?",
      answer:
        "The device lacks a font with these characters. That happens on some older phones and computers, and your readers may see the same. Plain text always works.",
    },
    {
      question: "Can I use the text in comments and in my headline?",
      answer:
        "Yes. The letters can be pasted wherever LinkedIn takes text. Keep your name in plain letters, so that people can find you.",
    },
  ],
});
