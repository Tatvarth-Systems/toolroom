export type Row = { label: string; value: string };

/** What a scanned code holds, in words. */
export type Reading = {
  title: string;
  rows: Row[];
  /** The address to offer as a button. Set for web links only, never for other kinds. */
  open?: string;
  /** Things to look at before acting on the code. */
  warnings: string[];
};

const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rebrand.ly",
  "ow.ly",
  "rb.gy",
  "t.ly",
  "shorturl.at",
]);

/** Splits text at a separator, leaving out separators with a backslash before them. */
const splitPlain = (text: string, separator: string): string[] => {
  const parts = [""];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\\" && i + 1 < text.length)
      parts[parts.length - 1] += text[i] + text[++i];
    else if (text[i] === separator) parts.push("");
    else parts[parts.length - 1] += text[i];
  }
  return parts;
};

/** Removes the backslashes from escaped text. */
const unescape = (text: string): string =>
  text.replace(/\\([^])/g, (_, letter: string) =>
    letter === "n" || letter === "N" ? "\n" : letter,
  );

/** Drops rows without a value. */
const filled = (
  rows: readonly (readonly [string, string | null | undefined])[],
) =>
  rows.flatMap(([label, value]): Row[] =>
    value?.trim() ? [{ label, value: value.trim() }] : [],
  );

/** Explains a web link: which site it really opens, and anything odd about it. */
const readLink = (url: URL, text: string): Reading => {
  const { hostname, username, protocol } = url;
  const warnings = [
    username &&
      `The part before the @ is not the site. This link opens ${hostname}.`,
    /(^|\.)xn--/.test(hostname) &&
      "The site's name uses letters from another alphabet, which can imitate a well-known name.",
    /^[\d.]+$|^\[/.test(hostname) &&
      "The link goes to a bare number, not a named site. Honest businesses rarely do this.",
    SHORTENERS.has(hostname.replace(/^www\./, "")) &&
      "This is a short link, so the final address is hidden until you open it.",
    protocol === "http:" &&
      "The link isn't encrypted (http). Don't type passwords or card details there.",
  ].filter((warning) => typeof warning === "string" && warning !== "");
  return {
    title: "Web link",
    rows: [
      { label: "Site", value: hostname },
      { label: "Full address", value: text },
    ],
    open: url.href,
    warnings: warnings as string[],
  };
};

/** Reads `KEY:value;` pairs, the form used by Wi-Fi and MECARD codes. */
const readPairs = (text: string): Map<string, string> =>
  new Map(
    splitPlain(text.slice(text.indexOf(":") + 1), ";").flatMap((part) => {
      const at = part.indexOf(":");
      return at > 0
        ? [[part.slice(0, at).toUpperCase(), unescape(part.slice(at + 1))]]
        : [];
    }),
  );

/** Explains a Wi-Fi code. */
const readWifi = (text: string): Reading => {
  const pairs = readPairs(text);
  const security = pairs.get("T");
  const open = !security || security.toLowerCase() === "nopass";
  return {
    title: "Wi-Fi network",
    rows: filled([
      ["Network", pairs.get("S")],
      ["Password", open ? undefined : pairs.get("P")],
      ["Security", open ? "None" : security],
    ]),
    warnings: open
      ? ["This network has no password. Others nearby may see what you send."]
      : [],
  };
};

const CARD_LABELS: Record<string, string> = {
  FN: "Name",
  ORG: "Company",
  TITLE: "Job title",
  TEL: "Phone",
  EMAIL: "Email",
  URL: "Website",
  ADR: "Address",
  NOTE: "Note",
};

/** Explains a contact card. */
const readCard = (text: string): Reading => ({
  title: "Contact",
  // Long lines are folded: a line that begins with a space carries on from the one before.
  rows: text
    .replace(/\r?\n[ \t]/g, "")
    .split(/\r?\n/)
    .flatMap((line) => {
      const [, key, value] =
        /^(?:[^.:;]+\.)?([^:;]+)[^:]*:(.*)$/.exec(line) ?? [];
      const label = CARD_LABELS[key?.toUpperCase()];
      if (!label) return [];
      const parts = splitPlain(value, ";").map(unescape).filter(Boolean);
      return filled([[label, parts.join(", ")]]);
    }),
  warnings: [],
});

/** Explains a UPI payment code: who is paid, and how much. */
const readUpi = (url: URL): Reading => {
  const query = url.searchParams;
  const amount = query.get("am");
  return {
    title: "UPI payment",
    rows: filled([
      ["Pays", query.get("pn")],
      ["UPI ID", query.get("pa")],
      ["Amount", amount && `₹${amount}`],
      ["Note", query.get("tn")],
    ]),
    warnings: [
      "Paying this code sends money from you. You never need to scan a code or enter your UPI PIN to receive money.",
      "Anyone can write any name in a code. Check the name your payment app shows before you pay.",
    ],
  };
};

/** Works out what kind of code a text is and explains it. */
export const readCode = (text: string): Reading => {
  const trimmed = text.trim();
  if (/^WIFI:/i.test(trimmed)) return readWifi(trimmed);
  if (/^BEGIN:VCARD/i.test(trimmed)) return readCard(trimmed);
  if (/^MECARD:/i.test(trimmed)) {
    const pairs = readPairs(trimmed);
    return {
      title: "Contact",
      rows: filled([
        ["Name", pairs.get("N")],
        ["Phone", pairs.get("TEL")],
        ["Email", pairs.get("EMAIL")],
        ["Website", pairs.get("URL")],
      ]),
      warnings: [],
    };
  }
  const plain: Reading = {
    title: "Text",
    rows: [{ label: "Text", value: text }],
    warnings: [],
  };
  if (/\s/.test(trimmed) && !/^(upi|mailto|sms|smsto):/i.test(trimmed))
    return plain;
  let url: URL;
  try {
    url = new URL(/^www\./i.test(trimmed) ? `https://${trimmed}` : trimmed);
  } catch {
    return plain;
  }
  if (/^https?:$/.test(url.protocol)) return readLink(url, trimmed);
  if (url.protocol === "upi:") return readUpi(url);
  const [address] = trimmed.slice(url.protocol.length).split("?");
  if (url.protocol === "mailto:")
    return {
      title: "Email",
      rows: filled([
        ["To", address],
        ["Subject", url.searchParams.get("subject")],
        ["Message", url.searchParams.get("body")],
      ]),
      warnings: [],
    };
  if (url.protocol === "tel:")
    return {
      title: "Phone number",
      rows: filled([["Number", address]]),
      warnings: [],
    };
  if (/^sms(to)?:$/.test(url.protocol)) {
    const [number, ...message] = address.split(":");
    return {
      title: "Text message",
      rows: filled([
        ["To", number],
        ["Message", message.join(":") || url.searchParams.get("body")],
      ]),
      warnings: ["Some numbers charge more for each message."],
    };
  }
  return plain;
};
