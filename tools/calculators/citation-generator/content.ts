import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick the style your teacher or journal asks for, and the kind of source.",
    "Fill in what the source shows. Leave anything it doesn't have blank.",
    "Copy the reference with its italics, and the short form for your text.",
    "Press Add to my list for each source, then copy the whole list in alphabetical order.",
  ],
  sections: [
    {
      heading: "Which style do I need?",
      paragraphs: [
        "Your course handbook or the journal decides, so look there first. If nobody says, the subject is a good hint.",
      ],
      table: {
        caption: "Where each style is common",
        head: ["Style", "Often used in", "In the text"],
        rows: [
          ["APA 7", "Psychology, education, nursing", "(Soto & John, 2017)"],
          ["MLA 9", "Literature, languages", "(Soto and John 120)"],
          ["Chicago notes", "History, arts", "Footnote number"],
          [
            "Chicago author-date",
            "Social and natural sciences",
            "(Soto and John 2017, 120)",
          ],
          [
            "Harvard",
            "Many UK and Australian courses",
            "(Soto and John, 2017)",
          ],
        ],
      },
    },
    {
      heading: "The same article in every style",
      paragraphs: [
        "APA: Soto, C. J., & John, O. P. (2017). The next Big Five Inventory (BFI-2): Developing and assessing a hierarchical model with 15 facets to enhance bandwidth, fidelity, and predictive power. Journal of Personality and Social Psychology, 113(1), 117–143.",
        "MLA: Soto, Christopher J., and Oliver P. John. “The next Big Five Inventory (BFI-2): Developing and assessing a hierarchical model with 15 facets to enhance bandwidth, fidelity, and predictive power.” Journal of Personality and Social Psychology, vol. 113, no. 1, 2017, pp. 117-43.",
        "Harvard: Soto, C.J. and John, O.P. (2017) ‘The next Big Five Inventory (BFI-2): Developing and assessing a hierarchical model with 15 facets to enhance bandwidth, fidelity, and predictive power’, Journal of Personality and Social Psychology, 113(1), pp. 117–143.",
        "The parts are the same. The order, the punctuation and the way names are cut short are what markers look at.",
      ],
    },
    {
      heading: "Capitals in titles",
      paragraphs: [
        "APA lists titles in sentence case: a capital for the first word, the first word after a colon, and names. MLA and Chicago use title case, with a capital on every main word. This page never changes your capitals by itself, because no program can tell every name from an ordinary word.",
        "The sentence case button does most of the work, and then you put back the names. For title case, use the [title case converter](/tools/title-case-converter), which has a setting for each style.",
      ],
    },
    {
      heading: "No author, no date, many authors",
      paragraphs: [
        "If nobody is named, look for an organisation, such as a ministry or a charity. Put its full name under Last name. If there is none, leave it blank and the title moves to the front.",
        "If there is no date, leave the year blank. APA and Chicago write n.d., and Harvard writes “no date”. Add the day you read the page, because it may change.",
        "Enter all the authors. The page shortens long lists by the rules: MLA from three authors, Harvard from four, Chicago from seven and APA from twenty-one.",
      ],
    },
    {
      heading: "Where the rules come from",
      paragraphs: [
        "The formats follow the seventh edition of APA, the ninth of MLA, the eighteenth of Chicago and the Cite Them Right version of Harvard. We checked them against university library guides in December 2026. Harvard has no single rulebook, so your university may want a comma where this page has none. Its guide wins.",
        "Two sources by the same author in the same year need a letter. Type `2023a` and `2023b` as the year.",
      ],
    },
  ],
  useCases: [
    "Building the reference list of an essay or a thesis.",
    "Citing an article or a video in a blog post.",
    "Switching a finished list from APA to Harvard for another journal.",
    "Showing a class how one source looks in different styles.",
  ],
  faq: [
    {
      question: "Why can't I just paste a link?",
      answer:
        "Looking a page up would mean sending your link to a server, and this tool sends nothing. Automatic look-ups also get authors and dates wrong quite often, so you would have to check them anyway.",
    },
    {
      question: "How do I cite a website in APA?",
      answer:
        "Author, date in brackets, page title in italics, site name and address. Leave out the site name when it is the same as the author. If the page has no date, write n.d.",
    },
    {
      question: "Does copying keep the italics?",
      answer:
        "Yes, with Copy formatted. Paste into Word, Google Docs or Pages and the italics stay. The copied list also gets a hanging indent.",
    },
    {
      question: "Is my list saved?",
      answer:
        "No. It lives in this tab and is gone once you close or reload it. Copy it into your document as you go.",
    },
    {
      question: "Do I need the date I read a page?",
      answer:
        "Harvard wants it for web pages. In Chicago it appears when the page has no date, and in MLA it is optional. APA only wants it for pages meant to change, so this page leaves it out there.",
    },
  ],
});
