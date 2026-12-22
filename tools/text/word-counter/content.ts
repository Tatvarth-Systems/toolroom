import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type in the box above, or paste text from a document, email or web page.",
    "Watch the word, character, sentence and paragraph counts update as you type.",
    "Check the reading and speaking time estimates to see how long your text takes to get through.",
    "Use Top keywords to spot words you repeat too often, then copy the text or clear the box to start again.",
  ],
  sections: [
    {
      heading: "What the word counter measures",
      paragraphs: [
        "The counter shows seven numbers at once: words, characters with and without spaces, sentences, paragraphs, and estimated reading and speaking time. Everything updates as you type, so you can watch a draft move toward a limit instead of checking it at the end.",
        "Words are found using your browser's built-in language rules rather than by splitting on spaces. That means punctuation is never counted as a word, contractions like `don't` count once, and text in languages that don't use spaces between words is still counted sensibly. Characters are counted the way people see them, so an emoji or an accented letter counts as one character even when it is stored as several code points.",
        "A paragraph is any block of text separated by a blank line. A single line break, such as in an address or a poem, stays part of the same paragraph.",
      ],
    },
    {
      heading: "How reading and speaking time are estimated",
      paragraphs: [
        "Reading time assumes an average silent reading speed of 238 words per minute, a figure drawn from a large review of reading-speed research on adults reading non-fiction. Speaking time uses 140 words per minute, a comfortable pace for presentations, podcasts and speeches.",
        "Treat both as estimates. Technical writing and dense material read slower, while light conversational text reads faster. For a talk, add time for pauses, slides and questions. To hear how a script sounds before you deliver it, have your device read it with [Text to Speech](/tools/text-to-speech), and check that it is easy to follow with the [Readability Checker](/tools/readability-checker).",
      ],
    },
    {
      heading: "Why word and character limits matter",
      paragraphs: [
        "Essays, applications and journal submissions usually come with word limits, and going over can cost marks or get a submission rejected. Search snippets, ad copy, SMS messages and social posts are limited by characters instead, which is why the counter shows both, with and without spaces. To check text against a specific limit, such as a meta description, an X post or a Google Ads headline, use the [Character Counter](/tools/character-counter), which has those limits built in.",
        "The top keywords list helps with a different problem: repetition. If one word dominates the list, your reader will notice it too. Common filler words such as `the` and `and` are left out so the words you actually chose stand out. For every word with its keyword density, plus repeated two- and three-word phrases, open the [Word Frequency Counter](/tools/word-frequency-counter).",
      ],
    },
    {
      heading: "Your text stays on your device",
      paragraphs: [
        "The counter runs entirely in your browser. Nothing you type or paste is uploaded, stored or logged, which makes it safe for unpublished drafts, coursework and confidential documents. Once the page has loaded it even keeps working without an internet connection.",
      ],
    },
  ],
  useCases: [
    "Students checking an essay or assignment against a word limit.",
    "Writers and editors tracking the length of articles and chapters.",
    "Marketers fitting copy into meta descriptions, ads and social posts.",
    "Speakers estimating how long a script will take to deliver.",
    "Job seekers trimming cover letters and application answers.",
    "Teachers checking reading lengths for classroom material.",
  ],
  faq: [
    {
      question: "Is this word counter free?",
      answer:
        "Yes. It is completely free, has no word limit and needs no account.",
    },
    {
      question: "Is my text uploaded anywhere?",
      answer:
        "No. Counting happens in your browser and your text never leaves your device. Nothing is saved after you close the page.",
    },
    {
      question: "Does it count numbers and hyphenated words?",
      answer:
        "Numbers, including decimals like `3.5`, count as one word each. Hyphenated terms such as `well-known` count as two words. Some word processors count them as one, so totals can differ slightly.",
    },
    {
      question:
        "Why is my count slightly different from Microsoft Word or Google Docs?",
      answer:
        "Each tool handles edge cases such as dashes, URLs and symbols a little differently. The difference is usually a word or two. If your limit is strict, stay a few words under it.",
    },
    {
      question: "Are spaces counted as characters?",
      answer:
        "The Characters total includes spaces and line breaks. Characters (no spaces) leaves out all whitespace, which is what some forms and platforms count instead.",
    },
  ],
});
