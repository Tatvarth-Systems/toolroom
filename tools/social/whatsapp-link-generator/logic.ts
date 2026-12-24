import type { Country } from "./countries";

export type Phone = {
  /** Country code and number, digits only, as wa.me wants them. */
  number?: string;
  error?: string;
  /** Something to look at again; the link is made all the same. */
  warning?: string;
};

/** Longest phone number there is, with its country code (ITU E.164). */
const LONGEST = 15;
const SHORTEST = 7;

/** Reads a phone number in any usual spelling and writes it with the country code. */
export const readPhone = (text: string, country: Country): Phone => {
  const typed = text.trim().replace(/^tel:/i, "");
  if (!typed) return {};
  if (/[^\d\s()+./\-\u00a0\u2010-\u2015]/.test(typed))
    return { error: "A phone number has digits only" };
  const isFull = /^\(?(?:\+|00)/.test(typed);
  // In +44 (0)20 the zero is only for calls inside the country.
  const digits = typed.replace(/\(0\)/g, "").replace(/\D/g, "");
  let number: string;
  if (isFull) number = digits.replace(/^00/, "");
  else {
    const local = digits.replace(/^0+/, "");
    const hasCode =
      country.digits !== undefined &&
      local.startsWith(country.code) &&
      local.length === country.code.length + country.digits;
    number = hasCode ? local : country.code + local;
  }
  if (number.length < SHORTEST) return { error: "This number is too short" };
  if (number.length > LONGEST) return { error: "This number is too long" };
  const length = number.length - country.code.length;
  return {
    number,
    warning:
      !isFull && country.digits !== undefined && length !== country.digits
        ? `Mobile numbers in ${country.name} have ${country.digits} digits, this one has ${length}. Check it before you share the link.`
        : undefined,
  };
};

/** Writes the link that opens a chat, or a list of contacts when there is only a message. */
export const chatLink = (number: string, message: string): string => {
  const text = message.trim();
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text.replace(/\p{Surrogate}/gu, ""))}` : ""}`;
};

/** Writes the HTML of a plain link for a website. */
export const chatHtml = (link: string): string =>
  `<a href="${link}" target="_blank" rel="noopener">Chat on WhatsApp</a>`;
