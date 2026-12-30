export const STYLES = [
  { id: "apa", name: "APA 7" },
  { id: "mla", name: "MLA 9" },
  { id: "chicago-notes", name: "Chicago 18, notes and bibliography" },
  { id: "chicago-date", name: "Chicago 18, author-date" },
  { id: "harvard", name: "Harvard (Cite Them Right)" },
] as const;

export type StyleId = (typeof STYLES)[number]["id"];

export const KINDS = [
  { id: "web", name: "Web page" },
  { id: "book", name: "Book" },
  { id: "chapter", name: "Chapter in an edited book" },
  { id: "journal", name: "Journal article" },
  { id: "news", name: "Newspaper or magazine article" },
  { id: "video", name: "Online video" },
] as const;

export type KindId = (typeof KINDS)[number]["id"];

export type Person = {
  /** Given names; blank for an organisation. */
  first: string;
  /** Family name, or the full name of an organisation or channel. */
  last: string;
};

/** A calendar date with the parts that are known. */
export type PartDate = { year: string; month: number; day: string };

export type Source = {
  kind: KindId;
  authors: readonly Person[];
  title: string;
  /** Website, newspaper, journal, book holding the chapter, or video site. */
  container: string;
  editors: readonly Person[];
  edition: string;
  publisher: string;
  date: PartDate;
  volume: string;
  issue: string;
  pages: string;
  /** DOI or web address. */
  link: string;
  accessed: PartDate;
};

// Italics travel through the text as two characters nobody types, so a title may hold any symbol.
const ON = "\uE000";
const OFF = "\uE001";

/** Marks text as italic. */
const italic = (text: string): string => (text ? `${ON}${text}${OFF}` : "");

/** Splits marked text into runs for showing on the page. */
export const toRuns = (text: string): { text: string; italic: boolean }[] =>
  text.split(ON).flatMap((part, index) => {
    if (index === 0) return part ? [{ text: part, italic: false }] : [];
    const [inside, after] = part.split(OFF);
    return [
      { text: inside, italic: true },
      ...(after ? [{ text: after, italic: false }] : []),
    ];
  });

/** Gives marked text without its italics. */
export const toPlain = (text: string): string =>
  text.replaceAll(ON, "").replaceAll(OFF, "");

/** Gives marked text as HTML, for pasting into Word or Google Docs. */
export const toHtml = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll(ON, "<i>")
    .replaceAll(OFF, "</i>");

/** Drops spaces at the ends, doubled spaces and the marks used for italics. */
const tidy = (text: string): string =>
  text
    .replace(/[\uE000\uE001]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Ends a part with a full stop unless it already ends a sentence. */
const stop = (text: string): string =>
  !text || /[.?!…]["”’\uE001]*$/.test(text) ? text : `${text}.`;

/** Joins the parts that aren't blank. */
const join = (parts: readonly (string | false | undefined)[], by = " ") =>
  parts.filter(Boolean).join(by);

/** Puts a title in double quotes with the mark that follows it inside, as American styles do. */
const quoted = (title: string, mark: "." | ","): string =>
  title && `“${title}${/[?!]$/.test(title) ? "" : mark}”`;

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
const MLA_MONTHS =
  "Jan. Feb. Mar. Apr. May June July Aug. Sept. Oct. Nov. Dec.".split(" ");

/** Writes a date as "March 5, 2027". */
const usDate = ({ year, month, day }: PartDate): string => {
  const name = MONTHS[month - 1];
  if (!name) return year;
  return day ? `${name} ${day}, ${year}` : `${name} ${year}`;
};

/** Writes a date as "5 March 2027". */
const ukDate = ({ year, month, day }: PartDate, names = MONTHS): string =>
  join([month > 0 && day, names[month - 1], year]);

/** Turns given names into initials: "Mary-Ann J" becomes M.-A. J. */
export const initials = (first: string, gap = " "): string =>
  first
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((name) =>
      name
        .split("-")
        .filter(Boolean)
        .map((part) => `${[...part][0].toUpperCase()}.`)
        .join("-"),
    )
    .join(gap);

/** Writes "Last, First". */
const inverted = ({ first, last }: Person): string => join([last, first], ", ");

/** Writes "First Last". */
const natural = ({ first, last }: Person): string => join([first, last]);

/** Writes a list as "A", "A and B" or "A, B, and C". */
const series = (
  names: readonly string[],
  word = "and",
  comma = true,
): string =>
  names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")}${comma ? "," : ""} ${word} ${names[names.length - 1]}`;

/** Writes APA authors, all of them up to twenty. */
const apaAuthors = (people: readonly Person[]): string => {
  const names = people.map(({ first, last }) =>
    join([last, initials(first)], ", "),
  );
  return names.length > 20
    ? `${names.slice(0, 19).join(", ")}, . . . ${names[names.length - 1]}`
    : series(names, "&");
};

/** Writes MLA authors: one, two, or the first and et al. */
const mlaAuthors = (people: readonly Person[]): string => {
  if (!people.length) return "";
  const [first, second] = people;
  if (people.length > 2) return `${inverted(first)}, et al.`;
  return second
    ? `${inverted(first)}, and ${natural(second)}`
    : inverted(first);
};

/** Writes Chicago authors for the list at the end: up to six, or three and et al. */
const chicagoAuthors = (people: readonly Person[]): string => {
  const names = people.map((person, index) =>
    index ? natural(person) : inverted(person),
  );
  return names.length > 6
    ? `${names.slice(0, 3).join(", ")}, et al.`
    : series(names);
};

/** Writes Harvard authors: up to three, or the first and et al. */
const harvardAuthors = (people: readonly Person[]): string => {
  const names = people.map(({ first, last }) =>
    join([last, initials(first, "")], ", "),
  );
  return names.length > 3
    ? `${names[0]} ${italic("et al.")}`
    : series(names, "and", false);
};

/** Writes names in reading order for editors, with et al. from a set number on. */
const plainNames = (people: readonly Person[], most: number): string => {
  const names = people.map(natural);
  return names.length > most
    ? `${names[0]} et al.`
    : series(names, "and", names.length > 2);
};

/** Writes 1 as 1st, 2 as 2nd and leaves words such as "Revised" alone; a first edition isn't named. */
export const ordinal = (edition: string): string => {
  const number = /^(\d+)(?:st|nd|rd|th)?(?:\s*ed(?:ition|n)?\.?)?$/i.exec(
    edition,
  )?.[1];
  if (!number) return edition.replace(/\s*\b(?:ed(?:ition|n)?\.?)$/i, "");
  if (number === "1") return "";
  const last = Number(number) % 100;
  const ending =
    last > 10 && last < 14
      ? "th"
      : (["th", "st", "nd", "rd"][last % 10] ?? "th");
  return `${number}${ending}`;
};

/** Shortens the second page number: MLA keeps two digits, Chicago drops what repeats. */
export const shortRange = (pages: string, style: "mla" | "chicago"): string =>
  pages.replace(/(\d+)\s*[-–—]\s*(\d+)/g, (whole, from: string, to: string) => {
    const mark = style === "mla" ? "-" : "–";
    const start = Number(from);
    if (from.length !== to.length || start < 100 || Number(to) <= start)
      return `${from}${mark}${to}`;
    const same = [...from].findIndex((digit, index) => digit !== to[index]);
    if (style === "mla")
      return `${from}${mark}${to.slice(Math.min(same, from.length - 2))}`;
    if (start % 100 === 0) return `${from}${mark}${to}`;
    const keep = start % 100 < 10 ? 1 : 2;
    return `${from}${mark}${to.slice(Math.min(same, from.length - keep))}`;
  });

/** Writes a page range in full with an en dash. */
const fullRange = (pages: string): string =>
  pages.replace(/(\d)\s*[-–—]\s*(\d)/g, "$1–$2");

/** Writes the pages of a journal for APA, which puts "Article" before a number such as e0193972. */
const apaPages = (pages: string): string =>
  /^e\d+$/i.test(pages) ? `Article ${pages}` : fullRange(pages);

/** Puts p. or pp. in front of pages. */
const withPp = (pages: string): string =>
  pages && `${/[-–—,]/.test(pages) ? "pp." : "p."} ${pages}`;

/** Turns a bare or doi: form into a full DOI address, and leaves web addresses alone. */
export const fullLink = (link: string): string => {
  const doi =
    /^(?:doi:\s*|(?:https?:\/\/)?(?:dx\.)?doi\.org\/)?(10\.\d{4,9}\/\S+)$/i.exec(
      link,
    );
  return doi ? `https://doi.org/${doi[1]}` : link;
};

/** True for a DOI, which needs no access date. */
const isDoi = (link: string): boolean => link.startsWith("https://doi.org/");

/** Shortens "Oxford University Press" to "Oxford UP", as MLA asks. */
const mlaPublisher = (name: string): string =>
  name
    .replace(/\bUniversity of (.+?) Press\b/, "U of $1 P")
    .replace(/\bUniversity Press\b/, "UP");

/** Puts a title in sentence case: capitals only at the start, after a colon, and in names like DNA. */
export const toSentenceCase = (title: string): string => {
  let start = true;
  return title.replace(/\S+/g, (word) => {
    const first = start;
    start = /[:?!.]["”’)]*$/.test(word);
    const letters = word.replace(/[^\p{L}]/gu, "");
    // DNA, iPhone and McDonald keep the capitals they came with.
    if (/\p{Ll}\p{Lu}|\p{Lu}{2}/u.test(letters)) return word;
    if (letters === "I") return word;
    const lower = word.toLowerCase();
    return first
      ? lower.replace(/\p{L}/u, (letter) => letter.toUpperCase())
      : lower;
  });
};

/** A source with its text tidied and blank people left out. */
const clean = (source: Source): Source => {
  /** Tidies names and drops blank rows. */
  const people = (list: readonly Person[]) =>
    list
      .map(({ first, last }) => ({ first: tidy(first), last: tidy(last) }))
      .map((person) =>
        person.last ? person : { first: "", last: person.first },
      )
      .filter(({ last }) => last);
  /** Tidies the parts of a date; a day needs its month and a month its year. */
  const date = ({ year, month, day }: PartDate): PartDate => ({
    year: tidy(year),
    month: tidy(year) ? month : 0,
    day: tidy(year) && month ? tidy(day) : "",
  });
  return {
    ...source,
    authors: people(source.authors),
    editors: people(source.editors),
    title: tidy(source.title).replace(/\.$/, ""),
    container: tidy(source.container),
    edition: ordinal(tidy(source.edition)),
    publisher: tidy(source.publisher),
    date: date(source.date),
    volume: tidy(source.volume),
    issue: tidy(source.issue),
    pages: tidy(source.pages).replace(/^pp?\.\s*/i, ""),
    link: fullLink(tidy(source.link)),
    accessed: date(source.accessed),
  };
};

/** Lists the details a full reference would still need. */
export const missingParts = (source: Source): string[] => {
  const { kind, title, container, publisher, date, volume, pages, link } =
    clean(source);
  const { authors, editors, accessed } = clean(source);
  const missing: (string | false)[] = [
    !authors.length && "author",
    !title && "title",
    !date.year && "year",
    kind === "journal" && !container && "journal name",
    kind === "news" && !container && "newspaper or magazine",
    kind === "chapter" && !container && "book title",
    kind === "chapter" && !editors.length && "editor",
    (kind === "book" || kind === "chapter") && !publisher && "publisher",
    kind === "journal" && !volume && "volume",
    (kind === "journal" || kind === "chapter") && !pages && "page numbers",
    (kind === "web" || kind === "video") && !link && "web address",
    kind === "web" && !date.year && !accessed.year && "date you read it",
  ];
  return missing.filter((part) => part !== false);
};

/** The name a site or channel would repeat: skipped when it is also the author. */
const siteUnlessAuthor = ({ authors, container }: Source): string =>
  authors.some(
    (person) => natural(person).toLowerCase() === container.toLowerCase(),
  )
    ? ""
    : container;

/** Tells whether an organisation is both the only author and the site or publisher, which MLA names only once. */
const publishesItself = ({
  kind,
  authors,
  container,
  publisher,
}: Source): boolean =>
  (kind === "web" || kind === "book") &&
  authors.length === 1 &&
  !authors[0].first &&
  authors[0].last.toLowerCase() ===
    (kind === "web" ? container : publisher).toLowerCase();

/** Writes the APA reference. */
const apa = (source: Source): string => {
  const { kind, authors, title, container, date, pages, link } = source;
  const { volume, issue, publisher, edition, editors } = source;
  const daily = kind === "web" || kind === "news" || kind === "video";
  const month = daily && MONTHS[date.month - 1];
  const when = date.year
    ? `(${date.year}${month ? `, ${join([month, date.day])}` : ""}).`
    : "(n.d.).";
  const inBook = kind === "chapter";
  const extra = join(
    [edition && `${edition} ed.`, inBook && withPp(fullRange(pages))],
    ", ",
  );
  const named =
    kind === "web" || kind === "book" || kind === "video"
      ? italic(title)
      : title;
  const heading = stop(
    join([
      named,
      kind === "book" && extra && `(${extra})`,
      kind === "video" && "[Video]",
    ]),
  );
  const who = stop(apaAuthors(authors));
  const editorNames = editors.map(({ first, last }) =>
    join([initials(first), last]),
  );
  const rest = {
    web: stop(siteUnlessAuthor(source)),
    video: stop(container),
    book: stop(publisher),
    chapter: join([
      stop(
        join([
          "In",
          editors.length > 0 &&
            `${series(editorNames, "&", editors.length > 2)} (${editors.length > 1 ? "Eds." : "Ed."}),`,
          italic(container),
          extra && `(${extra})`,
        ]),
      ),
      stop(publisher),
    ]),
    journal: stop(
      join(
        [
          italic(container),
          join([italic(volume), issue && `(${issue})`], ""),
          apaPages(pages),
        ],
        ", ",
      ),
    ),
    news: stop(join([italic(container), fullRange(pages)], ", ")),
  }[kind];
  return join(
    who ? [who, when, heading, rest, link] : [heading, when, rest, link],
  );
};

/** Writes the MLA works-cited entry. */
const mla = (source: Source): string => {
  const { kind, authors, title, container, date, pages, link } = source;
  const { volume, issue, publisher, edition, editors, accessed } = source;
  const alone = kind === "book";
  // An organisation that posts a video is named as its uploader, not its author.
  const channel =
    kind === "video" && authors.length === 1 && !authors[0].first
      ? authors[0].last
      : "";
  const details = join(
    [
      !alone && italic(container),
      channel && `uploaded by ${channel}`,
      kind === "chapter" &&
        editors.length > 0 &&
        `edited by ${plainNames(editors, 2)}`,
      edition && `${edition} ed.`,
      volume && `vol. ${volume}`,
      issue && `no. ${issue}`,
      mlaPublisher(publisher),
      ukDate(
        kind === "book" ? { ...date, month: 0, day: "" } : date,
        MLA_MONTHS,
      ),
      withPp(shortRange(pages, "mla")),
      isDoi(link) ? link : link.replace(/^https?:\/\//, ""),
    ],
    ", ",
  );
  return join([
    !channel && !publishesItself(source) && stop(mlaAuthors(authors)),
    alone ? stop(italic(title)) : quoted(title, "."),
    stop(details),
    accessed.year &&
      !isDoi(link) &&
      link &&
      `Accessed ${stop(ukDate(accessed, MLA_MONTHS))}`,
  ]);
};

/** Leaves "The" off a newspaper's name, as Chicago does. */
const withoutThe = (name: string): string => name.replace(/^The /, "");

/** The date an undated page was read, for Chicago. */
const chicagoAccess = ({ date, accessed, link }: Source, capital: boolean) =>
  !date.year && accessed.year && link
    ? `${capital ? "Accessed" : "accessed"} ${usDate(accessed)}`
    : "";

/** Writes the Chicago entry, for a bibliography or with the year after the author. */
const chicago = (source: Source, authorDate: boolean): string => {
  const { kind, authors, title, container, date, pages, link } = source;
  const { volume, issue, publisher, edition, editors } = source;
  const whole = kind === "book";
  const name = whole ? stop(italic(title)) : quoted(title, ".");
  const year = authorDate && stop(date.year || "n.d.");
  const range = shortRange(pages, "chicago");
  const by = editors.length > 0 && `edited by ${plainNames(editors, 6)}`;
  const press = stop(join([publisher, !authorDate && date.year], ", "));
  const access = stop(chicagoAccess(source, true));
  const rest = {
    book: join([edition && `${edition} ed.`, press]),
    chapter: join([
      stop(
        `In ${join([italic(container), edition && `${edition} ed.`, by], ", ")}`,
      ),
      press,
    ]),
    journal: stop(
      join(
        [
          join([
            italic(container),
            authorDate
              ? join([volume, issue && `(${issue})`])
              : join([volume, issue && `no. ${issue}`], ", "),
            !authorDate && date.year && `(${date.year})`,
          ]),
          range,
        ],
        ": ",
      ),
    ),
    web: join([
      stop(siteUnlessAuthor(source)),
      date.month > 0 && stop(usDate(date)),
      !authorDate && !date.month && stop(date.year),
      access,
    ]),
    news: stop(join([italic(withoutThe(container)), usDate(date)], ", ")),
    video: join([
      stop(join([container, usDate(date)], ", ")),
      "Video.",
      access,
    ]),
  }[kind];
  const who = stop(chicagoAuthors(authors));
  return join([
    ...(who ? [who, year, name] : [name, year]),
    rest,
    link && stop(link),
  ]);
};

/** Writes the Harvard reference. */
const harvard = (source: Source): string => {
  const { kind, authors, title, container, date, pages, link } = source;
  const { volume, issue, publisher, edition, editors, accessed } = source;
  const year = `(${date.year || "no date"})`;
  const inside = kind === "chapter" || kind === "journal" || kind === "news";
  const name = inside ? `‘${title}’` : italic(title);
  const editorNames = editors.map(({ first, last }) =>
    join([initials(first, ""), last]),
  );
  const range = withPp(fullRange(pages));
  const rest = {
    web: "",
    video: date.month > 0 ? stop(ukDate({ ...date, year: "" })) : "",
    book: join([edition && `${edition} edn.`, stop(publisher)]),
    chapter: join([
      stop(
        `in ${join([editors.length > 0 && `${series(editorNames, "and", false)} (${editors.length > 1 ? "eds" : "ed."})`, italic(container)])}`,
      ),
      edition && `${edition} edn.`,
      stop(join([publisher, range], ", ")),
    ]),
    journal: stop(
      join(
        [italic(container), join([volume, issue && `(${issue})`], ""), range],
        ", ",
      ),
    ),
    news: stop(
      join(
        [
          italic(container),
          date.month > 0 && ukDate({ ...date, year: "" }),
          range,
        ],
        ", ",
      ),
    ),
  }[kind];
  const who = harvardAuthors(authors);
  const start = who
    ? join([who, year, inside ? `${name},` : stop(name)])
    : join([name, year]);
  return join([
    start,
    rest,
    link &&
      `Available at: ${link}${accessed.year && !isDoi(link) ? ` (Accessed: ${ukDate(accessed)})` : ""}${isDoi(link) || accessed.year ? "." : ""}`,
  ]);
};

/** Repairs the punctuation left around details that are still blank. */
const mend = (text: string): string =>
  text
    .replace(/\b[Ii]n [.,]/g, "")
    .replace(/,([”’]?),(?=\s|$)/g, ",$1")
    .replace(/,([”’]?)(\.?)$/, ".$1")
    .replace(/\s+/g, " ")
    // The spaced dots of a shortened author list stay.
    .replace(/(?<![.,]) ([.,])/g, "$1")
    .trim();

/** Writes one source for the list at the end of the paper, with italics marked. */
export const reference = (source: Source, style: StyleId): string => {
  const ready = clean(source);
  if (style === "apa") return mend(apa(ready));
  if (style === "mla") return mend(mla(ready));
  if (style === "harvard") return mend(harvard(ready));
  return mend(chicago(ready, style === "chicago-date"));
};

/** Shortens a title for repeat mentions: what comes before a colon, without A, An or The. */
const shortTitle = (title: string): string =>
  title.split(/:\s/)[0].replace(/^(?:An?|The)\s+(?=\S)/i, "");

/** Family names for a mention in the text, with et al. from a set number on. */
const mentioned = (
  authors: readonly Person[],
  word: string,
  most: number,
  others = "et al.",
): string =>
  authors.length > most
    ? `${authors[0].last} ${others}`
    : series(
        authors.map(({ last }) => last),
        word,
        false,
      );

export type InText = { label: string; text: string };

/** Writes how to point to the source in the text, or its footnotes in Chicago's notes style. */
export const inText = (source: Source, style: StyleId, page = ""): InText[] => {
  const ready = clean(source);
  const { kind, authors, title, date } = ready;
  const at = fullRange(tidy(page).replace(/^pp?\.\s*/i, ""));
  const long = kind === "book" || kind === "web" || kind === "video";

  if (style === "chicago-notes") {
    const who = mentioned(authors, "and", 2);
    const full =
      authors.length > 2
        ? `${natural(authors[0])} et al.`
        : series(authors.map(natural), "and", false);
    const name = kind === "book" ? `${italic(title)},` : quoted(title, ",");
    const short =
      kind === "book" ? italic(shortTitle(title)) : `“${shortTitle(title)}`;
    return [
      { label: "First note", text: firstNote(ready, full, name, at) },
      {
        label: "Later notes",
        text: join([
          who && `${who},`,
          kind === "book"
            ? join([short, at], ", ").concat(".")
            : `${short}${at ? `,” ${at}.` : ".”"}`,
        ]),
      },
    ];
  }
  if (style === "mla") {
    const channel =
      kind === "video" && authors.length === 1 && !authors[0].first;
    const who =
      authors.length && !channel && !publishesItself(ready)
        ? mentioned(authors, "and", 2)
        : kind === "book"
          ? italic(shortTitle(title))
          : `“${shortTitle(title)}”`;
    return [{ label: "In the text", text: `(${join([who, at])})` }];
  }

  const undated = style === "harvard" ? "no date" : "n.d.";
  const year = date.year || undated;
  const named =
    style === "harvard"
      ? long
        ? italic(title)
        : `‘${title}’`
      : style === "apa"
        ? long
          ? italic(title)
          : `“${title}”`
        : kind === "book"
          ? italic(shortTitle(title))
          : `“${shortTitle(title)}”`;
  const others = style === "harvard" ? italic("et al.") : "et al.";
  const most = style === "harvard" ? 3 : 2;
  /** Names the author, with & or and. */
  const who = (word: string) =>
    authors.length ? mentioned(authors, word, most, others) : named;
  if (style === "chicago-date")
    return [
      {
        label: "In the text",
        text: `(${join([join([who("and"), year]), at], ", ")})`,
      },
    ];
  const pages = withPp(at);
  return [
    {
      label: "In brackets",
      text: `(${join([who(style === "apa" ? "&" : "and"), year, pages], ", ")})`,
    },
    {
      label: "In a sentence",
      text: `${who("and")} (${join([year, pages], ", ")})`,
    },
  ];
};

/** Writes the first footnote for a source in Chicago's notes style. */
const firstNote = (
  source: Source,
  who: string,
  name: string,
  at: string,
): string => {
  const { kind, container, date, link, volume, issue } = source;
  const { publisher, edition, editors } = source;
  const press = `(${join([publisher, date.year], ", ")})`;
  const ed = edition && `${edition} ed.`;
  const by = editors.length > 0 && `ed. ${plainNames(editors, 2)}`;
  const access = chicagoAccess(source, false);
  const middle = {
    book: join([
      ed ? join([name, ed]) : name.replace(/,$/, ""),
      publisher || date.year ? press : "",
    ]),
    chapter: join([
      name,
      `in ${join([italic(container), ed, by], ", ")}`,
      publisher || date.year ? press : "",
    ]),
    journal: join([
      name,
      join([
        italic(container),
        join([volume, issue && `no. ${issue}`], ", "),
        date.year && `(${date.year})`,
      ]),
    ]),
    web: join([
      name,
      join([siteUnlessAuthor(source), usDate(date), access], ", "),
    ]),
    news: join([
      name,
      join([italic(withoutThe(container)), usDate(date)], ", "),
    ]),
    video: join([name, join([container, usDate(date), "video", access], ", ")]),
  }[kind];
  const page = at && `${kind === "journal" ? ": " : ", "}${at}`;
  return stop(
    `${who ? `${who}, ` : ""}${middle}${page}${link ? `, ${link}` : ""}`.replace(
      /,”\s*,/g,
      ",”",
    ),
  );
};

/** Sorts references the way a reader looks them up, ignoring marks and A, An or The. */
export const sortReferences = <T extends { text: string }>(
  entries: readonly T[],
): T[] => {
  /** Text to sort by. */
  const key = (text: string) =>
    toPlain(text)
      .replace(/^[^\p{L}\p{N}]+/u, "")
      .replace(/^(?:An?|The)\s+/i, "");
  return entries.toSorted((a, b) =>
    key(a.text).localeCompare(key(b.text), "en", { sensitivity: "base" }),
  );
};

/** Name of the list at the end of the paper in each style. */
export const LIST_NAMES: Readonly<Record<StyleId, string>> = {
  apa: "References",
  mla: "Works Cited",
  "chicago-notes": "Bibliography",
  "chicago-date": "References",
  harvard: "Reference list",
};

/** Builds the list as HTML with a hanging indent, for Word and Google Docs. */
export const listHtml = (entries: readonly string[]): string =>
  entries
    .map(
      (text) =>
        `<p style="margin:0;padding-left:0.5in;text-indent:-0.5in;line-height:2">${toHtml(text)}</p>`,
    )
    .join("");
