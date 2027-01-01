import type { KindId, PartDate, Person, Source } from "./logic";

export const NO_DATE: PartDate = { year: "", month: 0, day: "" };
const NOBODY: Person = { first: "", last: "" };

/** An empty form for one kind of source. */
export const blankSource = (kind: KindId): Source => ({
  kind,
  authors: [NOBODY],
  title: "",
  container: "",
  editors: [NOBODY],
  edition: "",
  publisher: "",
  date: NO_DATE,
  volume: "",
  issue: "",
  pages: "",
  link: "",
  accessed: NO_DATE,
});

/** Real, well-known sources, shown until the visitor types their own. */
export const SAMPLES: Readonly<Record<KindId, Source>> = {
  web: {
    ...blankSource("web"),
    authors: [{ first: "", last: "World Health Organization" }],
    title: "Drinking-water",
    container: "World Health Organization",
    date: { year: "2023", month: 9, day: "13" },
    link: "https://www.who.int/news-room/fact-sheets/detail/drinking-water",
  },
  book: {
    ...blankSource("book"),
    authors: [{ first: "Jane", last: "Austen" }],
    title: "Pride and prejudice",
    publisher: "Penguin Classics",
    date: { year: "2003", month: 0, day: "" },
  },
  chapter: {
    ...blankSource("chapter"),
    authors: [{ first: "A. W.", last: "Franklin" }],
    title: "Management of the problem",
    container: "The maltreatment of children",
    editors: [{ first: "S. M.", last: "Smith" }],
    publisher: "MTP",
    date: { year: "1978", month: 0, day: "" },
    pages: "83-94",
  },
  journal: {
    ...blankSource("journal"),
    authors: [
      { first: "Christopher J.", last: "Soto" },
      { first: "Oliver P.", last: "John" },
    ],
    title:
      "The next Big Five Inventory (BFI-2): Developing and assessing a hierarchical model with 15 facets to enhance bandwidth, fidelity, and predictive power",
    container: "Journal of Personality and Social Psychology",
    date: { year: "2017", month: 0, day: "" },
    volume: "113",
    issue: "1",
    pages: "117-143",
  },
  news: {
    ...blankSource("news"),
    authors: [{ first: "William", last: "Deresiewicz" }],
    title: "The death of the artist—and the birth of the creative entrepreneur",
    container: "The Atlantic",
    date: { year: "2014", month: 12, day: "28" },
    link: "https://www.theatlantic.com/magazine/archive/2015/01/the-death-of-the-artist-and-the-birth-of-the-creative-entrepreneur/383497/",
  },
  video: {
    ...blankSource("video"),
    authors: [{ first: "Paul", last: "Hepper" }],
    title: "Fetal alcohol damage",
    container: "YouTube",
    date: { year: "2009", month: 8, day: "7" },
    link: "https://youtu.be/vywUOQFo0JI",
  },
};
