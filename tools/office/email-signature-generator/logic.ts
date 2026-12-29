import type { Check } from "@/components/tool/check-list";
import { numberLocale } from "@/lib/money";

import { escapeXml } from "../_kit/draw";
import { fields, list, text, whole } from "../_kit/work";

export const LAYOUTS = [
  { value: "side", label: "Logo at the side" },
  { value: "top", label: "Logo on top" },
  { value: "short", label: "One line each" },
] as const;
export const FONTS = [
  { value: "Arial, Helvetica, sans-serif", label: "Arial" },
  { value: "Verdana, Geneva, sans-serif", label: "Verdana" },
  { value: "Tahoma, Geneva, sans-serif", label: "Tahoma" },
  { value: "Georgia, 'Times New Roman', serif", label: "Georgia" },
] as const;

/** Most links under a signature. */
export const MOST_LINKS = 6;
/** Gmail takes no longer signature, counted with its formatting. */
export const GMAIL_LIMIT = 10_000;

export type Link = { label: string; address: string };
export type Signature = {
  name: string;
  title: string;
  company: string;
  phone: string;
  mobile: string;
  email: string;
  website: string;
  address: string;
  logo: string;
  logoWidth: number;
  links: Link[];
  note: string;
  color: string;
  layout: (typeof LAYOUTS)[number]["value"];
  font: string;
};

/** Returns the example shown at first. */
export const exampleSignature = (): Signature => ({
  name: "Asha Rao",
  title: "Head of Operations",
  company: "Example Foods Pvt Ltd",
  phone: "020 5550 0100",
  mobile: "+91 98765 43210",
  email: "asha@example.com",
  website: "www.example.com",
  address: "12 Station Road, Pune 411001",
  logo: "https://www.example.com/logo.png",
  logoWidth: 96,
  links: [
    { label: "LinkedIn", address: "https://www.linkedin.com/company/example" },
    { label: "Book a call", address: "https://www.example.com/call" },
  ],
  note: "",
  color: "#c2410c",
  layout: "side",
  font: FONTS[0].value,
});

/** Reads a saved signature field by field. */
export const restoreSignature = (saved: unknown): Signature | undefined => {
  const from = fields(saved);
  if (!("logoWidth" in from)) return undefined;
  const color = text(from.color, 7);
  return {
    name: text(from.name),
    title: text(from.title),
    company: text(from.company),
    phone: text(from.phone),
    mobile: text(from.mobile),
    email: text(from.email),
    website: text(from.website, 500),
    address: text(from.address, 500),
    logo: text(from.logo, 2000),
    logoWidth: whole(from.logoWidth, 20, 400, 96),
    links: list(from.links, MOST_LINKS, (entry) => {
      const link = fields(entry);
      return { label: text(link.label), address: text(link.address, 2000) };
    }),
    note: text(from.note, 2000),
    color: /^#[\da-f]{6}$/i.test(color) ? color : "#c2410c",
    layout: LAYOUTS.find(({ value }) => value === from.layout)?.value ?? "side",
    font:
      FONTS.find(({ value }) => value === from.font)?.value ?? FONTS[0].value,
  };
};

/** Turns what was typed into a web address; undefined when it isn't one. */
export const webAddress = (typed: string): string | undefined => {
  const trimmed = typed.trim();
  if (!trimmed) return undefined;
  const full = /^[a-z][a-z\d+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  if (!URL.canParse(full)) return undefined;
  const url = new URL(full);
  return /^https?:$/.test(url.protocol) && url.hostname.includes(".")
    ? url.href
    : undefined;
};

/** Tells whether text looks like an email address. */
const isEmail = (typed: string): boolean =>
  /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(typed.trim());

const INK = "#292524";
const MUTED = "#57534e";

/**
 * Writes the signature as HTML. Mail programs differ a lot, Outlook with Word's engine most, so it
 * uses tables and styles on every element, and nothing that needs a style sheet.
 */
export const signatureHtml = (
  signature: Signature,
  logoSource?: string,
): string => {
  const { color, font, layout } = signature;
  const base = `font-family:${font};font-size:13px;line-height:19px;color:${INK};`;
  /** Writes a link that keeps its look in every program. */
  const link = (address: string, label: string, look = INK) =>
    `<a href="${escapeXml(address)}" style="color:${look};text-decoration:none;">${escapeXml(label.trim())}</a>`;
  /** Writes a phone number that can be tapped. */
  const phone = (number: string) =>
    link(`tel:${number.replace(/(?!^\+)[^\d]/g, "")}`, number);
  const website = webAddress(signature.website);
  const logo = webAddress(signature.logo);
  const home = website ?? "";

  const contact = [
    signature.mobile.trim() && `M ${phone(signature.mobile.trim())}`,
    signature.phone.trim() && `T ${phone(signature.phone.trim())}`,
    signature.email.trim() &&
      (isEmail(signature.email)
        ? link(`mailto:${signature.email.trim()}`, signature.email)
        : escapeXml(signature.email.trim())),
    signature.website.trim() &&
      (website
        ? link(website, signature.website.trim().replace(/^https?:\/\//i, ""))
        : escapeXml(signature.website.trim())),
  ].filter(Boolean);
  const between = `<span style="color:${color};">&nbsp;&nbsp;|&nbsp; </span>`;
  const contactLines =
    layout === "short"
      ? [contact.join(between)]
      : [contact.slice(0, 2).join(between), contact.slice(2).join(between)];
  const links = signature.links.flatMap(({ label, address }) => {
    const target = webAddress(address);
    return target && label.trim()
      ? [link(target, label, color).replace("none;", "underline;")]
      : [];
  });
  const role = [signature.title.trim(), signature.company.trim()]
    .filter(Boolean)
    .map(escapeXml)
    .join(", ");

  /** Writes a line as a row of its own. */
  const row = (content: string, style = "") =>
    content && `<tr><td style="${base}${style}padding:0;">${content}</td></tr>`;
  const lines = [
    row(
      signature.name.trim() &&
        `<strong style="font-size:16px;color:${color};">${escapeXml(signature.name.trim())}</strong>`,
    ),
    row(role, `color:${MUTED};`),
    ...contactLines.map((line, index) =>
      row(line, index ? "" : "padding-top:6px;").replace(
        "padding-top:6px;padding:0;",
        "padding:6px 0 0 0;",
      ),
    ),
    row(
      escapeXml(signature.address.trim()).replace(/\r?\n/g, "<br>"),
      `color:${MUTED};`,
    ),
    row(links.join("&nbsp;&nbsp; ")).replace(
      "padding:0;",
      "padding:6px 0 0 0;",
    ),
  ].join("");
  const table = (content: string) =>
    `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;">${content}</table>`;

  // Outlook on Windows ignores the width in the style, other programs the attribute.
  const picture =
    logo &&
    `<img src="${escapeXml(logoSource ?? logo)}" alt="${escapeXml(signature.company.trim() || "Logo")}" width="${signature.logoWidth}" style="display:block;border:0;width:${signature.logoWidth}px;height:auto;">`;
  const linkedPicture =
    picture &&
    (home
      ? `<a href="${escapeXml(home)}" style="text-decoration:none;">${picture}</a>`
      : picture);
  const note = signature.note.trim()
    ? `<tr><td${layout === "side" && picture ? ' colspan="2"' : ""} style="${base}font-size:11px;line-height:15px;color:${MUTED};padding:10px 0 0 0;">${escapeXml(signature.note.trim()).replace(/\r?\n/g, "<br>")}</td></tr>`
    : "";

  if (layout === "side" && linkedPicture)
    return table(
      `<tr><td valign="top" style="padding:0 14px 0 0;">${linkedPicture}</td><td valign="top" style="border-left:2px solid ${color};padding:0 0 0 14px;">${table(lines)}</td></tr>${note}`,
    );
  return table(
    `${linkedPicture ? `<tr><td style="padding:0 0 8px 0;">${linkedPicture}</td></tr>` : ""}<tr><td style="padding:0;">${table(lines)}</td></tr>${note}`,
  );
};

/** Writes the signature as plain text, for replies without formatting. */
export const signatureText = (signature: Signature): string =>
  [
    signature.name,
    [signature.title.trim(), signature.company.trim()]
      .filter(Boolean)
      .join(", "),
    [
      signature.mobile.trim() && `M ${signature.mobile.trim()}`,
      signature.phone.trim() && `T ${signature.phone.trim()}`,
    ]
      .filter(Boolean)
      .join(" | "),
    signature.email,
    signature.website,
    signature.address,
    ...signature.links
      .filter(({ address }) => webAddress(address))
      .map(({ label, address }) => `${label.trim()}: ${webAddress(address)}`),
    signature.note,
  ]
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");

/** Wraps the signature into a page of its own, for a preview or as a file for Outlook. */
export const signaturePage = (html: string): string =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Signature</title></head><body style="margin:12px;background:#ffffff;">${html}</body></html>`;

/** Draws a box in place of the logo, because this site doesn't load anything from other sites. */
export const logoStandIn = (width: number): string => {
  const height = Math.round(width * 0.6);
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 100 60"><rect x="1" y="1" width="98" height="58" rx="4" fill="#f5f5f4" stroke="#a8a29e" stroke-dasharray="4 3"/><text x="50" y="35" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#57534e">Your logo</text></svg>`)}`;
};

/** Finds what won't work or could be better. */
export const checkSignature = (signature: Signature): Check[] => {
  const checks: Check[] = [];
  const { logo, website, email, links } = signature;
  if (!signature.name.trim())
    checks.push({ level: "missing", text: "Enter your name." });
  if (email.trim() && !isEmail(email))
    checks.push({
      level: "missing",
      text: "The email address isn't complete, so it won't be a link.",
    });
  if (website.trim() && !webAddress(website))
    checks.push({
      level: "missing",
      text: "The website isn't a web address, so it won't be a link.",
    });
  if (logo.trim() && !webAddress(logo))
    checks.push({
      level: "missing",
      text: "The logo needs a web address that starts with https://.",
    });
  else if (/^http:/i.test(logo.trim()))
    checks.push({
      level: "advice",
      text: "Use an https:// address for the logo. Many programs block pictures from http://.",
    });
  if (/\.svg(?:$|[?#])/i.test(logo.trim()))
    checks.push({
      level: "advice",
      text: "Gmail and Outlook don't show SVG pictures. Use a PNG or JPG.",
    });
  if (/(?:drive|docs)\.google\.com|dropbox\.com\/s/i.test(logo))
    checks.push({
      level: "advice",
      text: "This address opens a page, not the picture itself. Put the logo on your website and use that address.",
    });
  if (links.some(({ label, address }) => address.trim() && !label.trim()))
    checks.push({ level: "missing", text: "Give every link a text." });
  if (links.some(({ address }) => address.trim() && !webAddress(address)))
    checks.push({
      level: "missing",
      text: "One of the links isn't a web address, so it is left out.",
    });
  const length = signatureHtml(signature).length;
  checks.push(
    length > GMAIL_LIMIT
      ? {
          level: "missing",
          text: `The signature has ${length.toLocaleString(numberLocale())} characters with its formatting. Gmail takes 10,000. Shorten the note.`,
        }
      : {
          level: "good",
          text: `${length.toLocaleString(numberLocale())} characters with formatting. Gmail takes up to 10,000.`,
        },
  );
  return checks;
};
