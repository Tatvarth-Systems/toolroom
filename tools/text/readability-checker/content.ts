import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a few paragraphs of English text, ideally 100 words or more, or open a text file.",
    "Read the Flesch Reading Ease score and the average grade level at the top.",
    "Compare the five grade-level scores in the table to see whether they agree.",
    "Scroll to the highlighted text: shorten the red and amber sentences and rewrite passive ones where it helps.",
    "Edit in the box and watch the scores change as you go.",
  ],
  sections: [
    {
      heading: "What the readability scores mean",
      paragraphs: [
        "Readability formulas estimate how hard a text is from two things a computer can measure: how long the sentences are and how long the words are. Long sentences make a reader hold more in mind at once, and long words are more often unfamiliar. The formulas don't judge whether your writing is good, accurate or well organised, only how much effort it is likely to take to read.",
        "Flesch Reading Ease gives a score that usually falls between 0 and 100, where higher is easier. Most adults read 60 to 70 comfortably, and that range is often called plain English. The other five scores give a grade level instead: the number of years of school, on the US scale, a reader needs to follow the text easily. Grade 8 matches Class 8 in an Indian school, roughly age 13 to 14.",
      ],
      table: {
        caption: "Flesch Reading Ease bands",
        head: ["Score", "Reads as", "Suits"],
        rows: [
          ["90 to 100", "Very easy", "An 11-year-old"],
          ["80 to 90", "Easy", "A 12-year-old"],
          ["70 to 80", "Fairly easy", "A 13-year-old"],
          ["60 to 70", "Plain English", "A 13- to 15-year-old"],
          ["50 to 60", "Fairly difficult", "A 15- to 18-year-old"],
          ["30 to 50", "Difficult", "A college student"],
          ["Below 30", "Very difficult", "A university graduate"],
        ],
      },
    },
    {
      heading: "How each score is worked out",
      paragraphs: [
        "All six use the published formulas. Words, sentences and letters are counted directly; syllables are counted by English spelling rules, as every readability tool does, and are right for most common words, though not for every one. Gunning Fog counts complex words of three or more syllables but, as its author intended, not words that only reach three syllables through an `-es`, `-ed` or `-ing` ending, following the usual reading of Gunning’s rule. It does not try to spot names, so a text full of long place names scores a little harder.",
        "The scores rarely agree exactly, because each weighs different things. Coleman-Liau and the Automated Readability Index count letters rather than syllables, and SMOG looks only at long words. The average grade smooths these out. If one score is far from the rest, it usually points at one feature of the text, such as many long words in short sentences.",
      ],
      formula: [
        "Flesch Reading Ease = 206.835 − 1.015 × (words ÷ sentences) − 84.6 × (syllables ÷ words)",
        "Flesch-Kincaid Grade = 0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59",
        "Gunning Fog = 0.4 × ((words ÷ sentences) + 100 × (complex words ÷ words))",
        "SMOG = 1.043 × √(words of 3+ syllables × 30 ÷ sentences) + 3.1291",
        "Coleman-Liau = 0.0588 × letters per 100 words − 0.296 × sentences per 100 words − 15.8",
        "Automated Readability Index = 4.71 × (letters ÷ words) + 0.5 × (words ÷ sentences) − 21.43",
      ],
    },
    {
      heading: "Making text easier to read",
      paragraphs: [
        "The highlighted text shows where to start. Sentences over 25 words are marked amber and those over 35 red. Split them at an `and`, a `which` or a semicolon, or move a side point into its own sentence. Plain-language guides for government and public services suggest keeping the average around 15 to 20 words, with a mix of short and longer sentences so the text doesn't sound clipped.",
        "Sentences that look passive, such as `the form was signed by the manager`, are marked orange, unless they already have the colour of a long one. Passive voice is not wrong, and it is the right choice when the person acting doesn't matter. But active sentences (`the manager signed the form`) are usually shorter and clearer about who does what. The check looks for a form of `be` or `get` followed by a past participle, so it can flag phrases such as `was tired` that are not truly passive; treat each mark as a question, not a rule.",
        "Swapping long words for short ones helps too: `use` for `utilise`, `help` for `facilitate`, `about` for `approximately`. Then check again; the scores update as you type.",
      ],
    },
    {
      heading: "Limits of readability formulas",
      paragraphs: [
        "These formulas were built for English. Run on Hindi, French or any other language, the numbers are not meaningful, because syllable rules and typical word lengths differ. They also can't see layout: headings, short paragraphs and bullet lists make a page much easier to scan without changing the score. Very short texts give jumpy results, so check at least 100 words, and remember SMOG was calibrated on samples of 30 sentences.",
        "Use the score as a guide alongside your own judgement and your reader. A medical leaflet for patients should score far easier than a research paper for specialists, and both can be well written. To check length rather than difficulty, use the [Word Counter](/tools/word-counter).",
      ],
    },
  ],
  useCases: [
    "Writers and editors making articles, emails and web pages easier to read.",
    "Students checking that an essay is clear without being simplistic.",
    "Teachers choosing or writing reading material for a class level.",
    "Businesses writing letters, policies and help pages in plain English.",
    "Marketers tuning landing pages and product descriptions for a wide audience.",
  ],
  faq: [
    {
      question: "What is a good Flesch Reading Ease score?",
      answer:
        "For general readers, aim for 60 or higher. Web pages, emails and customer letters often do well at 60 to 80. Academic and technical writing commonly scores between 30 and 50.",
    },
    {
      question: "What grade level should I write at?",
      answer:
        "For the general public, around grade 7 to 9 is a common target, since most adults read that comfortably even if they can read harder text. Specialist readers can handle more.",
    },
    {
      question: "Why do the grade scores differ from each other?",
      answer:
        "Each formula weighs different features: some count syllables, some letters, and SMOG looks only at long words. Differences of a grade or two are normal, which is why the average is shown.",
    },
    {
      question: "Does the checker work for Hindi or other languages?",
      answer:
        "No. The formulas and syllable rules are for English. Words and sentences in other languages are still counted, but the scores won't mean anything useful.",
    },
    {
      question: "Is my text saved or sent to a server?",
      answer:
        "No. All the scoring happens in your browser, and the text is gone when you close the page, so drafts and confidential documents stay on your device.",
    },
  ],
});
