import { parseAddress } from "../_kit/ip";
import { isSensitiveName, maskSecrets } from "../_kit/secrets";

export const KINDS = [
  { id: "secrets", label: "Passwords, keys and tokens" },
  { id: "emails", label: "Email addresses" },
  { id: "ips", label: "IP addresses" },
  { id: "cards", label: "Card numbers" },
  { id: "phones", label: "Phone numbers" },
  { id: "users", label: "User names in paths" },
] as const;

export type Kind = (typeof KINDS)[number]["id"];
export type Redacted = {
  text: string;
  counts: { label: string; count: number }[];
};

/** Returns whether digits pass the check that every card number passes. */
export const isCardNumber = (digits: string): boolean => {
  if (!/^[2-6]\d{12,18}$/.test(digits) || /^(\d)\1+$/.test(digits))
    return false;
  const sum = [...digits].reverse().reduce((total, char, index) => {
    const value = Number(char) * (index % 2 ? 2 : 1);
    return total + (value > 9 ? value - 9 : value);
  }, 0);
  return sum % 10 === 0;
};

/** Returns whether a value next to a telling name is really no secret, such as tokens=512. */
const isOrdinary = (name: string, value: string): boolean =>
  /^(?:true|false|null|undefined|none|nil|yes|no|basic|bearer|digest|token|\*+|\[[A-Z]+(?:_\d+)?\]?)$/i.test(
    value,
  ) ||
  // Status codes, counters and settings are numbers; a short password can be one too.
  (/^-?\d{1,6}(?:\.\d+)?$/.test(value) &&
    !/passw|pwd|pin|otp|secret/i.test(name));

/** Patterns for a name and for its value, with or without quotes. */
const NAME = String.raw`[A-Za-z_][\w.-]{0,80}`;
const VALUE = String.raw`(\\"[^"\\\r\n]*\\"|"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*'|[^\s,;&"'<>(){}\\]+)`;

/** Replaces private values in a text. The same value always gets the same placeholder, so a log can still be followed. */
export const redact = (
  source: string,
  kinds: ReadonlySet<Kind>,
  words: readonly string[],
): Redacted => {
  const seen = new Map<string, Map<string, string>>();
  const counts = new Map<string, number>();
  /** Returns the placeholder for a value. */
  const mask = (label: string, value: string): string => {
    const known = seen.get(label) ?? new Map<string, string>();
    seen.set(label, known);
    counts.set(label, (counts.get(label) ?? 0) + 1);
    const text = known.get(value) ?? `[${label}_${known.size + 1}]`;
    known.set(value, text);
    return text;
  };
  let text = source;

  const own = words
    .map((word) => word.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (own.length)
    text = text.replace(
      new RegExp(
        own
          .map((word) => word.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&"))
          .join("|"),
        "gi",
      ),
      (found) => mask("WORD", found.toLowerCase()),
    );

  if (kinds.has("secrets")) {
    text = maskSecrets(text, (found) => mask("SECRET", found));
    /** Hides the value beside a telling name and keeps its quotes. */
    const hide = (all: string, before: string, name: string, value: string) => {
      const [, open, inner, close] = /^(\\?["']?)([\s\S]*?)(\\?["']?)$/.exec(
        value,
      )!;
      return !inner ||
        !isSensitiveName(name) ||
        isOrdinary(name, inner) ||
        /\[SECRET_\d+/.test(inner)
        ? all
        : `${before}${open}${mask("SECRET", inner)}${close}`;
    };
    /** Hides what follows the name of a header; the kind of login stays readable. */
    const hideHeader = (
      all: string,
      before: string,
      scheme: string | undefined,
      value: string,
    ) =>
      /^\s*\[SECRET_\d+\]/.test(value)
        ? all
        : `${before}${scheme ?? ""}${mask("SECRET", value)}`;
    text = text
      // Passwords in addresses: postgres://user:password@host.
      .replace(
        /(\b[a-z][a-z\d+.-]{0,30}:\/\/[^\s:/@"']*:)([^\s/"']+)(?=@)/gi,
        (_, before: string, value: string) =>
          `${before}${mask("SECRET", value)}`,
      )
      // Cookies and logins have many forms, so the rest of the line goes, or the rest of the quotes.
      .replace(
        /^([ \t>*<-]*(?:set-cookie|cookie|(?:proxy-)?authorization)[ \t]*:[ \t]*)((?:basic|bearer|digest|token)[ \t]+)?([^\r\n]+)/gim,
        hideHeader,
      )
      .replace(
        /(\b(?:set-cookie|cookie|(?:proxy-)?authorization)[ \t]*:[ \t]*)((?:basic|bearer|digest|token)[ \t]+)?([^\r\n"']+)/gi,
        hideHeader,
      )
      // name=value, name: value and "name": "value".
      .replace(
        new RegExp(
          String.raw`(\\?["']?(?<![\w.-])(?:--?)?(${NAME})\\?["']?\s*(?:=>|[=:])\s*)${VALUE}`,
          "g",
        ),
        hide,
      )
      // --name value
      .replace(
        new RegExp(String.raw`((?<![\w-])--(${NAME})[ \t]+)(?!-)${VALUE}`, "g"),
        hide,
      );
  }
  if (kinds.has("emails"))
    text = text.replace(
      /[\w.%+-]{1,64}@(?:[A-Za-z\d](?:[A-Za-z\d-]{0,62})\.)+[A-Za-z]{2,24}\b/g,
      (found) => mask("EMAIL", found.toLowerCase()),
    );
  if (kinds.has("cards"))
    text = text.replace(/(?<![\w.-])\d(?:[ -]?\d){12,18}(?![\w-])/g, (found) =>
      isCardNumber(found.replace(/\D/g, ""))
        ? mask("CARD", found.replace(/\D/g, ""))
        : found,
    );
  if (kinds.has("ips"))
    text = text.replace(
      /(?<![\w.:])(?:\d{1,3}(?:\.\d{1,3}){3}(?![\w]|\.\d)|(?=[\da-f:]*:[\da-f:]*:)[\da-f:]{2,39}(?:\d{1,3}(?:\.\d{1,3}){3})?(?![\w:]))/gi,
      (found) => {
        const address = parseAddress(found);
        // This computer and "any address" say nothing about anybody.
        // a::b is a valid address, but in a log it is nearly always program code.
        const code = !/\d/.test(found) && found.split(":").length < 5;
        return !address || code || /^(?:127\.|0\.0\.0\.0$|::1?$)/.test(found)
          ? found
          : mask("IP", found.toLowerCase());
      },
    );
  if (kinds.has("phones"))
    text = text.replace(
      /(?<![\w.+-])(?:\+\d{1,3}[ .-]?(?:\(\d{1,4}\)[ .-]?)?\d{2,5}(?:[ .-]?\d{2,5}){1,3}|\(\d{3}\) ?\d{3}-\d{4}|\d{3}-\d{3}-\d{4}|[6-9]\d{4} \d{5})(?![\w-]|\.\d)/g,
      (found) => {
        const digits = found.replace(/\D/g, "");
        return digits.length >= 8 && digits.length <= 15
          ? mask("PHONE", digits)
          : found;
      },
    );
  if (kinds.has("users"))
    text = text.replace(
      /((?:\/(?:home|Users)\/|[A-Za-z]:\\{1,2}Users\\{1,2}))([^\s/\\:"'<>|]+)/g,
      (all, before: string, name: string) =>
        /^(?:shared|public|\[)/i.test(name)
          ? all
          : `${before}${mask("USER", name)}`,
    );

  return {
    text,
    counts: [...counts].map(([label, count]) => ({ label, count })),
  };
};
