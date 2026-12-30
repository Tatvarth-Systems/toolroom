/** A QR code's text, or what is wrong with the form. Blank forms give neither. */
export type Payload = { text?: string; error?: string };

export type Wifi = {
  name: string;
  password: string;
  security: "WPA" | "WEP" | "nopass";
  hidden: boolean;
};

export type Contact = {
  first: string;
  last: string;
  company: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  address: string;
};

/** Links that work without "//", such as an email address. */
const PLAIN_SCHEMES = /^(mailto|tel|sms|smsto|geo|upi|whatsapp):/i;

/** Reads a typed web address and adds https:// when it is missing. */
export const linkPayload = (typed: string): Payload => {
  const text = typed.trim();
  if (!text) return {};
  if (PLAIN_SCHEMES.test(text)) return { text };
  const link = /^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`;
  const wrong = { error: "Enter a web address, such as example.com/menu" };
  if (/\s/.test(link)) return wrong;
  try {
    const { protocol, hostname } = new URL(link);
    const web = /^https?:$/.test(protocol);
    return web && !/[^.]\.[^.]|^localhost$/.test(hostname)
      ? wrong
      : { text: link };
  } catch {
    return wrong;
  }
};

/** Puts a backslash before the characters that have a meaning in a Wi-Fi code. */
const escapeWifi = (text: string): string => text.replace(/[\\;,:"]/g, "\\$&");

/** Writes the Wi-Fi text that phone cameras understand. */
export const wifiPayload = ({
  name,
  password,
  security,
  hidden,
}: Wifi): Payload => {
  if (!name) return {};
  const open = security === "nopass";
  if (!open && !password)
    return { error: "Enter the password, or choose No password" };
  // WPA passwords have 8 to 63 characters, or are a key of 64 hex digits.
  if (
    security === "WPA" &&
    !/^[\x20-\x7e]{8,63}$|^[\da-f]{64}$/i.test(password)
  )
    return {
      error:
        "Wi-Fi passwords have 8 to 63 characters: English letters, digits and symbols",
    };
  const parts = [
    `T:${security}`,
    `S:${escapeWifi(name)}`,
    ...(open ? [] : [`P:${escapeWifi(password)}`]),
    ...(hidden ? ["H:true"] : []),
  ];
  return { text: `WIFI:${parts.join(";")};;` };
};

/** Escapes text for a contact card. */
const escapeCard = (text: string): string =>
  text
    .trim()
    .replace(/[\\;,]/g, "\\$&")
    .replace(/\r?\n/g, "\\n");

/** Writes a contact as a vCard 3.0, the version both iPhones and Android phones add from a camera scan. */
export const contactPayload = (contact: Contact): Payload => {
  const filled = Object.values(contact).some((value) => value.trim());
  if (!filled) return {};
  const [first, last, company, title] = [
    contact.first,
    contact.last,
    contact.company,
    contact.title,
  ].map(escapeCard);
  const name = [first, last].filter(Boolean).join(" ") || company;
  if (!name) return { error: "Enter a name or a company" };
  const website = contact.website.trim() ? linkPayload(contact.website) : {};
  if (website.error) return website;
  /** Writes one line of the card, or nothing when the field is blank. */
  const line = (key: string, value: string) =>
    value ? [`${key}:${value}`] : [];
  return {
    text: [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${last};${first};;;`,
      `FN:${name}`,
      ...line("ORG", company),
      ...line("TITLE", title),
      ...line("TEL;TYPE=CELL", contact.phone.trim().replace(/[^\d+]/g, "")),
      ...line("EMAIL", contact.email.trim()),
      ...line("URL", website.text ?? ""),
      ...line(
        "ADR",
        contact.address.trim() && `;;${escapeCard(contact.address)};;;;`,
      ),
      "END:VCARD",
    ].join("\r\n"),
  };
};

/** Returns the brightness of a #rrggbb colour, from 0 for black to 1 for white, as WCAG defines it. */
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Says why a pair of colours may not scan, if so. */
export const colourProblem = (
  dark: string,
  light: string,
): string | undefined => {
  const [square, ground] = [luminance(dark), luminance(light)];
  if (square >= ground)
    return "The squares must be darker than the background. Many scanners can't read a reversed code.";
  return (ground + 0.05) / (square + 0.05) < 4
    ? "These colours are too close. Pick a darker colour for the squares."
    : undefined;
};
