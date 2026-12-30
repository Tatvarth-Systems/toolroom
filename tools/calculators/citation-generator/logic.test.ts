import { describe, expect, it } from "vitest";

import {
  fullLink,
  initials,
  inText,
  listHtml,
  missingParts,
  ordinal,
  reference,
  shortRange,
  sortReferences,
  STYLES,
  toHtml,
  toPlain,
  toRuns,
  toSentenceCase,
  type Person,
  type Source,
  type StyleId,
} from "./logic";
import { blankSource, SAMPLES } from "./samples";

/** Shows italics as *stars*, so a test reads like a style guide. */
const starred = (text: string) =>
  toRuns(text)
    .map((run) => (run.italic ? `*${run.text}*` : run.text))
    .join("");

/** Writes a reference with starred italics. */
const cite = (source: Source, style: StyleId) =>
  starred(reference(source, style));

/** Makes a number of authors named A1, A2 and so on. */
const crowd = (count: number): Person[] =>
  Array.from({ length: count }, (_, i) => ({
    first: "Jo",
    last: `A${i + 1}`,
  }));

const access = { year: "2027", month: 1, day: "4" };

describe("APA", () => {
  it("matches published examples", () => {
    expect(
      cite(
        {
          ...blankSource("book"),
          authors: [{ first: "Sara", last: "Ahmed" }],
          title:
            "On being included: Racism and diversity in institutional life",
          publisher: "Duke University Press",
          date: { year: "2012", month: 0, day: "" },
        },
        "apa",
      ),
    ).toBe(
      "Ahmed, S. (2012). *On being included: Racism and diversity in institutional life*. Duke University Press.",
    );
    expect(cite(SAMPLES.journal, "apa")).toBe(
      "Soto, C. J., & John, O. P. (2017). The next Big Five Inventory (BFI-2): Developing and assessing a hierarchical model with 15 facets to enhance bandwidth, fidelity, and predictive power. *Journal of Personality and Social Psychology*, *113*(1), 117–143.",
    );
    expect(cite(SAMPLES.video, "apa")).toBe(
      "Hepper, P. (2009, August 7). *Fetal alcohol damage* [Video]. YouTube. https://youtu.be/vywUOQFo0JI",
    );
  });
  it("matches the journal examples on apastyle.apa.org", () => {
    const names = ["J. S. Grady", "M. Her", "G. Moreno", "C. Perez"];
    const grady: Source = {
      ...blankSource("journal"),
      authors: [...names, "J. Yelinek"].map((name) => ({
        first: name.slice(0, name.lastIndexOf(" ")),
        last: name.slice(name.lastIndexOf(" ") + 1),
      })),
      title: "Emotions in storybooks",
      container: "Psychology of Popular Media Culture",
      volume: "8",
      issue: "3",
      pages: "207-217",
      date: { year: "2019", month: 0, day: "" },
      link: "10.1037/ppm0000185",
    };
    expect(cite(grady, "apa")).toBe(
      "Grady, J. S., Her, M., Moreno, G., Perez, C., & Yelinek, J. (2019). Emotions in storybooks. *Psychology of Popular Media Culture*, *8*(3), 207–217. https://doi.org/10.1037/ppm0000185",
    );
    expect(cite({ ...grady, pages: "e0193972" }, "apa")).toContain(
      "*8*(3), Article e0193972. https",
    );
  });

  it("leaves the site out when it is the author", () => {
    expect(cite(SAMPLES.web, "apa")).toBe(
      "World Health Organization. (2023, September 13). *Drinking-water*. https://www.who.int/news-room/fact-sheets/detail/drinking-water",
    );
  });
  it("handles chapters, editions, no author and no date", () => {
    expect(cite({ ...SAMPLES.chapter, edition: "2" }, "apa")).toBe(
      "Franklin, A. W. (1978). Management of the problem. In S. M. Smith (Ed.), *The maltreatment of children* (2nd ed., pp. 83–94). MTP.",
    );
    expect(
      cite(
        {
          ...blankSource("book"),
          title: "Merriam-Webster's collegiate dictionary",
          edition: "11th ed.",
          publisher: "Merriam-Webster",
          date: { year: "2003", month: 0, day: "" },
        },
        "apa",
      ),
    ).toBe(
      "*Merriam-Webster's collegiate dictionary* (11th ed.). (2003). Merriam-Webster.",
    );
    expect(cite({ ...blankSource("web"), title: "Who are we?" }, "apa")).toBe(
      "*Who are we?* (n.d.).",
    );
  });
  it("lists up to twenty authors", () => {
    const names = (count: number) =>
      cite({ ...SAMPLES.book, authors: crowd(count) }, "apa");
    expect(names(3)).toMatch(/^A1, J\., A2, J\., & A3, J\. \(2003\)/);
    expect(names(20)).toContain("A19, J., & A20, J.");
    expect(names(22)).toContain("A19, J., . . . A22, J. (2003)");
  });
});

describe("MLA", () => {
  it("matches the book example on style.mla.org", () => {
    const book: Source = {
      ...blankSource("book"),
      authors: [{ first: "Hilary", last: "Mantel" }],
      title: "Wolf Hall",
      publisher: "Picador",
      date: { year: "2010", month: 0, day: "" },
    };
    expect(cite(book, "mla")).toBe(
      "Mantel, Hilary. *Wolf Hall*. Picador, 2010.",
    );
  });

  it("matches published examples", () => {
    expect(cite(SAMPLES.news, "mla")).toBe(
      "Deresiewicz, William. “The death of the artist—and the birth of the creative entrepreneur.” *The Atlantic*, 28 Dec. 2014, www.theatlantic.com/magazine/archive/2015/01/the-death-of-the-artist-and-the-birth-of-the-creative-entrepreneur/383497/.",
    );
    expect(
      cite(
        {
          ...blankSource("journal"),
          authors: [
            { first: "Alvaro", last: "Alonso" },
            { first: "Julio A.", last: "Camargo" },
          ],
          title: "Toxicity of Nitrite",
          container: "Environmental Toxicology",
          volume: "21",
          issue: "1",
          date: { year: "2006", month: 2, day: "3" },
          pages: "90-94",
          link: "doi:10.1002/tox.20155",
        },
        "mla",
      ),
    ).toBe(
      "Alonso, Alvaro, and Julio A. Camargo. “Toxicity of Nitrite.” *Environmental Toxicology*, vol. 21, no. 1, 3 Feb. 2006, pp. 90-94, https://doi.org/10.1002/tox.20155.",
    );
  });
  it("shortens presses, authors and adds the access date", () => {
    expect(
      cite(
        {
          ...SAMPLES.chapter,
          authors: crowd(3),
          publisher: "University of Chicago Press",
        },
        "mla",
      ),
    ).toBe(
      "A1, Jo, et al. “Management of the problem.” *The maltreatment of children*, edited by S. M. Smith, U of Chicago P, 1978, pp. 83-94.",
    );
    expect(cite({ ...SAMPLES.video, accessed: access }, "mla")).toBe(
      "Hepper, Paul. “Fetal alcohol damage.” *YouTube*, 7 Aug. 2009, youtu.be/vywUOQFo0JI. Accessed 4 Jan. 2027.",
    );
  });
  it("names a channel as the uploader", () => {
    const talk = {
      ...SAMPLES.video,
      authors: [{ first: "", last: "TED" }],
    };
    expect(cite(talk, "mla")).toBe(
      "“Fetal alcohol damage.” *YouTube*, uploaded by TED, 7 Aug. 2009, youtu.be/vywUOQFo0JI.",
    );
    expect(toPlain(inText(talk, "mla")[0].text)).toBe(
      "(“Fetal alcohol damage”)",
    );
  });
});

describe("Chicago", () => {
  const thacker: Source = {
    ...blankSource("journal"),
    authors: [{ first: "Toby", last: "Thacker" }],
    title: "Using Music as Historical Text in Teaching European History",
    container: "Cultural and Social History",
    volume: "6",
    issue: "2",
    date: { year: "2009", month: 0, day: "" },
    pages: "187-194",
    link: "10.2752/147800409X411047",
  };
  it("matches published examples", () => {
    expect(cite(thacker, "chicago-notes")).toBe(
      "Thacker, Toby. “Using Music as Historical Text in Teaching European History.” *Cultural and Social History* 6, no. 2 (2009): 187–94. https://doi.org/10.2752/147800409X411047.",
    );
    expect(cite(thacker, "chicago-date")).toBe(
      "Thacker, Toby. 2009. “Using Music as Historical Text in Teaching European History.” *Cultural and Social History* 6 (2): 187–94. https://doi.org/10.2752/147800409X411047.",
    );
    const peril: Source = {
      ...blankSource("book"),
      authors: [
        { first: "Bob", last: "Woodward" },
        { first: "Robert", last: "Costa" },
      ],
      title: "Peril",
      publisher: "Simon & Schuster",
      date: { year: "2021", month: 0, day: "" },
    };
    expect(cite(peril, "chicago-notes")).toBe(
      "Woodward, Bob, and Robert Costa. *Peril*. Simon & Schuster, 2021.",
    );
    expect(cite(peril, "chicago-date")).toBe(
      "Woodward, Bob, and Robert Costa. 2021. *Peril*. Simon & Schuster.",
    );
    expect(
      inText(peril, "chicago-notes", "107").map(({ text }) => starred(text)),
    ).toEqual([
      "Bob Woodward and Robert Costa, *Peril* (Simon & Schuster, 2021), 107.",
      "Woodward and Costa, *Peril*, 107.",
    ]);
  });
  it("writes notes for articles, chapters and undated pages", () => {
    expect(
      inText(thacker, "chicago-notes", "187").map(({ text }) => starred(text)),
    ).toEqual([
      "Toby Thacker, “Using Music as Historical Text in Teaching European History,” *Cultural and Social History* 6, no. 2 (2009): 187, https://doi.org/10.2752/147800409X411047.",
      "Thacker, “Using Music as Historical Text in Teaching European History,” 187.",
    ]);
    expect(
      starred(inText(SAMPLES.chapter, "chicago-notes", "84")[0].text),
    ).toBe(
      "A. W. Franklin, “Management of the problem,” in *The maltreatment of children*, ed. S. M. Smith (MTP, 1978), 84.",
    );
    const yale: Source = {
      ...blankSource("web"),
      authors: [{ first: "", last: "Yale University" }],
      title: "About Yale: Yale Facts",
      container: "Yale University",
      link: "https://www.yale.edu/about-yale/yale-facts",
      accessed: { year: "2017", month: 5, day: "1" },
    };
    expect(cite(yale, "chicago-notes")).toBe(
      "Yale University. “About Yale: Yale Facts.” Accessed May 1, 2017. https://www.yale.edu/about-yale/yale-facts.",
    );
    expect(cite(yale, "chicago-date")).toBe(
      "Yale University. n.d. “About Yale: Yale Facts.” Accessed May 1, 2017. https://www.yale.edu/about-yale/yale-facts.",
    );
    expect(starred(inText(yale, "chicago-notes")[0].text)).toBe(
      "Yale University, “About Yale: Yale Facts,” accessed May 1, 2017, https://www.yale.edu/about-yale/yale-facts.",
    );
  });
  it("lists six authors, then three and et al.", () => {
    expect(
      cite({ ...SAMPLES.book, authors: crowd(6) }, "chicago-notes"),
    ).toMatch(/^A1, Jo, Jo A2, Jo A3, Jo A4, Jo A5, and Jo A6\. /);
    expect(
      cite({ ...SAMPLES.book, authors: crowd(7) }, "chicago-date"),
    ).toMatch(/^A1, Jo, Jo A2, Jo A3, et al\. 2003\. /);
  });
  it("drops The from a newspaper and leaves chapter pages out", () => {
    expect(cite(SAMPLES.news, "chicago-date")).toContain(
      "*Atlantic*, December 28, 2014. https",
    );
    expect(cite(SAMPLES.chapter, "chicago-notes")).toBe(
      "Franklin, A. W. “Management of the problem.” In *The maltreatment of children*, edited by S. M. Smith. MTP, 1978.",
    );
  });
});

describe("Harvard", () => {
  it("matches published examples", () => {
    expect(cite(SAMPLES.chapter, "harvard")).toBe(
      "Franklin, A.W. (1978) ‘Management of the problem’, in S.M. Smith (ed.) *The maltreatment of children*. MTP, pp. 83–94.",
    );
    expect(
      cite(
        {
          ...blankSource("journal"),
          authors: [
            { first: "M", last: "Barke" },
            { first: "G", last: "Mowl" },
          ],
          title: "Málaga – a failed resort of the early twentieth century?",
          container: "Journal of Tourism History",
          volume: "2",
          issue: "3",
          pages: "187-212",
          date: { year: "2016", month: 0, day: "" },
          link: "https://doi.org/10.1080/1755182X.2010.523145",
          accessed: access,
        },
        "harvard",
      ),
    ).toBe(
      "Barke, M. and Mowl, G. (2016) ‘Málaga – a failed resort of the early twentieth century?’, *Journal of Tourism History*, 2(3), pp. 187–212. Available at: https://doi.org/10.1080/1755182X.2010.523145.",
    );
    expect(cite({ ...SAMPLES.web, accessed: access }, "harvard")).toBe(
      "World Health Organization (2023) *Drinking-water*. Available at: https://www.who.int/news-room/fact-sheets/detail/drinking-water (Accessed: 4 January 2027).",
    );
    expect(cite({ ...SAMPLES.news, accessed: access }, "harvard")).toMatch(
      /, \*The Atlantic\*, 28 December\. Available at: \S+ \(Accessed: 4 January 2027\)\.$/,
    );
  });
  it("puts et al. in italics from four authors", () => {
    const source = { ...SAMPLES.book, authors: crowd(4) };
    expect(cite(source, "harvard")).toMatch(/^A1, J\. \*et al\.\* \(2003\)/);
    expect(starred(inText(source, "harvard", "5")[0].text)).toBe(
      "(A1 *et al.*, 2003, p. 5)",
    );
    expect(
      starred(inText({ ...source, authors: crowd(3) }, "harvard")[0].text),
    ).toBe("(A1, A2 and A3, 2003)");
  });
});

describe("citing in the text", () => {
  it("follows each style's punctuation", () => {
    const { journal } = SAMPLES;
    /** Gives the first in-text form without italics. */
    const first = (style: StyleId, page = "") =>
      toPlain(inText(journal, style, page)[0].text);
    expect(first("apa", "120-121")).toBe("(Soto & John, 2017, pp. 120–121)");
    expect(first("mla", "120")).toBe("(Soto and John 120)");
    expect(first("chicago-date", "120")).toBe("(Soto and John 2017, 120)");
    expect(inText(journal, "apa")[1].text).toBe("Soto and John (2017)");
    expect(first("harvard")).toBe("(Soto and John, 2017)");
  });
  it("uses the title when nobody is named", () => {
    const page = { ...blankSource("web"), title: "The long road: A story" };
    expect(starred(inText(page, "apa")[0].text)).toBe(
      "(*The long road: A story*, n.d.)",
    );
    expect(toPlain(inText(page, "mla")[0].text)).toBe("(“long road”)");
  });
});

describe("half-filled forms", () => {
  it("never leave stray punctuation, whatever is blank", () => {
    const fields = [
      "authors",
      "container",
      "editors",
      "publisher",
      "date",
      "volume",
      "issue",
      "pages",
      "link",
    ] as const;
    const wrong = new Set<string>();
    for (const sample of Object.values(SAMPLES)) {
      const full: Source = { ...sample, accessed: access, edition: "2" };
      const blank = blankSource(sample.kind);
      for (let mask = 0; mask < 2 ** fields.length; mask++) {
        const source = { ...full };
        fields.forEach((field, bit) => {
          if (mask & (1 << bit))
            Object.assign(source, { [field]: blank[field] });
        });
        for (const { id } of STYLES)
          for (const text of [
            reference(source, id),
            ...inText(source, id, "5").map((item) => item.text),
          ]) {
            const plain = toPlain(text).replace(/https?:\/\/\S+/g, "URL");
            if (
              /\(\s*\)|,\s*[,.]|\s[,.]|\.\.|,[”’]?$|[Ii]n [.,]|: *$/.test(plain)
            )
              wrong.add(`${id} ${sample.kind}: ${plain}`);
          }
      }
    }
    expect([...wrong].slice(0, 12)).toEqual([]);
  });
});

describe("small parts", () => {
  it("writes initials, editions and links", () => {
    expect(initials("Mary-Ann J")).toBe("M.-A. J.");
    expect(initials("J. K.", "")).toBe("J.K.");
    expect(
      ["1", "2nd ed.", "3", "11", "22", "Revised edition"].map(ordinal),
    ).toEqual(["", "2nd", "3rd", "11th", "22nd", "Revised"]);
    expect(fullLink("https://dx.doi.org/10.1000/182")).toBe(
      "https://doi.org/10.1000/182",
    );
    expect(fullLink("https://example.com/10.1000/182")).toBe(
      "https://example.com/10.1000/182",
    );
  });
  it("shortens page ranges by each style's rule", () => {
    expect(shortRange("225-250", "mla")).toBe("225-50");
    expect(shortRange("103-104", "mla")).toBe("103-04");
    expect(shortRange("395-401", "mla")).toBe("395-401");
    expect(shortRange("103–104", "chicago")).toBe("103–4");
    expect(shortRange("100-104", "chicago")).toBe("100–104");
    expect(shortRange("83-94", "chicago")).toBe("83–94");
    expect(shortRange("321-328", "chicago")).toBe("321–28");
  });
  it("puts titles in sentence case without spoiling DNA", () => {
    expect(
      toSentenceCase("The Structure of DNA: A Short History of McDonald"),
    ).toBe("The structure of DNA: A short history of McDonald");
  });
  it("lists what is missing and sorts the list", () => {
    expect(missingParts(blankSource("book"))).toEqual([
      "author",
      "title",
      "year",
      "publisher",
    ]);
    expect(missingParts(SAMPLES.journal)).toEqual([]);
    expect(
      sortReferences([
        { text: "Zed, A." },
        { text: "“The apple.”" },
        { text: "Moss, B." },
      ]).map(({ text }) => text),
    ).toEqual(["“The apple.”", "Moss, B.", "Zed, A."]);
  });
  it("escapes what was typed", () => {
    const text = reference(
      { ...SAMPLES.book, title: "<img src=x> & co" },
      "apa",
    );
    expect(toHtml(text)).toContain("<i>&lt;img src=x&gt; &amp; co</i>");
    expect(listHtml([text])).not.toContain("<img");
  });
});

it("names an organisation once in MLA when it is also the publisher", () => {
  expect(cite(SAMPLES.web, "mla")).toBe(
    "“Drinking-water.” *World Health Organization*, 13 Sept. 2023, www.who.int/news-room/fact-sheets/detail/drinking-water.",
  );
  expect(toPlain(inText(SAMPLES.web, "mla")[0].text)).toBe(
    "(“Drinking-water”)",
  );
});
