import type { Check } from "@/components/tool/check-list";
import { addMonths, parseDay, toIsoDate, type DayNumber } from "@/lib/dates";
import { formatRupees, parseAmount } from "@/lib/money";
import { fifteenDays } from "@/tools/calculators/_kit/gratuity";
import { pfMonth, type PfBase } from "@/tools/calculators/_kit/provident-fund";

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
  { value: "offer", label: "Offer letter" },
  { value: "appointment", label: "Appointment letter" },
] as const;
export const TERMS = [
  { value: "regular", label: "Permanent" },
  { value: "fixed", label: "Fixed term" },
  { value: "intern", label: "Internship" },
] as const;
export const PF_CHOICES = [
  { value: "ceiling", label: "12% up to the wage ceiling" },
  { value: "full", label: "12% of the full basic pay" },
  { value: "none", label: "No PF" },
] as const;
export const SKILLS = [
  "Unskilled",
  "Semi-skilled",
  "Skilled",
  "Highly skilled",
] as const;

type Kind = (typeof KINDS)[number]["value"];
type Term = (typeof TERMS)[number]["value"];

/** Everything typed into the form. Amounts and counts stay text until they are used. */
export type Offer = {
  kind: Kind;
  sender: Sender;
  reference: string;
  date: string;
  name: string;
  address: string;
  title: string;
  department: string;
  place: string;
  manager: string;
  term: Term;
  start: string;
  /** Last day of a fixed term or an internship. */
  end: string;
  acceptBy: string;
  hours: string;
  probation: string;
  notice: string;
  /** Yearly cost to the company; the monthly stipend is separate. */
  ctc: string;
  variable: string;
  basicPercent: string;
  hraPercent: string;
  pf: PfBase | "none";
  hasGratuity: boolean;
  stipend: string;
  duties: string;
  extra: string;
  needsPapers: boolean;
  /** Particulars that only an appointment letter has. */
  born: string;
  parent: string;
  labourId: string;
  uan: string;
  skill: string;
  hasInsurance: boolean;
  hasMaternity: boolean;
};

/** Returns the example shown at first. */
export const exampleOffer = (today: DayNumber): Offer => ({
  kind: "offer",
  sender: EXAMPLE_SENDER,
  reference: "HR/2027/014",
  date: toIsoDate(today),
  name: "Bilal Khan",
  address: "4 Lake View, Baner\nPune 411045",
  title: "Sales Executive",
  department: "Sales",
  place: "Pune",
  manager: "Charu Mehta, Head of Sales",
  term: "regular",
  start: toIsoDate(today + 35),
  end: toIsoDate(addMonths(today + 35, 6) - 1),
  acceptBy: toIsoDate(today + 7),
  hours: "9:30 am to 6:00 pm, Monday to Friday",
  probation: "6",
  notice: "30",
  ctc: "600000",
  variable: "",
  basicPercent: "50",
  hraPercent: "40",
  pf: "ceiling",
  hasGratuity: true,
  stipend: "20000",
  duties:
    "Looking after existing customers, winning new ones and reporting on sales every week.",
  extra: "",
  needsPapers: true,
  born: "",
  parent: "",
  labourId: "",
  uan: "",
  skill: "Skilled",
  hasInsurance: false,
  hasMaternity: false,
});

/** Takes a value if it is one of a list, or else the first. */
const oneOf = <T extends string>(value: unknown, values: readonly T[]): T =>
  values.find((one) => one === value) ?? values[0];

/** Reads a saved offer field by field. */
export const restoreOffer = (saved: unknown): Offer | undefined => {
  const from = fields(saved);
  if (!("ctc" in from) || !("sender" in from)) return undefined;
  return {
    kind: oneOf(from.kind, ["offer", "appointment"]),
    sender: restoreSender(from.sender),
    reference: text(from.reference),
    date: text(from.date, 10),
    name: text(from.name),
    address: text(from.address, 500),
    title: text(from.title),
    department: text(from.department),
    place: text(from.place),
    manager: text(from.manager),
    term: oneOf(from.term, ["regular", "fixed", "intern"]),
    start: text(from.start, 10),
    end: text(from.end, 10),
    acceptBy: text(from.acceptBy, 10),
    hours: text(from.hours),
    probation: text(from.probation, 10),
    notice: text(from.notice, 10),
    ctc: text(from.ctc, 20),
    variable: text(from.variable, 20),
    basicPercent: text(from.basicPercent, 10),
    hraPercent: text(from.hraPercent, 10),
    pf: oneOf(from.pf, ["ceiling", "full", "none"]),
    hasGratuity: from.hasGratuity === true,
    stipend: text(from.stipend, 20),
    duties: text(from.duties, 3000),
    extra: text(from.extra, 10_000),
    needsPapers: from.needsPapers === true,
    born: text(from.born, 10),
    parent: text(from.parent),
    labourId: text(from.labourId),
    uan: text(from.uan),
    skill: oneOf(from.skill, SKILLS),
    hasInsurance: from.hasInsurance === true,
    hasMaternity: from.hasMaternity === true,
  };
};

export type PayRow = { label: string; monthly?: number; yearly: number };
export type Pay = {
  rows: PayRow[];
  /** Total of the monthly column. */
  monthly: number;
  yearly: number;
  basicShare: number;
};

/** Splits a yearly CTC into its parts; a message says why when that isn't possible. */
export const splitPay = (
  offer: Pick<
    Offer,
    "ctc" | "variable" | "basicPercent" | "hraPercent" | "pf" | "hasGratuity"
  >,
): Pay | string => {
  const ctc = parseAmount(offer.ctc);
  const variable = offer.variable.trim() ? parseAmount(offer.variable) : 0;
  const basicPercent = parseAmount(offer.basicPercent);
  const hraPercent = offer.hraPercent.trim()
    ? parseAmount(offer.hraPercent)
    : 0;
  if (!ctc || ctc < 0) return "Enter the yearly CTC.";
  if (variable === undefined || variable < 0 || variable >= ctc)
    return "The variable pay has to be less than the CTC.";
  if (!basicPercent || basicPercent < 1 || basicPercent > 100)
    return "The basic pay has to be between 1% and 100%.";
  if (hraPercent === undefined || hraPercent < 0 || hraPercent > 100)
    return "The HRA has to be between 0% and 100% of the basic pay.";
  const fixed = ctc - variable;
  const basic = Math.round((fixed * basicPercent) / 100 / 12);
  const hra = Math.round((basic * hraPercent) / 100);
  const pf =
    offer.pf === "none"
      ? 0
      : pfMonth(basic, { base: offer.pf, pensionMember: false }).employer;
  const gratuity = offer.hasGratuity ? Math.round(fifteenDays(basic) / 12) : 0;
  const special = Math.round(fixed / 12) - basic - hra - pf - gratuity;
  if (special < 0)
    return "The parts add up to more than the CTC. Lower the basic pay or the HRA.";
  const parts: [string, number][] = [
    ["Basic pay", basic],
    ["House rent allowance (HRA)", hra],
    ["Special allowance", special],
    ["Employer's share of PF", pf],
    ["Gratuity (set aside)", gratuity],
  ];
  const rows: PayRow[] = parts
    .filter(([, monthly]) => monthly > 0)
    .map(([label, monthly]) => ({ label, monthly, yearly: monthly * 12 }));
  // Months are in whole rupees, so the year is put right in the largest part.
  const rounding = fixed - rows.reduce((sum, { yearly }) => sum + yearly, 0);
  const balance =
    rows.find(({ label }) => label === "Special allowance") ?? rows[0];
  balance.yearly += rounding;
  const monthly = rows.reduce((sum, row) => sum + (row.monthly ?? 0), 0);
  if (variable)
    rows.push({ label: "Variable pay, by performance", yearly: variable });
  return { rows, monthly, yearly: ctc, basicShare: basicPercent };
};

/** Writes "1 month" or "6 months". */
const countOf = (value: string, unit: string): string => {
  const count = parseAmount(value);
  return count === undefined
    ? `[${unit}s]`
    : `${count} ${unit}${count === 1 ? "" : "s"}`;
};

/** Gives the salary table as blocks. */
const payBlocks = (offer: Offer): Block[] => {
  const pay = splitPay(offer);
  if (typeof pay === "string") return [];
  return [
    {
      kind: "table",
      isMoney: true,
      head: ["Part of the pay", "Each month", "Each year"],
      rows: [
        ...pay.rows.map(({ label, monthly, yearly }) => ({
          cells: [
            label,
            monthly === undefined ? "" : formatRupees(monthly),
            formatRupees(yearly),
          ],
        })),
        {
          cells: [
            "Total cost to company (CTC)",
            formatRupees(pay.monthly),
            formatRupees(pay.yearly),
          ],
          isBold: true,
        },
      ],
    },
  ];
};

/** Lists the particulars that the central rules want in an appointment letter. */
const particulars = (offer: Offer): { cells: string[] }[] => {
  const pay = splitPay(offer);
  const isIntern = offer.term === "intern";
  /** Finds the monthly amount of a part of the pay. */
  const monthly = (label: string) =>
    typeof pay === "string"
      ? undefined
      : pay.rows.find((row) => row.label.startsWith(label))?.monthly;
  const allowances = [monthly("House rent"), monthly("Special")].reduce<number>(
    (sum, part) => sum + (part ?? 0),
    0,
  );
  const basic = monthly("Basic");
  return [
    ["Name of the employee", textOr(offer.name, "Name")],
    ["Date of birth", dayOr(offer.born, "Date of birth")],
    ["Father's or mother's name", textOr(offer.parent, "Parent's name")],
    [
      "Aadhaar number (with the employee's consent)",
      "To be filled in by the employee: ____________________",
    ],
    [
      "Labour Identification Number of the establishment",
      textOr(offer.labourId, "Labour Identification Number"),
    ],
    [
      "Universal Account Number or insurance number",
      offer.uan.trim() || "Not available yet",
    ],
    ["Designation", textOr(offer.title, "Job title")],
    [
      "Type of employment",
      offer.term === "regular"
        ? "Regular"
        : `${offer.term === "fixed" ? "Fixed-term employment" : "Internship"} until ${dayOr(offer.end, "Last day")}`,
    ],
    ["Category of skill", offer.skill],
    ["Date of joining", dayOr(offer.start, "First day")],
    [
      "Wages: basic pay and dearness allowance",
      isIntern
        ? `${formatRupees(parseAmount(offer.stipend) ?? 0)} a month`
        : basic === undefined
          ? "[Basic pay]"
          : `${formatRupees(basic)} a month`,
    ],
    [
      "Other allowances",
      !isIntern && allowances ? `${formatRupees(allowances)} a month` : "None",
    ],
    [
      "Social security",
      [
        offer.pf === "none" || isIntern ? "EPFO: no" : "EPFO: yes",
        offer.hasInsurance ? "ESIC: yes" : "ESIC: no",
      ].join(". "),
    ],
    ["Broad nature of duties", textOr(offer.duties, "Duties")],
    ...(offer.hasMaternity
      ? [
          [
            "Maternity benefit",
            "Benefits under Chapter VI of the Code on Social Security, 2020 apply.",
          ],
        ]
      : []),
    ["Other information", "See the terms in this letter."],
  ].map((cells) => ({ cells }));
};

/** Writes the letter. */
export const writeOffer = (offer: Offer): Letter => {
  const { sender, term } = offer;
  const isIntern = term === "intern";
  const isOffer = offer.kind === "offer";
  const company = textOr(sender.company, "Company");
  const title = textOr(offer.title, "Job title");
  const work = isIntern ? "internship" : "employment";
  const pay = splitPay(offer);
  const probation = parseAmount(offer.probation) ?? 0;
  /** Makes a heading with a paragraph under it. */
  const term_ = (heading: string, words: string): Block[] => [
    { kind: "heading", text: heading },
    { kind: "text", text: words },
  ];
  const blocks: Block[] = [
    {
      kind: "ends",
      left: offer.reference.trim() ? `Ref: ${offer.reference.trim()}` : "",
      right: dayOr(offer.date, "Date"),
    },
    {
      kind: "text",
      text: [textOr(offer.name, "Name"), offer.address.trim()]
        .filter(Boolean)
        .join("\n"),
    },
    {
      kind: "title",
      text: isOffer
        ? isIntern
          ? "Offer of internship"
          : "Offer of employment"
        : "Letter of appointment",
    },
    { kind: "text", text: `Dear ${textOr(offer.name, "Name")},` },
    {
      kind: "text",
      text: isOffer
        ? `We are pleased to offer you the position of ${isIntern ? `${title} (intern)` : title} at ${company}. This letter sets out the main terms.`
        : `We are pleased to appoint you as ${isIntern ? `${title} (intern)` : title} at ${company}. This letter sets out the terms of your ${work}.`,
    },
    ...term_(
      "Position and start",
      [
        `You will work as ${title}${offer.department.trim() && ` in the ${offer.department.trim()} team`}.`,
        offer.place.trim() && `Your place of work is ${offer.place.trim()}.`,
        offer.manager.trim() && `You will report to ${offer.manager.trim()}.`,
        term === "regular"
          ? `Your first day is ${dayOr(offer.start, "First day")}.`
          : `Your ${isIntern ? "internship" : "fixed-term employment"} runs from ${dayOr(offer.start, "First day")} to ${dayOr(offer.end, "Last day")}.`,
      ]
        .filter(Boolean)
        .join(" "),
    ),
    ...(isOffer && offer.duties.trim()
      ? term_("Your work", offer.duties.trim())
      : []),
    ...(offer.hours.trim()
      ? term_("Working hours", `${offer.hours.trim().replace(/\.$/, "")}.`)
      : []),
    ...(isIntern
      ? term_(
          "Stipend",
          `You will receive a stipend of ${parseAmount(offer.stipend) ? formatRupees(parseAmount(offer.stipend)!) : "[Stipend]"} a month.`,
        )
      : term_(
          "Pay",
          `Your yearly cost to company (CTC) is ${typeof pay === "string" ? "[CTC]" : formatRupees(pay.yearly)}. The table shows its parts. Your own share of PF, tax and other deductions required by law are taken from the pay.`,
        )),
    ...(isIntern ? [] : payBlocks(offer)),
    ...(!isIntern && probation > 0
      ? term_(
          "Probation",
          `The first ${countOf(offer.probation, "month")} are a probation period. We will tell you in writing when your employment is confirmed.`.replace(
            "The first 1 month are",
            "The first month is",
          ),
        )
      : []),
    ...(offer.notice.trim()
      ? term_(
          "Notice",
          `Either side can end the ${work} with ${countOf(offer.notice, "day")} of written notice.`.replace(
            /days of written/,
            "days' written",
          ),
        )
      : []),
    ...(offer.needsPapers
      ? term_(
          "Documents",
          "This letter depends on proof of your identity, your qualifications and your earlier employment. Please bring the originals on your first day.",
        )
      : []),
    ...(offer.extra.trim()
      ? [
          { kind: "heading", text: "Further terms" } satisfies Block,
          ...paragraphs(offer.extra),
        ]
      : []),
    ...(isOffer
      ? ([
          {
            kind: "text",
            text: `To accept, please sign this letter and return it by ${dayOr(offer.acceptBy, "Date")}. We look forward to working with you.`,
          },
        ] satisfies Block[])
      : ([
          { kind: "heading", text: "Particulars of the appointment" },
          { kind: "table", rows: particulars(offer) },
        ] satisfies Block[])),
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
        {
          picture: "",
          lines: [
            isOffer ? "Accepted by" : "Received and accepted by",
            textOr(offer.name, "Name"),
            "Date: ______________",
          ],
        },
      ],
    },
  ];
  return { sender, blocks };
};

/** Finds what is missing or worth a second look. */
export const checkOffer = (offer: Offer, letter: Letter): Check[] => {
  const checks: Check[] = [];
  const pay = splitPay(offer);
  const [date, start, end, accept] = [
    offer.date,
    offer.start,
    offer.end,
    offer.acceptBy,
  ].map(parseDay);
  if (offer.term !== "intern" && typeof pay === "string")
    checks.push({ level: "missing", text: pay });
  const gaps = gapsIn(letter).filter((gap) => gap !== "CTC");
  if (gaps.length)
    checks.push({
      level: "missing",
      text: `Still to fill in: ${gaps.join(", ")}.`,
    });
  if (offer.kind === "offer" && accept !== undefined) {
    if (date !== undefined && accept < date)
      checks.push({
        level: "missing",
        text: "The last day to accept is before the date of the letter.",
      });
    if (start !== undefined && accept > start)
      checks.push({
        level: "advice",
        text: "The last day to accept is after the first working day.",
      });
  }
  if (
    offer.term !== "regular" &&
    start !== undefined &&
    end !== undefined &&
    end <= start
  )
    checks.push({
      level: "missing",
      text: "The last day has to be after the first day.",
    });
  if (
    offer.kind === "appointment" &&
    date !== undefined &&
    start !== undefined &&
    date > start
  )
    checks.push({
      level: "advice",
      text: "The letter is dated after the first day. The law wants it on appointment.",
    });
  if (offer.term !== "intern" && typeof pay !== "string" && pay.basicShare < 50)
    checks.push({
      level: "advice",
      text: "Basic pay is below 50%. Under the labour codes, allowances above half of the pay count as wages for PF and gratuity, so both can cost more than shown.",
    });
  if (offer.kind === "offer")
    checks.push({
      level: "advice",
      text: "An offer isn't an appointment letter. Issue that one too when the person joins.",
    });
  return checks;
};
