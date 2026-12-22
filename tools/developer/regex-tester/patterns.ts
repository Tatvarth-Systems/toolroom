export type SavedPattern = {
  name: string;
  pattern: string;
  flags: string;
  text: string;
  /** What the pattern leaves out, so nobody trusts it too far. */
  note: string;
};

/** Everyday patterns to start from, each with text that shows what it finds and what it doesn't. */
export const PATTERNS: readonly SavedPattern[] = [
  {
    name: "Email address",
    pattern: String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`,
    flags: "g",
    text: "Write to asha@example.com or sales+in@shop.example.co.in, not to asha@localhost.",
    note: "Finds ordinary addresses. The only real check is to send a message.",
  },
  {
    name: "Web address",
    pattern: String.raw`https?:\/\/[^\s<>"')]+`,
    flags: "gi",
    text: "See https://example.com/a?b=1 and (http://example.org).",
    note: "A full stop directly after an address is taken as part of it.",
  },
  {
    name: "Date as YYYY-MM-DD",
    pattern: String.raw`\b(?<year>\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\d|3[01])\b`,
    flags: "g",
    text: "Paid 2026-01-31, due 2026-13-01, sent 2026-02-14.",
    note: "Rejects month 13 but accepts 2026-02-31, because a pattern can't count days.",
  },
  {
    name: "Time, 24 hours",
    pattern: String.raw`\b(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?\b`,
    flags: "g",
    text: "Open 09:30 to 18:00, backup at 23:59:59, never at 24:10.",
    note: "Needs two digits for the hour.",
  },
  {
    name: "Indian mobile number",
    pattern: String.raw`(?:\+91[ -]?|\b0?)[6-9]\d{4}[ -]?\d{5}\b`,
    flags: "g",
    text: "Call 98765 43210, +91 9876543210 or 09876543210. Landline 022 2345 6789.",
    note: "Checks the form only, not whether the number is in use.",
  },
  {
    name: "Number with commas",
    pattern: String.raw`(?<![\d.,])\d{1,3}(?:,\d{2,3})*(?:\.\d+)?(?![\d,])`,
    flags: "g",
    text: "Total 1,234.50 and 12,34,567 but not 1234567.",
    note: "Accepts Indian and international grouping.",
  },
  {
    name: "IPv4 address",
    pattern: String.raw`\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b`,
    flags: "g",
    text: "Hosts 192.168.1.10 and 8.8.8.8, but 256.1.1.1 is not valid.",
    note: "Each part must be 0 to 255.",
  },
  {
    name: "Hex colour",
    pattern: String.raw`#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b`,
    flags: "gi",
    text: "Use #ff6600, #FFF and #00000080, not #12345.",
    note: "Matches 3, 4, 6 or 8 digits.",
  },
  {
    name: "HTML tag",
    pattern: String.raw`<\/?([a-z][\w-]*)[^>]*>`,
    flags: "gi",
    text: '<p class="a">Hi <b>there</b></p>',
    note: "Fine for a quick search. Use an HTML parser to change real pages.",
  },
  {
    name: "Repeated word",
    pattern: String.raw`\b(\w+)\s+\1\b`,
    flags: "gi",
    text: "This is is a common typing mistake in the the text.",
    note: "Only finds words written with A to Z.",
  },
  {
    name: "Spaces at line ends",
    pattern: String.raw`[ \t]+$`,
    flags: "gm",
    text: "first line   \nsecond line\nthird line \t",
    note: "Choose Replace and leave the replacement empty to remove them.",
  },
  {
    name: "Text in double quotes",
    pattern: String.raw`"((?:[^"\\]|\\.)*)"`,
    flags: "g",
    text: String.raw`{"name": "Asha \"A\" Rao", "city": "Pune"}`,
    note: "Allows quotes that are escaped with a backslash.",
  },
];
