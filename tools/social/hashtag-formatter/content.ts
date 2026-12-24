import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Make hashtags to turn words into tags, or Pull out of posts to collect them.",
    "Paste your words, one phrase per line or with commas, or paste whole posts.",
    "Pick how the letters should look, such as a capital for each word.",
    "Choose one line for a caption, or one tag per line for a list.",
    "Copy the result, or download the counts as a CSV file.",
  ],
  sections: [
    {
      heading: "From words to working hashtags",
      paragraphs: [
        "A hashtag ends at the first character that isn't a letter, a digit or an underscore. That is why `#rock&roll` turns into `#rock`, and `#don't` into `#don`. The formatter takes such signs out before they do harm: spaces disappear, `&` becomes `and`, and an apostrophe is dropped so that the word stays whole. It accepts a list in any shape, with commas, line breaks or `#` signs that run together.",
        "The same tag in two spellings is one tag. Platforms don't care about capitals, so `#PuneFood` and `#punefood` lead to the same page. The first one is kept, and you see how many repeats were left out. Letters of other scripts work as well, so `शुभ दिवाली` becomes `#शुभदिवाली`.",
      ],
    },
    {
      heading: "Why a capital for each word helps",
      paragraphs: [
        "`#EachWordBig` isn't only a matter of taste. Screen readers use the capitals to find the words inside a tag and can read them out properly, while a tag in small letters often comes out as noise. Capitals also prevent unlucky readings, where the end of one word and the start of the next form a third one. Since platforms treat both spellings as the same, there is no reason not to use them.",
        "Words that are already written in their own way, such as `iPhone`, get only their first letter changed. Choose As typed when you want to keep every letter.",
      ],
    },
    {
      heading: "Collecting tags from posts",
      paragraphs: [
        "The second mode reads posts instead of lists. Paste your last fifty captions, an export from a planning tool or notes about a campaign, and you get every hashtag and mention with how often it was used, the most frequent first. That shows quickly which tags you lean on by habit, and which partners you forgot to mention.",
        "Email addresses aren't mistaken for mentions, and the part after `#` in a link isn't taken for a hashtag. The table can be saved as CSV for a spreadsheet.",
        "The tool doesn't suggest tags or show how popular they are, because that would need data from the platforms. It works only with what you give it. Keep in mind that Instagram allows 5 hashtags on a post, and that YouTube ignores all hashtags of a video that has more than 60. The [Instagram Caption Formatter](/tools/instagram-caption-formatter) puts them at the end of your caption.",
      ],
    },
  ],
  useCases: [
    "Social media managers cleaning up lists of tags for several clients.",
    "Event teams collecting the mentions from a day of posts.",
    "Shops turning product names into tags.",
    "Researchers counting hashtags in exported posts.",
  ],
  faq: [
    {
      question: "Do capital letters matter in hashtags?",
      answer:
        "Not for finding posts. Platforms treat #PuneFood and #punefood as the same tag. Capitals make tags easier to read, also for people who use a screen reader.",
    },
    {
      question: "Can hashtags have spaces or signs?",
      answer:
        "No. A hashtag ends at a space or a sign such as & or %. Letters, digits and underscores work. This tool joins the words and takes the signs out.",
    },
    {
      question: "How many hashtags should I use?",
      answer:
        "Instagram allows up to 5 on a post, according to its help page. Other platforms allow more, but a few that fit the topic are easier to read than a long block.",
    },
    {
      question: "Can it find popular hashtags for me?",
      answer:
        "No. That needs data from the platforms, and this tool works only in your browser with the words you enter.",
    },
  ],
});
