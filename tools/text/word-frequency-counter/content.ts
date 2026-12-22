import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste an article, a web page, an essay or any other text, or open a text file.",
    "Choose Words to count single words, or 2-word or 3-word phrases to find repeated expressions.",
    "Keep Skip filler words on to hide words like the, and and of, so the meaningful words rise to the top.",
    "Read the count and density of each entry, then press Download CSV to keep the full list.",
  ],
  sections: [
    {
      heading: "What the word frequency list shows",
      paragraphs: [
        "The list ranks every word in your text by how often it appears, most common first. Next to each word is its count and its density: the share of all the words in the text that it takes up. In a 500-word article where `chai` appears 10 times, its density is 2%.",
        "Switch to 2-word or 3-word phrases to count expressions instead of single words, such as `masala chai` or `customer support team`. Phrases never run across a full stop, a comma or a line break, so the last word of one sentence and the first word of the next are never counted as a phrase. Hyphenated words such as `well-known` are counted as a two-word phrase.",
      ],
      formula: [
        "Density % = count × words in the phrase ÷ total words × 100",
        'Example: "masala chai" 4 times in 200 words = 4 × 2 ÷ 200 × 100 = 4%',
      ],
    },
    {
      heading: "Keyword density and SEO",
      paragraphs: [
        "Keyword density used to be a ranking trick: repeat a phrase often enough and a search engine would believe the page was about it. Modern search engines do not reward that, and pages stuffed with the same phrase read badly and can be treated as spam. There is no ideal density to aim for.",
        "Density is still a useful check in two directions. If your main topic barely appears, the page may not be clear about what it covers, and adding it naturally to a heading or the opening paragraph can help readers and search engines alike. If one phrase is far ahead of everything else, the text probably sounds repetitive, and a synonym or a rewrite will read better. Look at the 2-word and 3-word lists as well, because people search for phrases, not single words.",
      ],
    },
    {
      heading: "Finding words you overuse",
      paragraphs: [
        "Every writer has favourite words that slip in without notice: `really`, `actually`, `great`, `however`. Paste a draft, turn off Skip filler words if you want to see everything, and the words you lean on will be near the top. The same works for an essay that keeps repeating its key term, or a product description that says `premium` five times.",
        "Filler words are the most common English words, such as articles, pronouns and short prepositions. With the option on, they are hidden from the single-word list, and phrases that start or end with one are hidden too, so `price of tea` is kept but `of the` is not. Numbers are skipped by default because years and prices rarely matter here; untick Skip numbers to include them. Capitals are ignored unless you tick Match capitals, so `Tea` and `tea` are counted together.",
      ],
    },
    {
      heading: "Other languages",
      paragraphs: [
        "Words are found with your browser's language rules, so Hindi, Marathi, Tamil and most other languages are split into words correctly and counted the same way. The filler-word list is English only, so for other languages untick Skip filler words and read past the common words at the top. For overall length and reading time, use the [Word Counter](/tools/word-counter); for sentence length and grade level, try the [Readability Checker](/tools/readability-checker).",
      ],
    },
  ],
  useCases: [
    "Content writers checking that a page's topic comes through without keyword stuffing.",
    "Editors spotting words and phrases an author repeats too often.",
    "Students and researchers counting the key terms in a text or a set of interview notes.",
    "Teachers building vocabulary lists from a reading passage.",
  ],
  faq: [
    {
      question: "What is a good keyword density?",
      answer:
        "There is no target that search engines reward. Write naturally, make sure the main topic appears in the title, a heading and the opening, and rewrite if one phrase stands far above everything else.",
    },
    {
      question: "How is keyword density calculated?",
      answer:
        "The number of times the word or phrase appears, multiplied by the number of words in it, divided by the total number of words in the text, times 100.",
    },
    {
      question: "Can I count two- or three-word phrases?",
      answer:
        "Yes. Choose 2-word phrases or 3-word phrases above the text. Phrases stop at punctuation and line breaks, so they are always words that really appear together.",
    },
    {
      question: "Why are words like the and and missing?",
      answer:
        "Skip filler words is on, which hides the most common English words so the meaningful ones stand out. Untick it to count every word.",
    },
    {
      question: "Can I export the word list?",
      answer:
        "Yes. Download CSV saves every word or phrase with its count and density, ready to open in Excel or Google Sheets. The file is made in your browser.",
    },
  ],
});
