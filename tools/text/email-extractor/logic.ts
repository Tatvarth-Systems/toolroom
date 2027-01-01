import { toCsv } from "@/lib/csv";

import { filterByTerms, tally, type Found } from "../_kit/extract";

export type EmailSort = "found" | "az" | "domain";

export type EmailOptions = {
  unique: boolean;
  lowercase: boolean;
  /** Also read addresses written as name [at] example [dot] com. */
  writtenOut: boolean;
  sort: EmailSort;
  /** Keep only addresses containing one of these comma-separated terms. */
  include: string;
  /** Leave out addresses containing any of these terms, such as noreply. */
  exclude: string;
};

export const DEFAULT_EMAIL_OPTIONS: EmailOptions = {
  unique: true,
  lowercase: true,
  writtenOut: true,
  sort: "found",
  include: "",
  exclude: "",
};

export type Email = { address: string; domain: string; count: number };

export type EmailResult = {
  emails: Email[];
  /** Addresses found before removing repeats and filtering. */
  found: number;
  /** Addresses left after removing repeats, before filtering. */
  distinct: number;
  domains: number;
};

/** Letters, vowel signs and digits in any script. */
const WORD = "\\p{L}\\p{M}\\p{N}";
const EMAIL = new RegExp(
  `[${WORD}._%+'&-]+@(?:[${WORD}](?:[${WORD}-]*[${WORD}])?\\.)+(?:xn--[a-z\\d-]*[a-z\\d]|[\\p{L}\\p{M}]{2,})`,
  "gu",
);

/** File names such as logo@2x.png look like addresses but aren't. */
const FILE_ENDING =
  /\.(?:png|jpe?g|gif|webp|svg|avif|ico|css|js|mjs|json|pdf)$/i;

/** Turns "name [at] example [dot] com" and "name (at) example (dot) com" into an address. */
const readWrittenOut = (text: string): string =>
  text
    .replace(/\s*[[({]\s*at\s*[\])}]\s*/gi, "@")
    .replace(/\s*[[({]\s*dot\s*[\])}]\s*/gi, ".");

/** Finds every email address in a text, removes repeats and sorts or filters them as asked. */
export const extractEmails = (
  text: string,
  options: EmailOptions,
): EmailResult => {
  const source = options.writtenOut ? readWrittenOut(text) : text;
  const found: Found[] = [];
  for (const { 0: match, index } of source.matchAll(EMAIL)) {
    // Dots, dashes and quote marks before an address come from the text around it,
    // and so does an underscore when another one closes it, as in Markdown.
    const italic = source[index + match.length] === "_";
    const address = match.replace(italic ? /^[.\-'&_]+/ : /^[.\-'&]+/, "");
    if (
      FILE_ENDING.test(address) ||
      !address.includes("@") ||
      address.startsWith("@")
    )
      continue;
    found.push({
      value: options.lowercase ? address.toLocaleLowerCase() : address,
      key: address.toLocaleLowerCase(),
    });
  }

  const tallied = tally(found, options.unique);
  let emails: Email[] = tallied.map((item) => ({
    address: item.value,
    domain: item.key.split("@")[1],
    count: item.count,
  }));
  emails = filterByTerms(
    emails,
    (email) => email.address,
    options.include,
    options.exclude,
  );
  if (options.sort === "az")
    emails.sort((a, b) => a.address.localeCompare(b.address));
  else if (options.sort === "domain")
    emails.sort(
      (a, b) =>
        a.domain.localeCompare(b.domain) || a.address.localeCompare(b.address),
    );

  return {
    emails,
    found: found.length,
    distinct: tallied.length,
    domains: new Set(emails.map((email) => email.domain)).size,
  };
};

/** Writes the addresses as CSV with their domain and how often each was found. */
export const emailsCsv = (emails: readonly Email[]): string =>
  toCsv([
    ["Email", "Domain", "Times found"],
    ...emails.map((email) => [
      email.address,
      email.domain,
      String(email.count),
    ]),
  ]);
