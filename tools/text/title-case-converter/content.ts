import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a title, or paste a list of headings with one on each line.",
    "Choose the style guide you follow: Chicago, APA, AP or MLA.",
    "Copy the converted titles, or compare your first heading in all four styles below the result.",
    "Leave Keep words like GST and iPhone ticked so acronyms and brand names stay as you wrote them.",
  ],
  sections: [
    {
      heading: "How title case works",
      paragraphs: [
        "In title case the important words of a heading start with a capital and the small connecting words stay in lower case: `The Lord of the Rings`, not `The Lord Of The Rings`. The style guides agree on the basics. The first word is always capitalised, as is the first word after a colon, which starts a subtitle; Chicago, AP and MLA also capitalise the last word, while APA has no rule for it. Nouns, verbs, adjectives, adverbs and pronouns are always capitalised, even short ones such as `Is`, `Be` and `It`. Articles (`a`, `an`, `the`) stay in lower case in the middle of a title.",
        "Where the guides differ is prepositions and conjunctions. MLA lowers every preposition however long, so `through`, `without` and `between` stay small. Chicago did the same until its 18th edition of 2024, which capitalises prepositions of five letters or more: `Through` and `Without`, but still `with` and `from`. APA and AP lower only words of three letters or fewer, so they write `With` and `From` too. AP also capitalises the `to` of a verb, as in `To Be`; the tool can't tell that `to` from the preposition and keeps it small. Chicago keeps `so` and `yet` capitalised, while MLA lowers them along with the other coordinating conjunctions.",
      ],
      table: {
        caption: "Which words each style keeps in lower case",
        head: ["Word type", "Chicago", "APA", "AP", "MLA"],
        rows: [
          ["Articles: a, an, the", "Lower", "Lower", "Lower", "Lower"],
          [
            "Short prepositions: of, in, to, on",
            "Lower",
            "Lower",
            "Lower",
            "Lower",
          ],
          [
            "Long prepositions: about, through, without",
            "Capital",
            "Capital",
            "Capital",
            "Lower",
          ],
          ["and, but, for, or, nor", "Lower", "Lower", "Lower", "Lower"],
          ["so, yet", "Capital", "Lower", "Lower", "Lower"],
          [
            "First word, last word, word after a colon",
            "Capital",
            "Capital",
            "Capital",
            "Capital",
          ],
        ],
      },
    },
    {
      heading: "Which style should I use?",
      paragraphs: [
        "Use the style your publisher, university or editor asks for. APA is standard for psychology, education and the social sciences, and in APA 7 the reference list uses sentence case for article titles while headings and titles in the text use title case. MLA is common in literature and the humanities. Chicago is the default for many book publishers and is a sound choice for blog posts and websites with no house style. AP is used by newspapers and news sites, although many of them write headlines in sentence case.",
        "If you have no guide to follow, pick one and use it everywhere. Consistent headings matter more than which rules you chose. For headlines on social media, emails and buttons, many teams now prefer sentence case, which the [Case Converter](/tools/case-converter) does in one click.",
      ],
    },
    {
      heading: "Words the converter can't judge for you",
      paragraphs: [
        "A few words change role depending on the sentence. `Up` in `Set Up Your Account` acts as part of the verb and Chicago capitalises it, but in `Up the Hill` it is a preposition. The converter treats such words as prepositions unless they end the title, so read a phrasal verb in the middle of a heading once and adjust it by hand. The same goes for `as`, `but` and `for`, which can each be more than one part of speech.",
        "Names are kept as you typed them when they contain capitals, such as `iPhone`, `YouTube` or `GST`, as long as the line also has lower-case letters. A heading typed entirely in capitals is lowered first, because there is no way to tell which words were meant to be acronyms. Hyphenated words get a capital on each part, as in `Self-Driving`, unless a part is a small word, as in `Step-by-Step`.",
      ],
    },
    {
      heading: "Converting many headings at once",
      paragraphs: [
        "Every line is treated as its own title, so you can paste the whole outline of a report, a table of contents or a list of blog post ideas and convert them in one go. The first and last word rules apply line by line, and blank lines are kept. The panel under the result shows your first heading in all four styles, which is the quickest way to see what difference the choice of guide makes.",
      ],
    },
  ],
  useCases: [
    "Students formatting essay, thesis and chapter titles in APA or MLA style.",
    "Bloggers and editors keeping headings consistent across a site.",
    "Marketers writing email subjects, ad headlines and landing page titles.",
    "Authors and publishers checking book and chapter titles against Chicago.",
  ],
  faq: [
    {
      question: "What words are not capitalised in a title?",
      answer:
        "Articles (a, an, the), short prepositions (of, in, to, on, at) and short conjunctions (and, but, or) stay in lower case unless they are the first word or, outside APA, the last. MLA also lowers longer prepositions such as through, and Chicago those of up to four letters, such as with.",
    },
    {
      question: "Is the word after a colon capitalised in a title?",
      answer:
        "Yes, in all four styles. The part after a colon is treated as a subtitle, and its first word is capitalised even if it is a small word such as a or the.",
    },
    {
      question: "Do you capitalise is, are and be in a title?",
      answer:
        "Yes. They are verbs, and verbs are always capitalised in title case however short they are. The same goes for short pronouns such as it, he and we.",
    },
    {
      question: "What is the difference between APA and Chicago title case?",
      answer:
        "APA capitalises every word of four letters or more, including prepositions such as with and from. Chicago keeps prepositions of up to four letters in lower case and, since its 18th edition, capitalises longer ones.",
    },
    {
      question: "Can I convert several headings at once?",
      answer:
        "Yes. Put each heading on its own line. Each line is converted as a separate title, and the result keeps the same order and line breaks.",
    },
  ],
});
