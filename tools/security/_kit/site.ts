import { decodeLabel } from "@/tools/developer/url-parser/logic";

import type { Finding } from "./findings";

export type Site = {
  /** Host with its real letters. */
  host: string;
  /** What stands in front of the domain, which its owner can choose freely. */
  before: string;
  /** The part that somebody registered, such as example.co.in. */
  domain: string;
  /** Set when anybody can get an address under this service, such as github.io. */
  platform?: string;
  /** Set for endings that aren't open to everybody. */
  reserved?: string;
};

/** Labels under which country endings give out names, such as co in co.in. */
const SECOND_LEVEL =
  /^(?:co|com|org|net|gov|gob|gouv|govt|ac|edu|nic|res|gen|firm|ind|ltd|plc|me|mil|ne|or|go|sch|school|web|info|nom|asn|id|bank|fin)$/;

/** Services where anybody can put a page online under the service's own name. */
const PLATFORMS =
  /(?:^|\.)((?:github|gitlab|webflow|glitch|surge|replit|carrd|framer|notion|bitballoon)\.(?:io|me|sh|app|co|site|com)|pages\.dev|workers\.dev|r2\.dev|vercel\.app|netlify\.app|web\.app|firebaseapp\.com|appspot\.com|herokuapp\.com|onrender\.com|blogspot\.com|wordpress\.com|weebly\.com|wixsite\.com|godaddysites\.com|square\.site|ngrok\.io|ngrok-free\.app|trycloudflare\.com|azurewebsites\.net|windows\.net|amazonaws\.com|cloudfront\.net|translate\.goog|w3spaces\.com|000webhostapp\.com)$/;

const RESERVED: readonly [RegExp, string][] = [
  [
    /(?:^|\.)bank\.in$/,
    "Only banks licensed in India can get a .bank.in address.",
  ],
  [
    /(?:^|\.)(?:gov|nic)\.in$/,
    "Addresses under .gov.in and .nic.in are for Indian government bodies.",
  ],
];

/** Finds the registered domain in a host. It knows the usual country endings, not every rare one. */
export const readSite = (hostname: string): Site => {
  const host = hostname
    .replace(/\.$/, "")
    .split(".")
    .map(decodeLabel)
    .join(".")
    .toLowerCase();
  if (/^[\d.]+$|^\[/.test(host)) return { host, before: "", domain: host };
  const labels = host.split(".");
  const platform = PLATFORMS.exec(host)?.[1];
  const ending = platform
    ? platform.split(".").length
    : labels.length > 2 &&
        labels.at(-1)!.length === 2 &&
        SECOND_LEVEL.test(labels.at(-2)!)
      ? 2
      : 1;
  const own = Math.min(labels.length, ending + 1);
  const domain = labels.slice(-own).join(".");
  return {
    host,
    before: labels.slice(0, -own).join("."),
    domain,
    platform: domain === platform ? undefined : platform,
    reserved: RESERVED.find(([pattern]) => pattern.test(domain))?.[1],
  };
};

type Brand = {
  name: string;
  /** How the name is written in addresses. */
  words: readonly string[];
  /** Domains that belong to it. */
  own: RegExp;
};

/** Never matches, for bodies whose real addresses all have a reserved ending. */
const RESERVED_ONLY = /^$/;

/** Names that scams in India like to borrow, with their real domains. */
const BRANDS: readonly Brand[] = [
  {
    name: "SBI",
    words: ["sbi", "onlinesbi", "yonosbi", "sbicard"],
    own: /(?:^|\.)sbi$|^sbi\.co\.in$|^sbi(?:card|securities)\.com$|^sbimf\.com$|^sbilife\.co\.in$|^sbigeneral\.in$/,
  },
  {
    name: "HDFC",
    words: ["hdfc", "hdfcbank"],
    own: /^hdfc(?:|bank|life|ergo|sec|fund)\.com$|^hdfcbank\.net$/,
  },
  {
    name: "ICICI",
    words: ["icici", "icicibank"],
    own: /^icici(?:bank|direct|lombard|prulife|pruamc|securities)\.com$/,
  },
  { name: "Axis Bank", words: ["axisbank"], own: /^axisbank\.(?:com|co\.in)$/ },
  {
    name: "Kotak",
    words: ["kotak", "kotakbank"],
    own: /^kotak(?:|securities|life|mf|general)\.com$/,
  },
  {
    name: "PNB",
    words: ["pnb", "netpnb", "pnbone"],
    own: /^(?:pnbindia\.in|netpnb\.com|pnbhousing\.com|pnbmetlife\.com)$/,
  },
  {
    name: "Paytm",
    words: ["paytm"],
    own: /^paytm(?:|bank|money)\.(?:com|in)$/,
  },
  { name: "PhonePe", words: ["phonepe"], own: /^phonepe\.com$/ },
  {
    name: "Aadhaar",
    words: ["uidai", "aadhaar", "aadhar"],
    own: RESERVED_ONLY,
  },
  {
    name: "Income Tax Department",
    words: ["incometax", "incometaxindia"],
    own: RESERVED_ONLY,
  },
  { name: "EPFO", words: ["epfo", "epfindia"], own: RESERVED_ONLY },
  {
    name: "Parivahan (e-challan)",
    words: ["parivahan", "echallan"],
    own: RESERVED_ONLY,
  },
  { name: "PM Kisan", words: ["pmkisan"], own: RESERVED_ONLY },
  { name: "India Post", words: ["indiapost"], own: RESERVED_ONLY },
  {
    name: "IRCTC",
    words: ["irctc"],
    own: /^(?:irctc\.(?:co\.in|com)|irctctourism\.com)$/,
  },
  { name: "LIC", words: ["licindia"], own: /^licindia\.(?:in|com)$/ },
  {
    name: "Amazon",
    words: ["amazon"],
    own: /^(?:amazon\.(?:com|in|ae|ca|cn|de|eg|es|fr|ie|it|jobs|nl|pl|sa|se|sg|com\.(?:au|be|br|mx|tr)|co\.(?:jp|uk|za))|amazon(?:aws|pay|games|music)\.(?:com|in)|media-amazon\.com|ssl-images-amazon\.com)$|(?:^|\.)amazon$/,
  },
  {
    name: "Flipkart",
    words: ["flipkart"],
    own: /^flipkart(?:|health)\.(?:com|net)$/,
  },
  { name: "Myntra", words: ["myntra"], own: /^myntra\.com$/ },
  { name: "Meesho", words: ["meesho"], own: /^meesho\.com$/ },
  {
    name: "Jio",
    words: ["jio", "myjio", "reliancejio"],
    own: /^jio(?:|mart|cinema|hotstar|saavn)\.com$/,
  },
  { name: "Airtel", words: ["airtel"], own: /^airtel\.(?:in|com)$/ },
  {
    name: "Google",
    words: ["google", "gmail"],
    own: /^(?:google\.(?:com|org|dev|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})|google(?:apis|usercontent|mail|blog|tagmanager|video)\.com|gmail\.com|withgoogle\.com)$|(?:^|\.)google$/,
  },
  { name: "Facebook", words: ["facebook"], own: /^facebook(?:|mail)\.com$/ },
  { name: "Instagram", words: ["instagram"], own: /^(?:cdn)?instagram\.com$/ },
  { name: "WhatsApp", words: ["whatsapp"], own: /^whatsapp\.(?:com|net)$/ },
  {
    name: "Microsoft",
    words: ["microsoft", "outlook", "office365"],
    own: /^(?:microsoft(?:|online|365)\.com|office(?:|365)\.com|outlook\.com|live\.com)$|(?:^|\.)microsoft$/,
  },
  { name: "Apple", words: ["apple", "icloud"], own: /^(?:apple|icloud)\.com$/ },
  { name: "Netflix", words: ["netflix"], own: /^netflix\.com$/ },
  {
    name: "PayPal",
    words: ["paypal"],
    own: /^paypal(?:|objects)\.com$|^paypal\.me$/,
  },
  { name: "LinkedIn", words: ["linkedin"], own: /^linkedin\.com$/ },
  { name: "Telegram", words: ["telegram"], own: /^telegram\.(?:org|me)$/ },
  { name: "DHL", words: ["dhl"], own: /^dhl\.(?:com|de|co\.in)$/ },
  { name: "FedEx", words: ["fedex"], own: /^fedex\.com$/ },
  { name: "Blue Dart", words: ["bluedart"], own: /^bluedart\.com$/ },
];

/** Letters of other scripts and digits that look like a Latin letter. */
const LOOKALIKES: Record<string, string> = {
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  i: "l",
  а: "a",
  е: "e",
  о: "o",
  р: "p",
  с: "c",
  у: "y",
  х: "x",
  ѕ: "s",
  і: "l",
  ј: "j",
  ԁ: "d",
  ӏ: "l",
  ո: "n",
  һ: "h",
  ԛ: "q",
  ԝ: "w",
  к: "k",
  м: "m",
  т: "t",
  в: "b",
  н: "h",
  α: "a",
  ο: "o",
  ρ: "p",
  ν: "v",
  ι: "l",
  κ: "k",
  τ: "t",
  υ: "u",
  ε: "e",
  ı: "l",
  ɡ: "g",
};

/** Reduces a word to its rough shape, so that words that look alike become equal. */
export const shape = (word: string): string =>
  Array.from(
    word.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""),
    (char) => LOOKALIKES[char] ?? char,
  )
    .join("")
    .replaceAll("rn", "m")
    .replaceAll("vv", "w");

/** Returns whether one word becomes the other by one wrong, missing, extra or swapped letter. */
export const isTypo = (a: string, b: string): boolean => {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  let end = 0;
  while (
    end < Math.min(a.length, b.length) - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  )
    end++;
  const [left, right] = [
    a.slice(start, a.length - end),
    b.slice(start, b.length - end),
  ];
  return (
    (left.length <= 1 && right.length <= 1) ||
    (left.length === 2 && left[0] === right[1] && left[1] === right[0])
  );
};

/** Finds a known name that a site uses or imitates without belonging to it. */
export const findImpostor = (
  site: Site,
):
  { name: string; how: "uses" | "contains" | "looks" | "typo" } | undefined => {
  if (site.reserved) return undefined;
  // The service itself, such as amazonaws.com, isn't what is being imitated.
  const words = site.host
    .slice(0, site.platform ? -site.platform.length : undefined)
    .split(".")
    .slice(0, -1)
    .flatMap((label) => [label, ...label.split("-")]);
  const others = BRANDS.filter(({ own }) => !own.test(site.domain));
  // A real site of a known name may mention another one.
  if (others.length < BRANDS.length) return undefined;
  for (const { name, words: own } of others)
    if (words.some((word) => own.includes(word))) return { name, how: "uses" };
  for (const { name, words: own } of others)
    if (
      own.some(
        (brand) =>
          brand.length > 4 &&
          words.some((word) => word !== brand && shape(word) === shape(brand)),
      )
    )
      return { name, how: "looks" };
  for (const { name, words: own } of others)
    if (
      own.some(
        (brand) =>
          brand.length > 5 && words.some((word) => word.includes(brand)),
      )
    )
      return { name, how: "contains" };
  for (const { name, words: own } of others)
    if (
      own.some(
        (brand) =>
          brand.length > 4 &&
          brand !== "apple" &&
          words.some((word) => isTypo(word, brand)),
      )
    )
      return { name, how: "typo" };
  return undefined;
};

/** Finds a known name in ordinary words, such as the name of a sender. */
export const findBrand = (
  text: string,
): { name: string; owns: (domain: string) => boolean } | undefined => {
  const words = text.toLowerCase().split(/[^\p{L}\d]+/u);
  const pairs = words.map((word, index) => word + (words[index + 1] ?? ""));
  const brand = BRANDS.find(({ words: own }) =>
    own.some((word) => words.includes(word) || pairs.includes(word)),
  );
  return (
    brand && { name: brand.name, owns: (domain) => brand.own.test(domain) }
  );
};

/** Lists what is suspicious about the name of a site itself. */
export const checkSite = (site: Site): Finding[] => {
  const findings: Finding[] = [];
  const { host, domain, platform, reserved } = site;
  const impostor = findImpostor(site);
  if (impostor) {
    const { name, how } = impostor;
    findings.push(
      how === "uses"
        ? {
            level: "alarm",
            title: `Uses the name ${name}, but belongs to ${domain}`,
            detail: `${domain} isn't one of the ${name} addresses this page knows. Anybody can put a well-known name into their own address.`,
          }
        : how === "looks"
          ? {
              level: "alarm",
              title: `Written to look like ${name}`,
              detail: `Some characters in ${host} only look like the right letters. The site belongs to somebody else.`,
            }
          : {
              level: "caution",
              title:
                how === "typo"
                  ? `One letter away from ${name}`
                  : `Contains the name ${name}`,
              detail: `${domain} isn't one of the ${name} addresses this page knows. Open the site you mean by typing its address yourself.`,
            },
    );
  }
  if (
    host
      .split(".")
      .some(
        (label) =>
          /[a-z]/.test(label) &&
          /[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}]/u.test(
            label,
          ),
      )
  )
    findings.push({
      level: "alarm",
      title: "Mixes letters of different alphabets",
      detail:
        "Letters from Cyrillic or Greek can look exactly like English ones. Honest sites have no reason to mix them within a word.",
    });
  else if (/[^\x00-\x7f]/.test(host))
    findings.push({
      level: "note",
      title: "Has letters outside A to Z",
      detail:
        "That is normal for addresses in Hindi and other languages. In an English-looking address it is a warning sign.",
    });
  if (platform)
    findings.push({
      level: "caution",
      title: `A page on ${platform}`,
      detail: `Anybody can put a page online there within minutes. It says nothing about who made this one. Banks and shops use their own address.`,
    });
  if (reserved)
    findings.push({
      level: "note",
      title: `Ends in a reserved name`,
      detail: reserved,
    });
  if (!platform && domain.split("-").length > 3)
    findings.push({
      level: "caution",
      title: "Several hyphens in the domain",
      detail:
        "Names strung together like this are typical of addresses made for a single campaign or scam.",
    });
  return findings;
};
