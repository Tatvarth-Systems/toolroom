import type { Finding } from "../_kit/findings";
import { checkSite, findBrand, readSite } from "../_kit/site";

export type Header = { name: string; value: string };

export type Mailbox = { name: string; address: string; domain: string };

export type Hop = {
  from: string;
  by: string;
  ip: string;
  /** Time in milliseconds, when it could be read. */
  time?: number;
  /** Seconds since the hop before; clocks that differ count as 0. */
  delay?: number;
};

export type Check = {
  method: "SPF" | "DKIM" | "DMARC";
  /** The word the receiving server wrote, or "missing". */
  result: string;
  /** The domain that was checked. */
  domain: string;
};

export type EmailReport = {
  headers: Header[];
  from?: Mailbox;
  replyTo?: Mailbox;
  returnPath?: Mailbox;
  subject: string;
  date: string;
  checks: Check[];
  /** The server whose word the checks are. */
  checkedBy: string;
  hops: Hop[];
  findings: Finding[];
};

/** Splits the head of an email into its fields, joining lines that were wrapped. */
export const readHeaders = (source: string): Header[] => {
  const headers: Header[] = [];
  for (const line of source.replace(/^\ufeff/, "").split(/\r\n|\r|\n/)) {
    // An empty line ends the head. Anything before the first field is skipped.
    if (!line.trim()) {
      if (headers.length > 2) break;
      continue;
    }
    if (/^[ \t]/.test(line) && headers.length) {
      headers.at(-1)!.value += ` ${line.trim()}`;
      continue;
    }
    const field = /^([!-9;-~]+):(.*)$/.exec(line);
    if (field) headers.push({ name: field[1], value: field[2].trim() });
  }
  return headers;
};

/** Decodes words such as =?UTF-8?B?…?= that carry letters outside English. */
export const decodeWords = (text: string): string =>
  text
    .replace(/\?=\s+=\?/g, "?==?")
    .replace(
      /=\?([^?\s]+)\?([bq])\?([^?]*)\?=/gi,
      (all, charset: string, kind: string, data: string) => {
        try {
          const raw =
            kind.toLowerCase() === "b"
              ? atob(data)
              : data
                  .replaceAll("_", " ")
                  .replace(/=([\da-f]{2})/gi, (_, hex: string) =>
                    String.fromCharCode(Number.parseInt(hex, 16)),
                  );
          return new TextDecoder(charset.split("*")[0]).decode(
            Uint8Array.from(raw, (char) => char.charCodeAt(0)),
          );
        } catch {
          return all;
        }
      },
    );

/** Reads the first name and address of a field such as From. */
export const readMailbox = (value: string): Mailbox | undefined => {
  const angle = /^(.*?)<\s*([^<>\s]+@[^<>\s]+)\s*>/.exec(value);
  const address = (
    angle?.[2] ?? /[^\s<>",;()]+@[^\s<>",;()]+/.exec(value)?.[0]
  )?.toLowerCase();
  if (!address) return undefined;
  return {
    name: decodeWords(angle?.[1] ?? "")
      .trim()
      .replace(/^"(.*)"$/, "$1")
      .replace(/\\(.)/g, "$1"),
    address,
    domain: address.slice(address.lastIndexOf("@") + 1).replace(/[.>]+$/, ""),
  };
};

/** Takes out comments in brackets, which may be nested. */
const withoutComments = (text: string): string => {
  let depth = 0;
  let result = "";
  for (const char of text) {
    if (char === "(") depth++;
    else if (char === ")" && depth) depth--;
    else if (!depth) result += char;
  }
  return result;
};

/** Reads what the receiving server found out about the sender. */
const readChecks = (
  headers: readonly Header[],
): { checks: Check[]; checkedBy: string } => {
  /** Tells whether a header holds check results. */
  const isResult = (header?: Header) =>
    header?.name.toLowerCase() === "authentication-results";
  // Only the topmost is written by the visitor's own mail server. A sender can forge the ones below,
  // even with the same server name. Some servers write one line per check, directly below each other.
  const top = headers.findIndex(isResult);
  let end = top;
  while (isResult(headers[end])) end += 1;
  const lines = headers
    .slice(Math.max(0, top), Math.max(0, end))
    .map(({ value }) => {
      const text = withoutComments(value);
      const first = text.split(";")[0].trim();
      return {
        server: first.includes("=") ? "" : first.split(/\s/)[0],
        text,
      };
    });
  const checkedBy = lines[0]?.server ?? "";
  const trusted = lines.filter(({ server }) => server === checkedBy);
  /** Finds the results of one method in the first line that has any; a pass there counts more than other signatures that failed. */
  const find = (method: Check["method"], domains: RegExp): Check => {
    const named = new RegExp(`(?:^|\\s)${method}\\s*=`, "i");
    const line = trusted
      .map(({ text }) => text.split(";").filter((part) => named.test(part)))
      .find((found) => found.length);
    const parts = (line ?? []).map((part) => ({
      method,
      result: new RegExp(`(?:^|\\s)${method}\\s*=\\s*(\\w+)`, "i")
        .exec(part)![1]
        .toLowerCase(),
      domain: domains.exec(part)?.[1].toLowerCase().replace(/^.*@/, "") ?? "",
    }));
    return (
      parts.find(({ result }) => result === "pass") ??
      parts[0] ?? { method, result: "missing", domain: "" }
    );
  };
  const checks = [
    find("SPF", /smtp\.(?:mailfrom|helo)\s*=\s*"?([^\s;"]+)/i),
    find("DKIM", /header\.(?:d|i)\s*=\s*"?([^\s;"]+)/i),
    find("DMARC", /header\.from\s*=\s*"?([^\s;"]+)/i),
  ];
  const old = headers.find(({ name }) => name.toLowerCase() === "received-spf");
  if (old && checks[0].result === "missing")
    checks[0] = {
      method: "SPF",
      result: old.value.split(/\s/)[0].toLowerCase(),
      domain:
        /envelope-from="?([^\s;"]+)/i
          .exec(old.value)?.[1]
          .replace(/^.*@/, "")
          .toLowerCase() ?? "",
    };
  return { checks, checkedBy };
};

/** Follows the way of the email from the first server to the last. */
const readHops = (headers: readonly Header[]): Hop[] => {
  const hops = headers
    .filter(({ name }) => name.toLowerCase() === "received")
    .map(({ value }): Hop => {
      const at = value.lastIndexOf(";");
      const time =
        at < 0 ? NaN : Date.parse(withoutComments(value.slice(at + 1)).trim());
      return {
        from:
          /(?:^|\s)from\s+([^\s;()]+)/i.exec(
            value.slice(0, at < 0 ? undefined : at),
          )?.[1] ?? "",
        by: /(?:^|\s)by\s+([^\s;()]+)/i.exec(value)?.[1] ?? "",
        ip:
          /[[(](?:IPv6:)?((?:\d{1,3}\.){3}\d{1,3}|[\da-f]*:[\da-f:.]+)[\])]/i.exec(
            value,
          )?.[1] ?? "",
        time: Number.isNaN(time) ? undefined : time,
      };
    })
    .reverse();
  hops.forEach((hop, index) => {
    const before = hops[index - 1]?.time;
    if (hop.time !== undefined && before !== undefined)
      hop.delay = Math.max(0, Math.round((hop.time - before) / 1000));
  });
  return hops;
};

/** Lists what is suspicious about the sender. */
const checkSender = (
  report: Omit<EmailReport, "findings" | "headers">,
  froms: number,
): Finding[] => {
  const { from, replyTo, returnPath, checks, subject } = report;
  const findings: Finding[] = [];
  const [spf, dkim, dmarc] = checks;
  if (!from)
    return [
      {
        level: "caution",
        title: "There is no sender",
        detail:
          "The From line is missing. Copy the complete headers, from the first line on.",
      },
    ];
  const site = readSite(from.domain);
  if (froms > 1)
    findings.push({
      level: "alarm",
      title: "More than one From line",
      detail:
        "Mail programs may show a different sender than the one that was checked. Honest mail has a single From line.",
    });

  if (dmarc.result === "fail")
    findings.push({
      level: "alarm",
      title: "The sender address may be forged",
      detail: `Your mail server couldn't confirm that this email comes from ${from.domain} (DMARC failed). Forwarded mail and mailing lists can fail as well, but an unexpected email that fails shouldn't be trusted.`,
    });
  else if (dmarc.result === "pass")
    findings.push({
      level: "note",
      title: `Really sent on behalf of ${from.domain}`,
      detail:
        "The address isn't forged. That says nothing about who owns this domain, so look at the name closely. Scammers can pass this check with a domain of their own.",
    });
  else if (checks.every(({ result }) => result === "missing"))
    findings.push({
      level: "caution",
      title: "The sender wasn't checked",
      detail:
        "There are no results from your mail server. This is normal for mail you sent yourself or mail within a company. Otherwise the address could be forged.",
    });
  else {
    // Without DMARC, a pass only counts when it is for the same domain that is shown.
    const confirmed = [spf, dkim].some(
      ({ result, domain }) =>
        result === "pass" && readSite(domain).domain === site.domain,
    );
    if (!confirmed)
      findings.push({
        level: "caution",
        title: `Not confirmed for ${from.domain}`,
        detail:
          "SPF and DKIM either failed or passed for a different domain. The address that you see could be forged.",
      });
  }

  const shown = /[^\s<>"'()]+@([^\s<>"'()]+\.[a-z]{2,})/i.exec(from.name);
  if (shown && readSite(shown[1]).domain !== site.domain)
    findings.push({
      level: "alarm",
      title: "The name shows a different address",
      detail: `The sender calls itself “${from.name}”, but the email comes from ${from.address}. Many apps show only the name.`,
    });
  const brand = findBrand(from.name);
  if (brand && !site.reserved && !brand.owns(site.domain))
    findings.push({
      level: "alarm",
      title: `Calls itself ${brand.name}, but writes from ${site.domain}`,
      detail: `${site.domain} isn't one of the ${brand.name} addresses this page knows. Anybody can choose any name as the sender.`,
    });
  findings.push(
    ...checkSite(site).filter(
      ({ title }) => !brand || !title.includes(brand.name),
    ),
  );
  if (replyTo && readSite(replyTo.domain).domain !== site.domain)
    findings.push({
      level: "caution",
      title: `Your answer would go to ${replyTo.domain}`,
      detail: `The email comes from ${from.address}, but replies go to ${replyTo.address}. Newsletters and help desks do this too. In an email about money or passwords it is a bad sign.`,
    });
  if (returnPath && readSite(returnPath.domain).domain !== site.domain)
    findings.push({
      level: "note",
      title: `Sent through ${readSite(returnPath.domain).domain}`,
      detail:
        "Error messages go to another domain than the sender's. That is common for newsletters and shops that use a mail service.",
    });
  const subjectBrand = findBrand(subject);
  if (
    subjectBrand &&
    subjectBrand.name !== brand?.name &&
    !site.reserved &&
    !subjectBrand.owns(site.domain)
  )
    findings.push({
      level: "note",
      title: `The subject mentions ${subjectBrand.name}`,
      detail: `The email doesn't come from an address of ${subjectBrand.name} that this page knows.`,
    });
  return findings;
};

/** Explains the headers of an email. Returns undefined when the text has none. */
export const readEmail = (source: string): EmailReport | undefined => {
  const headers = readHeaders(source);
  /** Returns the value of a field, or an empty text. */
  const get = (name: string) =>
    headers.find((header) => header.name.toLowerCase() === name)?.value ?? "";
  if (
    !headers.some(({ name }) =>
      /^(?:from|received|subject|authentication-results|message-id)$/i.test(
        name,
      ),
    )
  )
    return undefined;
  const report = {
    from: readMailbox(get("from")),
    replyTo: readMailbox(get("reply-to")),
    returnPath: readMailbox(get("return-path")),
    subject: decodeWords(get("subject")),
    date: get("date"),
    ...readChecks(headers),
    hops: readHops(headers),
  };
  const froms = headers.filter(({ name }) => /^from$/i.test(name)).length;
  return { ...report, headers, findings: checkSender(report, froms) };
};

/** Writes a number of seconds in words, such as "2 min 5 s". */
export const formatDelay = (seconds: number): string => {
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600)
    return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
  return `${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min`;
};
