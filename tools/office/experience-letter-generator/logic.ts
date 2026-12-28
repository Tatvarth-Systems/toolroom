import type { Check } from "@/components/tool/check-list";
import { addMonths, parseDay, toIsoDate, type DayNumber } from "@/lib/dates";

import {
  dayOr,
  EXAMPLE_SENDER,
  gapsIn,
  paragraphs,
  restoreSender,
  textOr,
  type Block,
  type Letter,
  type Sender,
} from "../_kit/letter";
import { fields, text } from "../_kit/work";

export const KINDS = [
  { value: "experience", label: "Experience" },
  { value: "relieving", label: "Relieving" },
  { value: "both", label: "Both in one" },
] as const;
export const PRONOUNS = [
  { value: "she", label: "She" },
  { value: "he", label: "He" },
  { value: "they", label: "They" },
] as const;
export const CONDUCTS = [
  { value: "good", label: "Conduct was good" },
  { value: "excellent", label: "Conduct and work were excellent" },
  { value: "none", label: "Say nothing about it" },
] as const;

type Pronoun = (typeof PRONOUNS)[number]["value"];

const WORDS: Record<
  Pronoun,
  { they: string; their: string; them: string; was: string }
> = {
  she: { they: "she", their: "her", them: "her", was: "was" },
  he: { they: "he", their: "his", them: "him", was: "was" },
  they: { they: "they", their: "their", them: "them", was: "were" },
};

/** Everything typed into the form. */
export type Leaver = {
  kind: (typeof KINDS)[number]["value"];
  sender: Sender;
  reference: string;
  date: string;
  name: string;
  pronoun: Pronoun;
  title: string;
  /** Job title at the start, when it was another one. */
  firstTitle: string;
  department: string;
  number: string;
  from: string;
  to: string;
  resigned: string;
  duties: string;
  conduct: (typeof CONDUCTS)[number]["value"];
  isSettled: boolean;
  hasReturned: boolean;
  extra: string;
};

/** Returns the example shown at first. */
export const exampleLeaver = (today: DayNumber): Leaver => ({
  kind: "both",
  sender: EXAMPLE_SENDER,
  reference: "HR/2027/021",
  date: toIsoDate(today),
  name: "Gita Joshi",
  pronoun: "she",
  title: "Warehouse Manager",
  firstTitle: "Warehouse Assistant",
  department: "Operations",
  number: "EF-0042",
  from: toIsoDate(addMonths(today, -45) - 9),
  to: toIsoDate(today),
  resigned: toIsoDate(today - 30),
  duties:
    "planning deliveries, keeping the stock records and leading a team of eight",
  conduct: "good",
  isSettled: false,
  hasReturned: true,
  extra: "",
});

/** Takes a value if it is one of the options, or else the first. */
const oneOf = <T extends string>(
  value: unknown,
  options: readonly { value: T }[],
): T => (options.find((one) => one.value === value) ?? options[0]).value;

/** Reads a saved letter field by field. */
export const restoreLeaver = (saved: unknown): Leaver | undefined => {
  const from = fields(saved);
  if (!("conduct" in from) || !("sender" in from)) return undefined;
  return {
    kind: oneOf(from.kind, KINDS),
    sender: restoreSender(from.sender),
    reference: text(from.reference),
    date: text(from.date, 10),
    name: text(from.name),
    pronoun: oneOf(from.pronoun, PRONOUNS),
    title: text(from.title),
    firstTitle: text(from.firstTitle),
    department: text(from.department),
    number: text(from.number),
    from: text(from.from, 10),
    to: text(from.to, 10),
    resigned: text(from.resigned, 10),
    duties: text(from.duties, 3000),
    conduct: oneOf(from.conduct, CONDUCTS),
    isSettled: from.isSettled === true,
    hasReturned: from.hasReturned === true,
    extra: text(from.extra, 10_000),
  };
};

/** Writes how long someone worked, both days included, e.g. "3 years and 9 months"; blank when the days don't fit. */
export const lengthOfService = (from: string, to: string): string => {
  const [first, last] = [parseDay(from), parseDay(to)];
  if (first === undefined || last === undefined || last < first) return "";
  const end = last + 1;
  let months = 0;
  while (addMonths(first, months + 1) <= end) months += 1;
  /** Writes a number with its unit. */
  const count = (value: number, unit: string) =>
    value > 0 && `${value} ${unit}${value === 1 ? "" : "s"}`;
  const years = Math.floor(months / 12);
  const parts = months
    ? [count(years, "year"), count(months % 12, "month")]
    : [count(end - first, "day")];
  return parts.filter(Boolean).join(" and ");
};

/** Starts a sentence with a capital letter. */
const capital = (words: string): string =>
  words.charAt(0).toUpperCase() + words.slice(1);

/** Writes the letter. */
export const writeLeaver = (leaver: Leaver): Letter => {
  const { sender, kind } = leaver;
  const { they, their, them, was } = WORDS[leaver.pronoun];
  const name = textOr(leaver.name, "Name");
  const company = textOr(sender.company, "Company");
  const title = textOr(leaver.title, "Job title");
  const service = lengthOfService(leaver.from, leaver.to);
  const hasExperience = kind !== "relieving";
  const hasRelief = kind !== "experience";
  const number = leaver.number.trim();
  const firstTitle = leaver.firstTitle.trim();
  const duties = leaver.duties.trim().replace(/\.$/, "");
  const sentences = [
    `This is to certify that ${name}${number && ` (employee number ${number})`} worked with ${company} from ${dayOr(leaver.from, "First day")} to ${dayOr(leaver.to, "Last day")}${service && `, a period of ${service}`}.`,
    firstTitle && firstTitle !== title
      ? `${capital(they)} joined as ${firstTitle} and ${was} ${title}${leaver.department.trim() && ` in the ${leaver.department.trim()} team`} when ${they} left.`
      : `${capital(they)} ${was} employed as ${title}${leaver.department.trim() && ` in the ${leaver.department.trim()} team`}.`,
  ];
  const blocks: (Block | false)[] = [
    {
      kind: "ends",
      left: leaver.reference.trim() ? `Ref: ${leaver.reference.trim()}` : "",
      right: dayOr(leaver.date, "Date"),
    },
    {
      kind: "title",
      text: {
        experience: "Experience certificate",
        relieving: "Relieving letter",
        both: "Relieving and experience letter",
      }[kind],
    },
    {
      kind: "text",
      text: hasExperience ? "To whom it may concern" : `Dear ${name},`,
    },
    ...(hasExperience
      ? ([
          { kind: "text", text: sentences.join(" ") },
          ...(duties
            ? [
                {
                  kind: "text",
                  text: `${capital(their)} work included ${duties.charAt(0).toLowerCase() + duties.slice(1)}.`,
                },
              ]
            : []),
          ...(leaver.conduct === "none"
            ? []
            : [
                {
                  kind: "text",
                  text:
                    leaver.conduct === "good"
                      ? `During this time, ${their} conduct was good.`
                      : `During this time, ${their} conduct and ${their} work were excellent.`,
                },
              ]),
        ] as Block[])
      : []),
    hasRelief &&
      (hasExperience
        ? {
            kind: "text",
            text: `${leaver.resigned ? `We accepted ${their} resignation of ${dayOr(leaver.resigned, "Date")}. ` : ""}${capital(they)} ${was} relieved of all duties at the end of ${dayOr(leaver.to, "Last day")}.`,
          }
        : {
            kind: "text",
            text: `${leaver.resigned ? `We have accepted your resignation of ${dayOr(leaver.resigned, "Date")}. ` : ""}You are relieved of all duties as ${title}${number && ` (employee number ${number})`} at the end of ${dayOr(leaver.to, "Last day")}.`,
          }),
    hasRelief &&
      leaver.hasReturned && {
        kind: "text",
        text: `${hasExperience ? capital(they) : "You"} ${leaver.pronoun === "they" || !hasExperience ? "have" : "has"} handed over ${hasExperience ? their : "your"} work and returned the property of the company.`,
      },
    hasRelief && {
      kind: "text",
      text: leaver.isSettled
        ? "All dues have been settled in full."
        : "The final settlement is made separately.",
    },
    ...paragraphs(leaver.extra),
    {
      kind: "text",
      text: hasExperience
        ? `We thank ${them} for ${their} work and wish ${them} every success.`
        : "Thank you for your work. We wish you every success.",
    },
    {
      kind: "sign",
      people: [
        {
          picture: sender.signature,
          lines: [
            `For ${company}`,
            textOr(sender.signer, "Signed by"),
            sender.signerTitle,
          ].filter(Boolean),
        },
      ],
    },
  ];
  return { sender, blocks: blocks.filter((block) => block !== false) };
};

/** Finds what is missing or worth a second look. */
export const checkLeaver = (leaver: Leaver, letter: Letter): Check[] => {
  const checks: Check[] = [];
  const gaps = gapsIn(letter);
  const [date, from, to, resigned] = [
    leaver.date,
    leaver.from,
    leaver.to,
    leaver.resigned,
  ].map(parseDay);
  if (gaps.length)
    checks.push({
      level: "missing",
      text: `Still to fill in: ${gaps.join(", ")}.`,
    });
  if (from !== undefined && to !== undefined && to < from)
    checks.push({
      level: "missing",
      text: "The last working day is before the first one.",
    });
  if (date !== undefined && to !== undefined && date < to)
    checks.push({
      level: "advice",
      text: "The letter is dated before the last working day. Issue it on that day or later.",
    });
  if (
    leaver.kind !== "experience" &&
    resigned !== undefined &&
    to !== undefined &&
    resigned > to
  )
    checks.push({
      level: "missing",
      text: "The resignation is dated after the last working day.",
    });
  if (leaver.kind !== "experience" && !leaver.isSettled)
    checks.push({
      level: "advice",
      text: "Since the labour codes, wages are due within two working days after someone leaves.",
    });
  return checks;
};
