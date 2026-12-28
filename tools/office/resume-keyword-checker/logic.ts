import type { Check } from "@/components/tool/check-list";
import { STOP_WORDS } from "@/tools/text/_kit/segment";

import { SKILLS } from "./skills";

/** How strongly an ad asks for something. */
export type Need = "must" | "nice" | "";

export type Term = {
  name: string;
  need: Need;
  /** How often the ad names it. */
  inAd: number;
  /** How often the resume names it. */
  inResume: number;
  /** Line of the ad in which it is first named. */
  line: string;
};

/** Most terms taken from an ad. */
const MOST_TERMS = 45;

/** Words that every ad has and that no resume needs. */
const FILLER = new Set(
  "ability able across activities additional apply applicant applicants applications benefits best bonus candidate candidates career client clients closely company competitive contact culture customers daily day days deadline degree degrees deliver description detail details develop developing duties dynamic employee employees employer ensure environment equal etc excellent exciting experience experienced expert fast field flexible following friendly fresher freshers full good great growing growth handle hands-on help high highly hiring hours ideal immediate include includes including industry interview job join joiner joiners joining key knowledge lakh lakhs leading level like location looking lpa maintain major make manage managing minimum month monthly months motivated must need needed new nice office opportunity opportunities organization organisation package paced part passion passionate people perform perks person plus position positive preferred prior proficiency proficient proven provide qualification qualifications related relevant remote report required requirement requirements resume role roles salary self senior shift similar skill skills solid someone strong successful suitable support take team teams time top understanding urgent use used using various vacancy week weekly weeks well willing within work worked working world write written year yearly years yrs".split(
    " ",
  ),
);

/** Short names in capitals that aren't skills. */
const NO_SKILL = new Set(
  "AM PM CTC LPA INR USD IST WFH WFO JD CV HR MNC NCR KM CEO CTO CFO COO MD VP EOE FAQ NA TBD ASAP PIN ID US UK UAE EU LLP PVT LTD AND OR NOT THE FOR WITH YOU WE OUR ALL ANY JOB ROLE TEAM WORK BE MBA BBA BCA MCA BE BTECH MTECH BCOM MCOM BSC MSC CA CS PHD".split(
    " ",
  ),
);

/** Brings a word to a common form, so that "invoices" finds "invoice" and "testing" finds "test". */
export const stem = (word: string): string => {
  if (word.length < 4 || /[^\p{L}]/u.test(word)) return word;
  const one = word
    .replace(/ies$/, "y")
    .replace(/(ss|x|ch|sh)es$/, "$1")
    .replace(/([^s])s$/, "$1");
  const base = one.replace(/(?:ing|ed)$/, "");
  // "spring" and "need" would lose too much.
  if (base === one || base.length < 3 || !/[aeiouy]/.test(base))
    return one.replace(/e$/, "");
  return base.replace(/([^aeiouls])\1$/, "$1").replace(/e$/, "");
};

/** Splits text into plain words. Signs that belong to names stay: C++, C#, Node.js. */
export const wordsIn = (text: string): string[] =>
  (
    text
      .toLowerCase()
      .replace(/(^|[^\p{L}\p{N}])\.net\b/gu, "$1dotnet")
      .replace(/[’']s\b/g, "")
      // "Excel at" and "excel in" are about being good, not about the program.
      .replace(/\bexcel(?=\s+(?:in|at)\s+(?:a|an|the|your|this)\b)/g, "")
      .match(
        /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:\.[\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*(?:\+\+|#)?/gu,
      ) ?? []
  ).map(stem);

/** Counts how often a run of words is in a text. */
const countRun = (words: readonly string[], run: readonly string[]): number => {
  if (!run.length) return 0;
  let count = 0;
  for (let start = 0; start + run.length <= words.length; start += 1)
    if (run.every((word, index) => words[start + index] === word)) count += 1;
  return count;
};

/** Every name of a skill in its common form, with the skill it belongs to. */
const BY_NAME = new Map(
  SKILLS.flatMap((skill) =>
    [skill.name, ...skill.others].map(
      (name) => [wordsIn(name).join(" "), skill] as const,
    ),
  ),
);

/** Finds the skill that a term is another name of. */
const skillOf = (term: string) => BY_NAME.get(wordsIn(term).join(" "));

/** Lists the runs of words that stand for a term, without those that contain a shorter one: "MS Excel" is counted as "Excel". */
const findRuns = (term: string): string[][] => {
  const skill = skillOf(term);
  const names = skill ? [skill.name, ...skill.others] : [term];
  const runs = [...new Set(names.map((name) => wordsIn(name).join(" ")))]
    .filter(Boolean)
    .map((run) => run.split(" "));
  return runs.filter(
    (run) => !runs.some((other) => other !== run && countRun(run, other) > 0),
  );
};

/** Runs of all skills, worked out once because every key press compares them again. */
const SKILL_RUNS = new Map(SKILLS.map(({ name }) => [name, findRuns(name)]));

/** Counts a term in a text, with the other ways to write it. */
export const countTerm = (words: readonly string[], term: string): number =>
  (SKILL_RUNS.get(term) ?? findRuns(term)).reduce(
    (sum, run) => sum + countRun(words, run),
    0,
  );

type AdLine = { text: string; need: Need };

const MUST =
  /\b(?:must|required|requirements?|mandatory|essential|minimum|qualifications?|what you need|who you are|skills needed|key skills)\b/i;
const NICE =
  /\b(?:nice to have|good to have|preferred|preferably|desirable|desired|a plus|an advantage|added advantage|bonus)\b/i;
const OTHER =
  /^(?:about (?:us|the company)|who we are|benefits|perks|what we offer|we offer|why join|equal opportunity|how to apply|salary|location|disclaimer)\b/i;
const TASKS =
  /^(?:responsibilities|key responsibilities|roles?(?: and| &) responsibilities|job description|what you(?:'|’)?ll do|what you will do|duties|your role|the role)\b/i;

/** Splits an ad into lines and notes which ones ask for something. Parts about the company are left out. */
export const readAd = (ad: string): AdLine[] => {
  let part: Need | "skip" = "";
  const lines: AdLine[] = [];
  for (const raw of ad.split(/\r\n?|\n/)) {
    const text = raw.replace(/^[\s•*·▪●◦–-]+/, "").trim();
    if (!text) continue;
    // A heading is short and has no full stop at its end.
    if (text.length <= 50 && !/[.!?]$/.test(text) && !/:\s*\S/.test(text)) {
      const title = text.replace(/:$/, "");
      const isShort = title.split(/\s+/).length <= 6;
      if (OTHER.test(title)) {
        part = "skip";
        continue;
      }
      if (TASKS.test(title)) {
        part = "";
        continue;
      }
      if (isShort && NICE.test(title)) {
        part = "nice";
        continue;
      }
      if (isShort && MUST.test(title)) {
        part = "must";
        continue;
      }
    }
    if (part === "skip") continue;
    // A long line can hold several sentences with different wishes.
    for (const sentence of text.split(/(?<=[.;!?])\s+(?=\p{Lu})/u))
      lines.push({
        text: sentence,
        need: NICE.test(sentence)
          ? "nice"
          : MUST.test(sentence)
            ? "must"
            : part,
      });
  }
  return lines;
};

/** Words after which an ad names what it wants. */
const CUE =
  /\b(?:experience (?:in|with|of|using)|knowledge of|proficien(?:t|cy) (?:in|with)|familiar(?:ity)? with|expertise in|skilled in|understanding of|exposure to|hands-on (?:with|in)|certified in|certification in)\s+([^.;:()]+)/gi;

/** Tells whether a piece of an ad can stand for a skill. */
const isTerm = (piece: string): boolean => {
  const words = piece.toLowerCase().split(/\s+/);
  return (
    words.length <= 3 &&
    piece.length >= 3 &&
    piece.length <= 40 &&
    /\p{L}/u.test(piece) &&
    words.every((word) => !STOP_WORDS.has(word)) &&
    words.some((word) => !FILLER.has(word)) &&
    !FILLER.has(words[0]) &&
    !FILLER.has(words[words.length - 1])
  );
};

/** Finds the terms of an ad that aren't in the list of skills. */
const otherTerms = (lines: readonly AdLine[]): Set<string> => {
  const found = new Set<string>();
  const phrases = new Map<string, { count: number; name: string }>();
  for (const { text } of lines) {
    for (const [, list] of text.matchAll(CUE))
      for (const piece of list.split(
        /,|\/|\band\b|\bor\b|&|\bsuch as\b|\blike\b/i,
      )) {
        const name = piece.trim().replace(/^(?:the|a|an)\s+/i, "");
        if (isTerm(name)) found.add(name);
      }
    // Names in capitals, unless the whole line is in capitals.
    if (/\p{Ll}/u.test(text))
      for (const [name] of text.matchAll(/\b[A-Z][A-Z\d]{1,6}\b/g))
        if (!NO_SKILL.has(name)) found.add(name);
    // Pairs of words that the ad repeats.
    for (const part of text.split(/[^\p{L}\p{M}\p{N}\s-]+/u)) {
      const words = part.trim().split(/\s+/);
      for (let index = 0; index + 2 <= words.length; index += 1) {
        const name = words.slice(index, index + 2).join(" ");
        if (!isTerm(name) || /\d/.test(name)) continue;
        if (
          words
            .slice(index, index + 2)
            .some((word) => FILLER.has(word.toLowerCase()) || word.length < 4)
        )
          continue;
        const key = wordsIn(name).join(" ");
        const entry = phrases.get(key) ?? { count: 0, name };
        phrases.set(key, { ...entry, count: entry.count + 1 });
      }
    }
  }
  for (const { count, name } of phrases.values())
    if (count > 1) found.add(name);
  return found;
};

/** Finds what an ad asks for and looks for each of it in a resume. `extra` are terms that the visitor added. */
export const compareWithAd = (
  ad: string,
  resume: string,
  extra: readonly string[] = [],
): Term[] => {
  const lines = readAd(ad);
  const wordLines = lines.map((line) => ({
    ...line,
    words: wordsIn(line.text),
  }));
  const resumeWords = wordsIn(resume);
  const names = new Map<string, string>();
  for (const { name } of SKILLS)
    if (wordLines.some(({ words }) => countTerm(words, name)))
      names.set(wordsIn(name).join(" "), name);
  for (const name of [...otherTerms(lines), ...extra]) {
    const known = skillOf(name)?.name ?? name;
    const key = wordsIn(known).join(" ");
    if (key && !names.has(key)) names.set(key, known);
  }
  const wanted = new Set(extra.map((name) => wordsIn(name).join(" ")));
  const terms = [...names].map(([key, name]) => {
    const hits = wordLines.filter(({ words }) => countTerm(words, name));
    const needs = new Set(hits.map(({ need }) => need));
    return {
      key,
      name,
      need: needs.has("must")
        ? ("must" as const)
        : needs.has("nice") && !needs.has("")
          ? ("nice" as const)
          : ("" as const),
      inAd: hits.reduce((sum, { words }) => sum + countTerm(words, name), 0),
      inResume: countTerm(resumeWords, name),
      line: hits.at(0)?.text ?? "",
    };
  });
  /** Orders terms: what is required first, then what the ad names often. */
  const weight = ({ need, inAd }: Term) =>
    (need === "must" ? 100 : need === "nice" ? 0 : 50) + inAd;
  return (
    terms
      // "GST" inside "GST returns" says nothing new if the ad never names it alone.
      .filter(
        (term) =>
          wanted.has(term.key) ||
          !terms.some(
            (other) =>
              other !== term &&
              other.inAd >= term.inAd &&
              countRun(other.key.split(" "), term.key.split(" ")) > 0,
          ),
      )
      .sort((a, b) => weight(b) - weight(a) || a.name.localeCompare(b.name))
      .slice(0, MOST_TERMS)
      .map(({ name, need, inAd, inResume, line }) => ({
        name,
        need,
        inAd,
        inResume,
        line,
      }))
  );
};

const CONDITION =
  /\b(?:\d+\s*(?:\+|-|–|to)?\s*\d*\s*\+?\s*(?:years?|yrs?)|degree|graduates?|graduation|diploma|b\.?\s?tech|b\.?e\.?|b\.?com|m\.?com|mba|bca|mca|chartered accountant|licen[cs]e|relocat\w*|travel|notice period|immediate joiners?|night shifts?|rotational|on-?site|work from office)\b/i;

/** Lists the lines of an ad about years, degrees, places and shifts, which no word count can answer. */
export const conditionsIn = (ad: string): string[] =>
  [
    ...new Set(
      readAd(ad)
        .map(({ text }) => text)
        .filter((text) => CONDITION.test(text)),
    ),
  ].slice(0, 8);

/** Checks if a program could read the resume, from the text that came out of it. */
export const checkText = (resume: string, isFile: boolean): Check[] => {
  const words = resume.trim().split(/\s+/).filter(Boolean);
  if (words.length < 20)
    return [
      {
        level: "missing",
        text: isFile
          ? "Hardly any text came out of this file. It is probably a scan or a picture, and most hiring software can't read it either. Make a new file from Word or a resume builder."
          : "Paste the whole resume, or open the file.",
      },
    ];
  const checks: Check[] = [];
  if (!/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(resume))
    checks.push({
      level: "missing",
      text: "No email address was found in the text. If it is in your file, it may be part of a picture.",
    });
  if (!/(?:\+?\d[\s().-]*){10,}/.test(resume))
    checks.push({
      level: "missing",
      text: "No phone number with ten digits was found in the text.",
    });
  if (/(?:\b\p{Lu}\s){5,}/u.test(resume))
    checks.push({
      level: "advice",
      text: "A heading has spaces between its letters, such as S K I L L S. Programs read that as single letters. Use letter spacing in the font settings instead.",
    });
  if (/[\ue000-\uf8ff\ufffd]/.test(resume))
    checks.push({
      level: "advice",
      text: "Some signs came out unreadable. They are often icons for phone or email. Write the word next to them.",
    });
  const headings = [
    [
      "experience",
      /^\W*(?:work |professional )?(?:experience|employment|work history)/im,
    ],
    ["education", /^\W*(?:education|academic|qualifications?)/im],
    ["skills", /^\W*(?:key |technical |core )?skills/im],
  ] as const;
  const absent = headings.filter(([, look]) => !look.test(resume));
  if (absent.length)
    checks.push({
      level: "advice",
      text: `No heading for ${absent.map(([name]) => name).join(" and ")} was found. Usual headings help people and programs to find their way.`,
    });
  if (words.length > 1100)
    checks.push({
      level: "advice",
      text: `The resume has about ${Math.round(words.length / 50) * 50} words. Two pages hold about 900.`,
    });
  if (!checks.length)
    checks.push({
      level: "good",
      text: "The text can be read, with contacts and the usual headings.",
    });
  return checks;
};

export const EXAMPLE_AD = `Accounts Executive, Pune

Responsibilities
- File monthly GST returns and match GSTR-2B with the purchase register
- Vendor payments and bank reconciliation
- Prepare MIS reports for the management
- Support the statutory audit

Requirements
- B.Com. with 3 to 5 years of experience in accounts payable
- Tally Prime and advanced Excel, including pivot tables
- Knowledge of TDS and payroll

Good to have
- SAP FICO
- Experience with Zoho Books`;

export const EXAMPLE_RESUME = `Asha Verma
asha.verma@example.com | +91 98000 00000 | Pune

Experience
Accounts Executive, Example Traders, Jul 2024 to Present
- Match 900 purchase invoices a month with GSTR-2B
- File GST returns for two companies
- Reconcile four bank accounts every week

Education
B.Com., Example College, 2022

Skills
Tally Prime, MS Excel, TDS, Zoho Books`;
