import type { Check } from "@/components/tool/check-list";

import { parseAddress } from "../_kit/ip";

/** Services that send mail for a domain, with the name each one asks to include. Checked on their own help pages, or in Google's list of senders. */
export const SENDERS = [
  { name: "Google Workspace", include: "_spf.google.com" },
  { name: "Microsoft 365", include: "spf.protection.outlook.com" },
  { name: "Zoho Mail", include: "zohomail.com" },
  { name: "GoDaddy", include: "secureserver.net" },
  { name: "SendGrid", include: "sendgrid.net" },
  { name: "Amazon SES", include: "amazonses.com" },
  { name: "Mailchimp", include: "servers.mcsv.net" },
  { name: "Zendesk", include: "mail.zendesk.com" },
  { name: "Salesforce", include: "_spf.salesforce.com" },
] as const;

/** Most DNS lookups one SPF check may cause, by RFC 7208. */
export const MOST_LOOKUPS = 10;

export type Ending = "~all" | "-all" | "?all";

export type SpfPlan = {
  includes: string[];
  /** Other services and servers, one per line. */
  others: string;
  a: boolean;
  mx: boolean;
  ending: Ending;
};

const DOMAIN =
  /^(?:[a-z0-9_](?:[a-z0-9_-]*[a-z0-9_])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/i;

/** Says whether a text is a domain name. */
export const isDomain = (text: string): boolean =>
  text.length <= 253 && DOMAIN.test(text);

/** Turns what people type for a sender into an SPF term: an IP address, a range or a domain to include. */
const senderTerm = (text: string): string | undefined => {
  const value = text
    .trim()
    .replace(/^(?:include|ip4|ip6):/i, "")
    .replace(/\.$/, "");
  const [address, size, ...more] = value.split("/");
  if (!more.length && (size === undefined || /^\d{1,3}$/.test(size))) {
    if (parseAddress(address)?.version === 4 && Number(size ?? 0) <= 32)
      return `ip4:${value}`;
    if (parseAddress(address)?.version === 6)
      return Number(size ?? 0) <= 128 ? `ip6:${value}` : undefined;
  }
  return isDomain(value) ? `include:${value.toLowerCase()}` : undefined;
};

/** Writes an SPF record, and names the entries it couldn't read. */
export const buildSpf = ({
  includes,
  others,
  a,
  mx,
  ending,
}: SpfPlan): { record: string; unread: string[] } => {
  const unread: string[] = [];
  const typed = others
    .split(/[\s,;]+/)
    .filter(Boolean)
    .flatMap((text) => {
      const term = senderTerm(text);
      if (!term) unread.push(text);
      return term ?? [];
    });
  const terms = new Set([
    ...(a ? ["a"] : []),
    ...(mx ? ["mx"] : []),
    ...typed.filter((term) => term.startsWith("ip")),
    ...includes.map((name) => `include:${name}`),
    ...typed.filter((term) => term.startsWith("include")),
  ]);
  return { record: ["v=spf1", ...terms, ending].join(" "), unread };
};

/** Finds SPF and DMARC records in pasted text, also in the output of dig or nslookup, where long ones come in pieces. */
export const findRecords = (
  text: string,
): { spf: string[]; dmarc: string[] } => {
  // Pieces of one record belong together; a piece that starts with v= is a new record.
  const joined = text.replace(/"\s*"(?!\s*v\s*=)/gi, "");
  const found = [
    ...joined.matchAll(
      /v\s*=\s*(spf1|dmarc1)\b(?:(?!v\s*=\s*spf1)[^"\n\r])*/gi,
    ),
  ];
  /** Gives the records of one kind. */
  const pick = (kind: string) =>
    found
      .filter(([, name]) => name.toLowerCase() === kind)
      .map(([record]) => record.trim());
  return { spf: pick("spf1"), dmarc: pick("dmarc1") };
};

export type Term = {
  text: string;
  meaning: string;
  /** Makes the receiver ask the DNS, which counts towards the limit. */
  isLookup: boolean;
  problem?: string;
};

const VERDICTS: Record<string, string> = {
  "+": "may send",
  "-": "is refused",
  "~": "is suspicious",
  "?": "is neither trusted nor refused",
};

/** Explains one term of an SPF record. */
const readTerm = (text: string): Term => {
  const modifier = /^([a-z][\w.-]*)=(.*)$/i.exec(text);
  if (modifier) {
    const [, name, value] = modifier;
    if (/^redirect$/i.test(name))
      return {
        text,
        meaning: `Uses the record of ${value} instead`,
        isLookup: true,
        problem: isDomain(value) ? undefined : "This needs a domain.",
      };
    return {
      text,
      meaning: /^exp$/i.test(name)
        ? "Names a text that explains a refusal"
        : "Unknown, so receivers skip it",
      isLookup: false,
    };
  }
  const match =
    /^([+\-~?]?)(all|include|ip4|ip6|a|mx|ptr|exists)(?::([^/]+))?(\/.*)?$/i.exec(
      text,
    );
  if (!match)
    return {
      text,
      meaning: "Not part of SPF",
      isLookup: false,
      problem: /^[+\-~?]?ip:/i.test(text)
        ? "Write ip4: or ip6: instead of ip:."
        : "Receivers can't read it, so the whole record fails.",
    };
  const [, sign, rawName, value = "", size = ""] = match;
  const name = rawName.toLowerCase();
  const verdict = VERDICTS[sign || "+"];
  /** Puts a term together. */
  const term = (who: string, isLookup: boolean, problem?: string): Term => ({
    text,
    meaning: `${who} ${verdict}`,
    isLookup,
    problem,
  });
  const isPlainDomain = value.includes("%{") || isDomain(value);
  switch (name) {
    case "all":
      return term(
        "Everybody else",
        false,
        value || size ? "Write only all." : undefined,
      );
    case "include":
      return term(
        `Whoever ${value || "?"} names`,
        true,
        isPlainDomain && !size ? undefined : "This needs a domain only.",
      );
    case "ip4":
      return term(
        `Server ${value}${size}`,
        false,
        parseAddress(value)?.version === 4 &&
          (!size || (/^\/\d{1,2}$/.test(size) && Number(size.slice(1)) <= 32))
          ? undefined
          : "This isn't an IPv4 address.",
      );
    case "ip6":
      return term(
        `Server ${value}${size}`,
        false,
        parseAddress(value)?.version === 6 &&
          (!size || (/^\/\d{1,3}$/.test(size) && Number(size.slice(1)) <= 128))
          ? undefined
          : "This isn't an IPv6 address.",
      );
    case "a":
      return term(
        `The web server of ${value || "this domain"}`,
        true,
        value && !isPlainDomain ? "This needs a domain." : undefined,
      );
    case "mx":
      return term(
        `The incoming mail servers of ${value || "this domain"}`,
        true,
        value && !isPlainDomain ? "This needs a domain." : undefined,
      );
    case "ptr":
      return term("Whoever has a matching reverse name", true);
    default:
      return term(
        `Whoever passes the lookup of ${value || "?"}`,
        true,
        isPlainDomain ? undefined : "This needs a domain.",
      );
  }
};

/** Explains every term of an SPF record. */
export const readSpf = (record: string): Term[] =>
  record
    .replace(/^v\s*=\s*spf1/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(readTerm);

/** Says whether a term is the "all" at the end. */
const isAll = ({ text }: Term): boolean => /^[+\-~?]?all$/i.test(text);

/** Checks an SPF record against RFC 7208. */
export const checkSpf = (record: string): Check[] => {
  const terms = readSpf(record);
  const checks: Check[] = [];
  /** Adds a finding when it applies. */
  const add = (isTrue: unknown, level: Check["level"], text: string) => {
    if (isTrue) checks.push({ level, text });
  };
  add(
    !/^v=spf1(?:\s|$)/i.test(record),
    "missing",
    "It has to start with exactly v=spf1 and a space.",
  );
  for (const { text, problem } of terms)
    add(problem, "missing", `${text}: ${problem}`);
  const lookups = terms.filter(({ isLookup }) => isLookup).length;
  const others = terms.filter(({ text }) =>
    /^\W?(?:include|redirect)/i.test(text),
  );
  add(
    lookups > MOST_LOOKUPS,
    "missing",
    `It causes ${lookups} DNS lookups. Above ${MOST_LOOKUPS}, receivers treat the record as broken.`,
  );
  add(
    lookups <= MOST_LOOKUPS,
    lookups > 6 ? "advice" : "good",
    `${lookups} of ${MOST_LOOKUPS} DNS lookups are visible here.${others.length ? " Included records can add more, which this page can't see." : ""}`,
  );
  const all = terms.findIndex(isAll);
  const redirect = terms.find(({ text }) => /^redirect=/i.test(text));
  add(
    all < 0 && !redirect,
    "advice",
    "It has no ending. Add ~all or -all to say what happens with other senders.",
  );
  add(
    all >= 0 && /^\+?all$/i.test(terms[all]?.text ?? ""),
    "missing",
    "It ends with +all, which lets anybody send in your name.",
  );
  add(
    all >= 0 && terms[all]?.text.startsWith("?"),
    "advice",
    "?all gives no opinion on other senders, so it protects little.",
  );
  add(
    all >= 0 &&
      terms.slice(all + 1).some(({ text }) => !/^[a-z][\w.-]*=/i.test(text)),
    "missing",
    "Receivers ignore everything after all. Move it to the end.",
  );
  add(
    all >= 0 && redirect,
    "advice",
    "redirect has no effect next to all. Keep one of them.",
  );
  add(
    terms.some(({ text }) => /^\W?ptr/i.test(text)),
    "advice",
    "ptr is slow and unreliable. The standard says not to use it.",
  );
  const names = terms.map(({ text }) => text.toLowerCase());
  const repeats = names.filter((name, index) => names.indexOf(name) !== index);
  add(repeats.length, "advice", `Listed twice: ${repeats.join(", ")}.`);
  add(
    record.length > 450,
    "advice",
    `It has ${record.length} characters. Above 450, the answer may not fit into one DNS packet.`,
  );
  add(
    record.length > 255,
    "advice",
    "It is longer than 255 characters, so it has to be stored in several quoted pieces. Many DNS panels do that by themselves.",
  );
  return checks;
};

/** Joins several SPF records into the single one a domain may have, repairs "ip:" and ends it with ~all, the safer start. */
export const mergeSpf = (records: readonly string[]): string => {
  const terms = records
    .flatMap(readSpf)
    // "ip:" is a common slip that breaks a record, and what was meant is clear.
    .map((term) =>
      /^\W?ip:/i.test(term.text)
        ? readTerm(
            term.text.replace(
              /ip:/i,
              term.text.split(":").length > 2 ? "ip6:" : "ip4:",
            ),
          )
        : term,
    );
  const seen = new Set<string>();
  const kept = terms.filter((term) => {
    const key = term.text.replace(/^\+/, "").toLowerCase();
    if (isAll(term) || /^redirect=/i.test(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const redirects = terms
    .filter(({ text }) => /^redirect=/i.test(text))
    .map(({ text }) => `include:${text.slice(9)}`);
  return [
    "v=spf1",
    ...new Set([...kept.map(({ text }) => text), ...redirects]),
    "~all",
  ].join(" ");
};

export type Policy = "none" | "quarantine" | "reject";

export type DmarcPlan = {
  policy: Policy;
  /** Policy for subdomains; empty follows the main one. */
  subdomains: Policy | "";
  /** Policy for subdomains that don't exist; empty follows the one above. */
  unknown: Policy | "";
  /** Addresses that get the daily reports. */
  reports: string;
  strictDkim: boolean;
  strictSpf: boolean;
  testing: boolean;
};

const MAIL = /^[^\s@,;!]+@([^\s@,;!]+\.[^\s@,;!]+)$/;

/** Splits a list of mail addresses into good and bad ones. */
const readMails = (text: string) => {
  const mails = text.split(/[\s,;]+/).filter(Boolean);
  return {
    good: mails
      .map((mail) => mail.replace(/^mailto:/i, ""))
      .filter((mail) => MAIL.test(mail)),
    bad: mails.filter((mail) => !MAIL.test(mail.replace(/^mailto:/i, ""))),
  };
};

/** Writes a DMARC record by RFC 9989, and names the addresses it couldn't read. */
export const buildDmarc = (
  plan: DmarcPlan,
): { record: string; unread: string[] } => {
  const { good, bad } = readMails(plan.reports);
  const tags = [
    "v=DMARC1",
    `p=${plan.policy}`,
    plan.subdomains && `sp=${plan.subdomains}`,
    plan.unknown && `np=${plan.unknown}`,
    plan.strictDkim && "adkim=s",
    plan.strictSpf && "aspf=s",
    plan.testing && plan.policy !== "none" && "t=y",
    good.length && `rua=${good.map((mail) => `mailto:${mail}`).join(",")}`,
  ].filter(Boolean);
  return { record: `${tags.join("; ")};`, unread: bad };
};

/** Domains of report addresses that lie outside the visitor's domain and therefore have to agree. */
export const outsideReports = (record: string, domain: string): string[] => {
  const own = domain.trim().toLowerCase();
  if (!own) return [];
  const hosts = [...record.matchAll(/mailto:[^\s@,;!]+@([^\s@,;!]+)/gi)].map(
    ([, host]) => host.toLowerCase(),
  );
  return [...new Set(hosts)].filter(
    (host) =>
      host !== own && !host.endsWith(`.${own}`) && !own.endsWith(`.${host}`),
  );
};

const POLICIES = "none|quarantine|reject";

/** Tags of a DMARC record: what they do and which values they take. */
const TAGS: Record<string, { about: string; values?: RegExp }> = {
  v: { about: "Version" },
  p: {
    about: "What to do with mail that fails",
    values: new RegExp(`^(?:${POLICIES})$`, "i"),
  },
  sp: {
    about: "The same for subdomains",
    values: new RegExp(`^(?:${POLICIES})$`, "i"),
  },
  np: {
    about: "The same for subdomains that don't exist",
    values: new RegExp(`^(?:${POLICIES})$`, "i"),
  },
  adkim: { about: "How exactly the DKIM domain must match", values: /^[rs]$/i },
  aspf: { about: "How exactly the SPF domain must match", values: /^[rs]$/i },
  rua: { about: "Where daily reports go" },
  ruf: { about: "Where reports on single mails go" },
  fo: { about: "When to report single mails", values: /^[01ds](?::[01ds])*$/i },
  t: { about: "Test only", values: /^[yn]$/i },
  psd: { about: "For operators of domain endings", values: /^[ynu]$/i },
};

const RETIRED: Record<string, string> = {
  pct: "Share of mail, retired in 2026",
  rf: "Report format, retired in 2026",
  ri: "Report interval, retired in 2026",
};

export type Tag = { name: string; value: string; about: string };

/** Splits a DMARC record into its tags. */
export const readDmarc = (record: string): Tag[] =>
  record
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [name, ...value] = part.split("=");
      const key = name.trim().toLowerCase();
      return {
        name: key,
        value: value.join("=").trim(),
        about:
          TAGS[key]?.about ?? RETIRED[key] ?? "Unknown, so receivers skip it",
      };
    });

/** Checks a DMARC record against RFC 9989. */
export const checkDmarc = (record: string, domain = ""): Check[] => {
  const tags = readDmarc(record);
  const checks: Check[] = [];
  /** Adds a finding when it applies. */
  const add = (isTrue: unknown, level: Check["level"], text: string) => {
    if (isTrue) checks.push({ level, text });
  };
  /** Finds the value of a tag. */
  const valueOf = (name: string) =>
    tags.find((tag) => tag.name === name)?.value;
  add(
    valueOf("v") !== "DMARC1",
    "missing",
    "It has to start with v=DMARC1, in capitals.",
  );
  const policy = valueOf("p")?.toLowerCase();
  for (const { name, value } of tags) {
    if (/\s\w+\s*=/.test(value))
      add(true, "missing", `A semicolon is missing after ${name}.`);
    else if (TAGS[name]?.values && !TAGS[name].values.test(value))
      add(true, "missing", `${name}=${value} isn't a value that exists.`);
    else if (RETIRED[name])
      add(
        true,
        "advice",
        name === "pct"
          ? "pct was retired in 2026. Use t=y while you test, and remove pct."
          : `${name} was retired in 2026. You can remove it.`,
      );
    else if (!TAGS[name])
      add(true, "advice", `${name} is unknown. Check the spelling.`);
  }
  const names = tags.map(({ name }) => name);
  const repeats = names.filter((name, index) => names.indexOf(name) !== index);
  add(repeats.length, "missing", `Listed twice: ${repeats.join(", ")}.`);
  add(
    policy === undefined,
    "missing",
    "p is missing. Receivers then act as if it said none, or skip the record altogether if there is no rua address either.",
  );
  add(
    policy === "none",
    "advice",
    "p=none only watches. Nothing is stopped yet, so raise it once your own mail passes.",
  );
  add(
    policy === "quarantine",
    "good",
    "Mail that fails is asked to go to spam.",
  );
  add(policy === "reject", "good", "Mail that fails is asked to be refused.");
  add(
    valueOf("t")?.toLowerCase() === "y",
    "advice",
    policy === "reject"
      ? "t=y says you are testing. Receivers are asked to go one step down, so mail that fails goes to spam instead of being refused."
      : "t=y says you are testing, so receivers are asked not to apply the policy.",
  );
  const reports = valueOf("rua");
  add(
    !reports,
    "advice",
    "Without rua you get no reports, so you won't see who sends in your name.",
  );
  add(
    reports?.split(",").some((address) => !/^mailto:/i.test(address.trim())),
    "missing",
    "Each report address has to start with mailto:.",
  );
  add(
    /![\d]+[kmgt]?/i.test(reports ?? ""),
    "advice",
    "Size limits behind an address, such as !10m, were retired in 2026.",
  );
  for (const host of outsideReports(record, domain))
    add(
      true,
      "advice",
      `${host} has to agree to get your reports, with the TXT record "v=DMARC1;" at ${domain.trim().toLowerCase()}._report._dmarc.${host}. Report services usually have that already.`,
    );
  return checks;
};
