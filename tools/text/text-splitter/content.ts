import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the long text you want to split.",
    "Choose how to split: by characters to fit a limit, or by a number of words, lines or sentences per part.",
    "For characters, pick what the parts must fit, such as an X post or one SMS, or type your own length.",
    "Choose how to number the parts, then copy each part on its own, or copy or download them all.",
  ],
  sections: [
    {
      heading: "Splitting text to fit a character limit",
      paragraphs: [
        "Posts, messages and form fields have limits: 280 characters for an X post, 300 for Bluesky, 500 for Threads and 160 for a plain SMS. When your text is longer, it has to go out in parts, and cutting it by hand means counting and recounting. Choose Characters, pick the limit under Fit to, and the text is split into the fewest parts that each fit. Don't break words makes every cut at a space, so no word is split across two parts; only a single word longer than the whole limit, such as a very long link, is ever cut.",
        "Each place counts in its own way, and the parts follow it: X counts an emoji or a Hindi letter as two and any link as 23, Threads counts emoji by their size, and an SMS with Hindi or emoji holds 70 characters instead of 160. With Custom length, characters are counted the way people see them, so an emoji with a skin tone, a flag or an accented letter is one. Spaces at the start and end of each part are trimmed, so a part never begins with a stray space.",
      ],
    },
    {
      heading: "Numbered parts for threads",
      paragraphs: [
        "Numbering tells readers where they are in a thread. Pick Text (1/3) to add the count at the end of each part, 1/3 Text to put it first, or Part 1 of 3: Text for something more formal. When splitting by characters, the numbers are counted inside the limit, so a 280-character part with ` (2/5)` at the end is still at most 280 characters. The tool works out how many parts there will be first, because `(9/9)` is shorter than `(10/12)`, and adjusts the cuts to match.",
        "Each part shows its length next to the limit, and has its own Copy button, so you can post them one at a time without selecting text. Copy all parts puts every part on the clipboard with an empty line between them.",
      ],
      table: {
        caption: "Common limits to split for",
        head: ["Where", "Limit per part"],
        rows: [
          ["X post", "280 characters"],
          ["Bluesky post", "300 characters"],
          ["Threads post", "500 characters"],
          ["One SMS in plain letters", "160 characters"],
          ["Instagram caption", "2,200 characters"],
          ["LinkedIn post", "3,000 characters"],
        ],
      },
    },
    {
      heading: "Splitting by words, lines or sentences",
      paragraphs: [
        "Not every job is about characters. Split by Words to break an article into chunks of a few hundred words, for example to paste into an AI chat tool or a translation service that accepts limited input. Split by Lines to divide a long list or a CSV-style export into batches, such as 100 email addresses per group. Split by Sentences to keep every part made of complete sentences, which reads more naturally for scripts, subtitles and slides. Word splits keep the original spacing and line breaks inside each part; line splits leave out blank lines.",
        "A single SMS in Hindi or with emoji holds only 70 characters, not 160, so check messages in the [SMS Character Counter](/tools/sms-character-counter) before sending. For a thread whose posts end at full sentences, use the [Thread Splitter](/tools/thread-splitter), and to check a single post against many platform limits at once, the [Social Post Character Counter](/tools/social-post-character-counter), and to wrap text at a fixed width instead of splitting it, use the [Text Wrapper](/tools/text-wrapper).",
      ],
    },
  ],
  useCases: [
    "Turning a long announcement into a numbered thread for X, Threads or Bluesky.",
    "Breaking a long message into parts that each fit one SMS.",
    "Chunking an article or a transcript into pieces small enough for an AI tool or a translation box.",
    "Dividing a long list of contacts into batches of a fixed size.",
  ],
  faq: [
    {
      question: "How do I split text into a thread?",
      answer:
        "Paste your text, choose Characters and pick X, Threads or Bluesky under Fit to. Each part fits the limit, numbering included, and has its own Copy button.",
    },
    {
      question: "Does the 1/3 numbering count toward the limit?",
      answer:
        "Yes, when splitting by characters. The tool leaves room for the number in every part, so each labelled part still fits the limit you chose.",
    },
    {
      question: "Will it cut words in half?",
      answer:
        "No, not with Don't break words ticked. Parts end at a space. Only a single word longer than the whole limit, such as a long link, has to be cut.",
    },
    {
      question: "Can I split text into chunks for ChatGPT or other AI tools?",
      answer:
        "Yes. Split by Words with a few hundred to a few thousand words per part, or by characters with a custom length, then paste the parts one at a time.",
    },
  ],
});
