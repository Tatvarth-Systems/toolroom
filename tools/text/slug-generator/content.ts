import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a page title, or paste a list of titles with one on each line.",
    "Choose how words are separated: hyphens are the usual choice for web addresses.",
    "Pick English letters to convert accents and Hindi, set a maximum length if you need one, and tick the extras you want.",
    "Copy the slugs, one per line in the same order as your titles.",
  ],
  sections: [
    {
      heading: "What makes a good URL slug",
      paragraphs: [
        "The slug is the readable part at the end of a web address, such as `monsoon-recipes` in `example.com/blog/monsoon-recipes`. A good slug is short, lower case, uses only letters, numbers and hyphens, and says what the page is about. People can read it in search results and shared links, and it never breaks when copied into an email or a chat. Google's own guidance recommends simple, descriptive URLs with hyphens between words rather than underscores.",
        "This generator does the tedious part. Punctuation and symbols are removed, `&` becomes `and`, apostrophes are dropped rather than splitting a word (`you'll` becomes `youll`, not `you-ll`), runs of spaces and dashes become a single separator, and nothing is left dangling at either end.",
      ],
      table: {
        caption: "Titles and the slugs they become",
        head: ["Title", "Slug"],
        rows: [
          [
            "`10 Easy Monsoon Recipes You'll Love`",
            "`10-easy-monsoon-recipes-youll-love`",
          ],
          [
            "`Café & Bakery Guide: Pune Edition`",
            "`cafe-and-bakery-guide-pune-edition`",
          ],
          ["`मुंबई में बारिश का मौसम`", "`mumbai-men-barish-ka-mausam`"],
          ["`Straße in Łódź`", "`strasse-in-lodz`"],
        ],
      },
    },
    {
      heading: "Accents and Hindi titles",
      paragraphs: [
        "With English letters selected, accented letters become plain ones (`é` to `e`, `ß` to `ss`, `ł` to `l`), and Hindi, Marathi and other text in Devanagari is written in English letters the way Indian sites and names usually are: `भारत` becomes `bharat`, `मुंबई` becomes `mumbai` and `महाराष्ट्र` becomes `maharashtra`. This is a readable approximation, not a formal transliteration, so check names that matter; long Hindi words sometimes keep an extra `a` in the middle.",
        "Choose Keep original letters for a site written in Hindi or another language whose readers expect addresses in their own script. Browsers show such slugs as written, though they are sent as percent-encoded characters and look long when copied. Scripts other than Devanagari and Latin, such as Tamil or Bengali, are always kept as they are.",
      ],
    },
    {
      heading: "Many titles at once",
      paragraphs: [
        "Paste a whole column of titles from a spreadsheet and you get a column of slugs in the same order, with blank lines kept so the rows still line up when you paste them back. Number repeats adds `-2`, `-3` and so on when two titles give the same slug, the way WordPress and most CMSs do, so a bulk import never fails on a duplicate address.",
        "Leave out a, the, and, of… removes short filler words to keep slugs shorter, as many SEO plugins do; if a title is made only of such words, they are kept. Longest cuts a slug at the last whole word that fits; only a single word longer than the limit is cut itself. Hyphens are the right choice for web pages; underscores and dots suit file names, IDs and some systems' keys. To tidy messy titles before converting them, use the [Text Cleaner](/tools/text-cleaner), and for camelCase or snake_case names in code, use the [Case Converter](/tools/case-converter).",
      ],
    },
  ],
  useCases: [
    "Writing the URL for a new blog post or product page.",
    "Creating slugs for hundreds of products or articles before a CMS import.",
    "Turning Hindi article titles into English-letter web addresses.",
    "Making safe file names and IDs from document titles.",
  ],
  faq: [
    {
      question: "What is a URL slug?",
      answer:
        "It's the part of a web address that names the page, such as monsoon-recipes in example.com/blog/monsoon-recipes. It should be short, readable and lower case.",
    },
    {
      question: "Should slugs use hyphens or underscores?",
      answer:
        "Hyphens. Search engines read hyphens as spaces between words, and they are the standard for web addresses. Underscores suit file names and code instead.",
    },
    {
      question: "Can I make slugs from Hindi titles?",
      answer:
        "Yes. With English letters selected, Hindi is written in English letters, so मुंबई में बारिश becomes mumbai-men-barish. Choose Keep original letters for Hindi slugs.",
    },
    {
      question: "Can I make many slugs at once?",
      answer:
        "Yes. Paste one title per line and you get one slug per line in the same order. Repeated slugs get -2, -3 added so each one is unique.",
    },
  ],
});
