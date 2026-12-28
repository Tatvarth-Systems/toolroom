import type { Check } from "@/components/tool/check-list";
import { MONTH_NAMES, toIsoDate, type DayNumber } from "@/lib/dates";

import { readColor } from "../_kit/sheet";
import { fields, list, text } from "../_kit/work";

export const DESIGNS = [
  { value: "classic", label: "Classic" },
  { value: "modern", label: "Modern" },
  { value: "compact", label: "Compact" },
] as const;
export type Design = (typeof DESIGNS)[number]["value"];

export const MOST_ENTRIES = 15;

/** Something with dates: a job, a course of study or a project. */
export type Entry = {
  id: string;
  title: string;
  place: string;
  from: string;
  to: string;
  /** One point on each line. */
  points: string;
};
export type EntryList = "jobs" | "education" | "projects";
export const ENTRY_LISTS: readonly EntryList[] = [
  "jobs",
  "education",
  "projects",
];

export type Resume = {
  design: Design;
  color: string;
  /** Puts education and projects above the jobs, for people at the start of their career. */
  isStarter: boolean;
  name: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  /** One web address on each line. */
  links: string;
  summary: string;
  /** One group on each line, such as "Accounts: Tally Prime, GST returns". */
  skills: string;
  jobs: Entry[];
  education: Entry[];
  projects: Entry[];
  /** One on each line. */
  certificates: string;
  languages: string;
};

export type Item =
  | {
      kind: "entry";
      title: string;
      place: string;
      dates: string;
      points: string[];
    }
  | { kind: "text"; text: string }
  | { kind: "point"; text: string }
  | { kind: "pair"; label: string; text: string };
/** A resume ready to be shown, printed or written as a Word file. */
export type Written = {
  name: string;
  headline: string;
  contacts: { text: string; href: string }[];
  sections: { title: string; items: Item[] }[];
};

/** Returns the example shown at first. */
export const exampleResume = (): Resume => ({
  design: "classic",
  color: "#1d4ed8",
  isStarter: false,
  name: "Asha Verma",
  headline: "Accounts Executive with 4 years in GST and payables",
  email: "asha.verma@example.com",
  phone: "+91 98000 00000",
  city: "Pune",
  links: "https://www.linkedin.com/in/example",
  summary:
    "Accounts executive in a trading company with 120 suppliers. Files GST returns, matches GSTR-2B every month and closes the books by the fifth working day. Looking for a senior role in a growing finance team.",
  skills:
    "Accounts: Tally Prime, GST returns, TDS, bank reconciliation\nTools: Excel (pivot tables, XLOOKUP), Zoho Books",
  jobs: [
    {
      id: "1",
      title: "Accounts Executive",
      place: "Example Traders, Pune",
      from: "Jul 2024",
      to: "Present",
      points:
        "Match 900 purchase invoices a month with GSTR-2B and follow up on missing ones\nCut the month-end closing from 9 to 5 working days with a shared checklist\nTrained 2 new colleagues in Tally Prime",
    },
    {
      id: "2",
      title: "Accounts Assistant",
      place: "Example Motors, Nashik",
      from: "Aug 2022",
      to: "Jun 2024",
      points:
        "Entered 60 sales and purchase vouchers a day\nPrepared payment reminders that brought overdue bills down by 30%",
    },
  ],
  education: [
    {
      id: "1",
      title: "B.Com., First Class",
      place: "Example College, Nashik",
      from: "2019",
      to: "2022",
      points: "",
    },
  ],
  projects: [],
  certificates: "Tally Prime with GST, 2023",
  languages: "Hindi, Marathi, English",
});

/** Returns a blank resume in the same look. */
export const emptyResume = ({ design, color, isStarter }: Resume): Resume => ({
  design,
  color,
  isStarter,
  name: "",
  headline: "",
  email: "",
  phone: "",
  city: "",
  links: "",
  summary: "",
  skills: "",
  jobs: [],
  education: [],
  projects: [],
  certificates: "",
  languages: "",
});

/** Reads a saved resume field by field. */
export const restoreResume = (saved: unknown): Resume | undefined => {
  const from = fields(saved);
  if (!ENTRY_LISTS.every((key) => Array.isArray(from[key]))) return undefined;
  /** Reads a list of entries and numbers them anew. */
  const entries = (key: EntryList): Entry[] =>
    list(from[key], MOST_ENTRIES, (entry) => fields(entry)).map(
      (entry, index) => ({
        id: String(index + 1),
        title: text(entry.title),
        place: text(entry.place),
        from: text(entry.from, 30),
        to: text(entry.to, 30),
        points: text(entry.points, 5000),
      }),
    );
  return {
    design:
      DESIGNS.find(({ value }) => value === from.design)?.value ?? "classic",
    color: readColor(from.color, "#1d4ed8"),
    isStarter: from.isStarter === true,
    name: text(from.name),
    headline: text(from.headline),
    email: text(from.email),
    phone: text(from.phone),
    city: text(from.city),
    links: text(from.links, 1000),
    summary: text(from.summary, 3000),
    skills: text(from.skills, 3000),
    jobs: entries("jobs"),
    education: entries("education"),
    projects: entries("projects"),
    certificates: text(from.certificates, 3000),
    languages: text(from.languages, 500),
  };
};

/** Splits text into lines without empty ones and without the bullets that were typed or pasted. */
const linesOf = (value: string): string[] =>
  value
    .split(/\r\n?|\n/)
    .map((line) => line.replace(/^\s*(?:[-*•‣▪●◦–]\s*)+/, "").trim())
    .filter(Boolean);

/** Makes a link that can be clicked; only plain web addresses become one. */
const linkOf = (line: string): { text: string; href: string } => {
  const address = /^https?:\/\//i.test(line) ? line : `https://${line}`;
  const shown = line.replace(/^https?:\/\/(?:www\.)?/i, "").replace(/\/$/, "");
  return /^https?:\/\/[^\s/.]+\.[^\s"<>]+$/i.test(address)
    ? { text: shown, href: address }
    : { text: line, href: "" };
};

/** Turns the fields into the finished text, leaving out everything that is empty. */
export const writeResume = (resume: Resume): Written => {
  /** Writes the entries of a list that say something. */
  const entries = (key: EntryList): Item[] =>
    resume[key]
      .filter(({ title, place, points }) => `${title}${place}${points}`.trim())
      .map(({ title, place, from, to, points }) => ({
        kind: "entry",
        title: title.trim(),
        place: place.trim(),
        dates: [from.trim(), to.trim()].filter(Boolean).join(" – "),
        points: linesOf(points),
      }));
  const jobs = { title: "Experience", items: entries("jobs") };
  const education = { title: "Education", items: entries("education") };
  const projects = { title: "Projects", items: entries("projects") };
  const skills = {
    title: "Skills",
    items: linesOf(resume.skills).map((line): Item => {
      const [, label, rest] = /^([^:]{1,40}):\s*(\S.*)$/.exec(line) ?? [];
      return label
        ? { kind: "pair", label, text: rest }
        : { kind: "text", text: line };
    }),
  };
  const email = resume.email.trim();
  return {
    name: resume.name.trim(),
    headline: resume.headline.trim(),
    contacts: [
      { text: resume.phone.trim(), href: "" },
      {
        text: email,
        href: /^[^\s@?&]+@[^\s@?&]+$/.test(email) ? `mailto:${email}` : "",
      },
      { text: resume.city.trim(), href: "" },
      ...linesOf(resume.links).map(linkOf),
    ].filter((contact) => contact.text),
    sections: [
      {
        title: "Summary",
        items: linesOf(resume.summary).map((line): Item => ({
          kind: "text",
          text: line,
        })),
      },
      ...(resume.isStarter
        ? [education, skills, projects, jobs]
        : [jobs, projects, skills, education]),
      {
        title: "Certificates",
        items: linesOf(resume.certificates).map((line): Item => ({
          kind: "point",
          text: line,
        })),
      },
      {
        title: "Languages",
        items: linesOf(resume.languages).map((line): Item => ({
          kind: "text",
          text: line,
        })),
      },
    ].filter(({ items }) => items.length),
  };
};

/** Reads a month as people write it, counted in months; the end of "2022" is its last month. */
export const readMonth = (
  value: string,
  isEnd: boolean,
  today: DayNumber,
): number | undefined => {
  const typed = value.trim().toLowerCase();
  if (
    /^(?:present|now|today|current|currently|till date|to date)$/.test(typed)
  ) {
    const [year, month] = toIsoDate(today).split("-").map(Number);
    return year * 12 + month - 1;
  }
  const year = Number(/\b(?:19|20)\d{2}\b/.exec(typed)?.[0]);
  if (!year) return undefined;
  const name = /[a-z]{3,}/.exec(typed)?.[0];
  const named = name
    ? MONTH_NAMES.findIndex((month) => month.toLowerCase().startsWith(name))
    : -1;
  if (named >= 0) return year * 12 + named;
  const number = Number(
    /^(\d{1,2})\s*[/.-]\s*\d{4}$/.exec(typed)?.[1] ??
      /^\d{4}\s*-\s*(\d{1,2})$/.exec(typed)?.[1],
  );
  if (number >= 1 && number <= 12) return year * 12 + number - 1;
  return year * 12 + (isEnd ? 11 : 0);
};

/** Longest gap between two jobs that isn't mentioned, in months. */
const QUIET_GAP = 6;

/** Finds what recruiters stumble over: missing contacts, dates that don't fit, points without facts. */
export const checkResume = (resume: Resume, today: DayNumber): Check[] => {
  const checks: Check[] = [];
  /** Notes something that is missing or wrong. */
  const missing = (words: string) =>
    checks.push({ level: "missing", text: words });
  /** Notes something to think about. */
  const advice = (words: string) =>
    checks.push({ level: "advice", text: words });

  if (!resume.name.trim()) missing("Your name is missing.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resume.email.trim()))
    missing("Add an email address that works.");
  if (resume.phone.replace(/\D/g, "").length < 8)
    missing("Add a phone number.");
  if (!resume.jobs.length && !resume.education.length)
    missing("Add a job or your education.");

  for (const key of ENTRY_LISTS)
    for (const { title, place, from, to } of resume[key]) {
      const [start, end] = [
        readMonth(from, false, today),
        readMonth(to, true, today),
      ];
      const label = title.trim() || place.trim() || "An entry without a title";
      if (start !== undefined && end !== undefined && end < start)
        missing(`${label} ends before it starts.`);
      if (key === "jobs" && start === undefined)
        advice(`${label}: write when you started, such as Jul 2024.`);
    }

  const dated = resume.jobs.flatMap((job) => {
    const start = readMonth(job.from, false, today);
    const end = readMonth(job.to || "present", true, today);
    return start === undefined || end === undefined || end < start
      ? []
      : [{ name: job.place.trim() || job.title.trim(), start, end }];
  });
  if (dated.some(({ start }, index) => index && start > dated[index - 1].start))
    advice("Put the newest job first. Use the arrows to change the order.");
  const inOrder = [...dated].sort((a, b) => a.start - b.start);
  let busyUntil = inOrder.at(0)?.end ?? 0;
  for (const { name, start, end } of inOrder.slice(1)) {
    const gap = start - busyUntil - 1;
    if (gap >= QUIET_GAP)
      advice(
        `${gap} months are open before ${name}. If you studied, freelanced or cared for somebody, one line about it answers the question.`,
      );
    busyUntil = Math.max(busyUntil, end);
  }

  const points = [...resume.jobs, ...resume.projects].flatMap((entry) =>
    linesOf(entry.points),
  );
  if (points.length >= 3 && points.filter((one) => /\d/.test(one)).length < 2)
    advice(
      "Hardly any point has a number. How many, how often, how much faster? Numbers make work easy to picture.",
    );
  const long = points.find((one) => one.length > 220);
  if (long)
    advice(`This point is long: “${long.slice(0, 50)}…” Split it or cut it.`);
  if (resume.summary.trim().split(/\s+/).length > 70)
    advice("The summary has more than 70 words. Three sentences are enough.");
  const everything = JSON.stringify(writeResume(resume));
  if (
    /\b(?:date of birth|d\.?o\.?b\.?|father'?s name|marital status|aadhaar|passport no|religion)\b/i.test(
      everything,
    )
  )
    advice(
      "Leave out private details such as date of birth, father's name or Aadhaar. A first application doesn't need them.",
    );
  if (/responsible for/i.test(everything))
    advice(
      "“Responsible for” says what was planned. Start with what you did: Managed, Built, Trained, Reduced.",
    );
  if (!checks.length)
    checks.push({
      level: "good",
      text: "Contacts, dates and points look complete. Have somebody else read it once more.",
    });
  return checks;
};
