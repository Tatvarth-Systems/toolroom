/**
 * The GSM 03.38 default alphabet (3GPP TS 23.038), the 7-bit character set
 * every phone understands. A message that uses only these characters is sent
 * as GSM-7; anything else switches the whole message to UCS-2 (Unicode).
 */
export const GSM_BASIC = new Set(
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà",
);

/** Characters in the GSM extension table: still GSM-7, but each takes two places (an escape plus the character). */
export const GSM_EXTENDED = new Set("\f^{}\\[~]|€");

/** True when the character can be sent in a GSM-7 message. */
export const isGsm = (character: string): boolean =>
  GSM_BASIC.has(character) || GSM_EXTENDED.has(character);

/** Plain GSM stand-ins for common characters that would force Unicode. */
export const GSM_REPLACEMENTS: Readonly<Record<string, string>> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u201A": "'",
  "\u2032": "'",
  "\u00B4": "'",
  "`": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u201E": '"',
  "\u2033": '"',
  "\u00AB": '"',
  "\u00BB": '"',
  "\u2013": "-",
  "\u2014": "-",
  "\u2015": "-",
  "\u2212": "-",
  "\u2026": "...",
  "\u2022": "-",
  "\u00B7": "-",
  "\u00A0": " ",
  "\u2009": " ",
  "\u202F": " ",
  "\u2002": " ",
  "\u2003": " ",
  "\t": " ",
  "\u20B9": "Rs.",
  "\u00D7": "x",
  "\u2122": "TM",
  "\u00A9": "(C)",
  "\u00AE": "(R)",
};
