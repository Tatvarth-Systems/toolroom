import { innerUrl, readQuery } from "@/tools/developer/url-parser/logic";

import type { Finding } from "../_kit/findings";
import { checkSite, readSite, type Site } from "../_kit/site";
import { SHORTENERS, unwrap } from "../tracking-link-cleaner/logic";

export type LinkReport = {
  /** The link as it was written. */
  link: string;
  /** The site it opens; missing when the link doesn't open a website. */
  site?: Site;
  /** What follows the site. */
  rest: string;
  findings: Finding[];
  /** The link it passes visitors on to, as far as that can be read. */
  next?: LinkReport;
};

/** Longest list of links that is checked at once. */
export const MAX_LINKS = 25;

/** Files that install or run something when they are opened. */
const PROGRAM =
  /\.(?:apk|apks|xapk|aab|exe|msi|scr|bat|cmd|com|ps1|vbs|js|jse|wsf|hta|jar|lnk|iso|img|dmg|pkg|deb)$/i;

/** Endings that are looked for in a sentence, where "done.Please" isn't an address. */
const COMMON_ENDING =
  /\.(?:com|in|org|net|co|io|me|app|dev|xyz|top|info|online|site|shop|store|live|club|link|click|vip|icu|cc|tk|ml|ga|cf|gq|buzz|biz|sbi|help|support|us|uk|ly|pw|ru|cn|work|life|world|today|website|space|fun|win|loan|cyou|sbs|bond|goog|sh)$/;

/** Characters that can't be seen but change what a text shows. */
const INVISIBLE =
  /[\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/gu;

/** Undoes the ways people write links so that nobody opens them, such as hxxp and [.]. */
const refang = (text: string): string =>
  text
    .replace(/\bhxxp/gi, "http")
    .replace(/\[(?:\.|dot)\]|\((?:\.|dot)\)/gi, ".")
    .replace(/\[:\]/g, ":")
    .replace(/\[(?:@|at)\]/gi, "@");

/** Finds the links in a message, with or without https:// in front. */
export const findLinks = (text: string): string[] => {
  const source = refang(text.trim());
  if (!source) return [];
  if (!/\s/.test(source)) return [source];
  const links: string[] = [];
  for (const [word] of source.matchAll(/[^\s<>"]+/g)) {
    const link = word.replace(/^[('*_\[]+/, "").replace(/[)\]'*_.,;:!?]+$/, "");
    if (/(?:https?|ftp|upi|intent):\/\/\S/i.test(link))
      links.push(link.slice(link.search(/(?:https?|ftp|upi|intent):\/\//i)));
    else {
      const host = link.split(/[/?#:]/)[0];
      if (
        !link.includes("@") &&
        /^(?:[\p{L}\p{M}\d_-]+\.)+[\p{L}\p{M}-]{2,24}$/u.test(host) &&
        (/^www\./i.test(host) ||
          COMMON_ENDING.test(
            // A capital after the dot is the start of a sentence.
            host === host.toUpperCase() ? host.toLowerCase() : host,
          ))
      )
        links.push(link);
    }
  }
  return [...new Set(links)];
};

/** Explains a UPI payment link. */
const checkPayment = (link: string): LinkReport => {
  const params = new Map(
    readQuery(link.split("?")[1] ?? "").map(({ key, value }) => [key, value]),
  );
  const amount = params.get("am");
  return {
    link,
    rest: "",
    findings: [
      {
        level: "alarm",
        title: `This link asks you to pay${amount ? ` ₹${amount}` : ""}`,
        detail: `The money would go to ${params.get("pa") ?? "an unknown UPI ID"}${params.get("pn") ? `, which calls itself “${params.get("pn")}”` : ""}. You never need to open a link or enter your UPI PIN to receive money.`,
      },
    ],
  };
};

/** Lists the warning signs in a link, without opening it. */
export const checkLink = (input: string, depth = 0): LinkReport => {
  const hidden = input.match(INVISIBLE)?.length ?? 0;
  const link = input.replace(INVISIBLE, "").trim();
  const findings: Finding[] = [];
  if (hidden)
    findings.push({
      level: "alarm",
      title: "Contains invisible characters",
      detail:
        "They can hide part of an address or show it in the wrong order. They were removed here, so you see what is really there.",
    });
  if (/^upi:/i.test(link)) return checkPayment(link);
  const scheme = /^([a-z][a-z\d+.-]*):(?!\d)/i.exec(link)?.[1].toLowerCase();
  if (scheme && !/^(?:https?|ftp)$/.test(scheme) && !scheme.includes("."))
    return {
      link,
      rest: "",
      findings: [
        ...findings,
        /^(?:javascript|data|vbscript|blob)$/.test(scheme)
          ? {
              level: "alarm",
              title: "This isn't an address but program code",
              detail: `Links that start with ${scheme}: run or show something in your browser instead of opening a website. Don't open or paste it.`,
            }
          : {
              level: "caution",
              title: "This doesn't open a website",
              detail: `Links that start with ${scheme}: open an app or a file on your device. Go on only if you expect that.`,
            },
      ],
    };

  let url: URL;
  try {
    url = new URL(scheme ? link : `https://${link.replace(/^\/\//, "")}`);
    if (!/[.:]/.test(url.hostname) && url.hostname !== "localhost") throw 0;
  } catch {
    return {
      link,
      rest: "",
      findings: [
        ...findings,
        {
          level: "caution",
          title: "This isn't a complete web address",
          detail: "Copy the whole link, with the part up to the first slash.",
        },
      ],
    };
  }

  const site = readSite(url.hostname);
  const { host, before, domain } = site;
  const address = /^[\d.]+$|^\[/.test(host);
  const own =
    /^(?:127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|\[(?:::1\]|f[cd]|fe80))/.test(
      host,
    ) || host === "localhost";
  if (url.username || url.password)
    findings.push({
      level: "alarm",
      title: `Hides the real site behind an @ sign`,
      detail: `Everything before the @ is only a user name. This link opens ${domain}, not ${decodeURIComponent(url.username.replace(/%(?![\da-f]{2})/gi, "%25")).slice(0, 80)}.`,
    });
  findings.push(...checkSite(site));
  if (own)
    findings.push({
      level: "note",
      title: "An address in your own network",
      detail:
        "It leads to your own computer, router or another device near you, not to a website.",
    });
  else if (address)
    findings.push({
      level: "alarm",
      title: "A bare number instead of a name",
      detail:
        "Companies use a name for their website. An address made of numbers hides who runs it.",
    });
  if (SHORTENERS.test(url.hostname))
    findings.push({
      level: "caution",
      title: "A short link",
      detail:
        "The real address is known only to the service, so this page can't check it. Ask the sender for the full link.",
    });
  const file = url.pathname.split("/").at(-1) ?? "";
  if (PROGRAM.test(file))
    findings.push({
      level: "alarm",
      title: "Downloads a program",
      detail: `The link leads to a ${/\.[^.]+$/.exec(file)![0].toLowerCase()} file, which can take over your device when you open it. Invitations, bills and challans are never programs. Install apps only from the app store.`,
    });
  if (url.protocol === "http:" && !own)
    findings.push({
      level: "caution",
      title: "The connection isn't encrypted",
      detail:
        "The link starts with http://. Others in the network could read what you type. Don't enter a password or card number there.",
    });
  if (url.port && !own)
    findings.push({
      level: "caution",
      title: `Uses the unusual port ${url.port}`,
      detail: "Ordinary websites don't need a number after the name.",
    });
  if (before.split(".").length > 3)
    findings.push({
      level: "caution",
      title: "Very many parts before the domain",
      detail: `Phones cut long addresses off, so you may see only the beginning. What counts is the end: ${domain}.`,
    });
  const lure =
    /(?:^|[.-])(kyc|verify|verification|login|signin|secure|update|refund|reward|cashback|lottery|winner|prize|bonus|unlock|suspended|claim|gift)(?=$|[.-])/.exec(
      host,
    )?.[1];
  if (lure && !site.reserved)
    findings.push({
      level: "caution",
      title: `The address contains the word “${lure}”`,
      detail:
        "Scams like words that promise something or hurry you. Real companies use them too, but mostly after their own name.",
    });
  const params = readQuery(url.search);
  if (params.some(({ value }) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value)))
    findings.push({
      level: "caution",
      title: "An email address is part of the link",
      detail:
        "Fake login pages use this to fill in your address, so that the page looks as if it knows you.",
    });

  // Goes on to the link inside, first the way known redirect pages work, then any other site.
  const known = depth < 4 ? unwrap(url.href) : undefined;
  const inside =
    known ??
    (depth < 4
      ? params
          .map(({ value }) => innerUrl(value))
          .find((value) => {
            try {
              return (
                value && readSite(new URL(value).hostname).domain !== domain
              );
            } catch {
              return false;
            }
          })
      : undefined);
  const next = inside ? checkLink(inside, depth + 1) : undefined;
  if (next?.site)
    findings.push({
      level: known ? "note" : "caution",
      title: `${known ? "Passes you on" : "May pass you on"} to ${next.site.domain}`,
      detail:
        "Another address is hidden inside this link. A known name at the start doesn't mean that you stay there.",
    });
  const at = link.toLowerCase().indexOf(url.pathname.toLowerCase(), 9);
  return {
    link,
    site,
    rest:
      url.pathname === "/" && !url.search && !url.hash
        ? ""
        : at > 0
          ? link.slice(at)
          : url.pathname + url.search + url.hash,
    findings,
    next,
  };
};
