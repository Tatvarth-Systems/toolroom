export type EncodeMode = "component" | "url" | "form";

export type DecodeResult = {
  output: string;
  /** Percent signs that aren't followed by a valid code, left as they were. */
  broken: string[];
  /** True when the result still holds percent codes, so it was probably encoded twice. */
  twice: boolean;
};

/** Percent-encodes the characters encodeURIComponent leaves alone but RFC 3986 reserves. */
const encodeReserved = (text: string): string =>
  text.replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );

/** Replaces half emoji, which can't be encoded, with the standard replacement character. */
const wellFormed = (text: string): string =>
  text.replace(/\p{Surrogate}/gu, "\uFFFD");

/** Encodes text for one URL part, a whole URL, or a form body. */
export const encodeUrl = (
  text: string,
  mode: EncodeMode,
  strict = false,
): string => {
  const safe = wellFormed(text);
  if (mode === "url") {
    // Codes that are already there stay as they are, and so do the brackets of IPv6 addresses.
    return encodeURI(safe)
      .replace(/%25([0-9a-f]{2})/gi, "%$1")
      .replace(/%5B/g, "[")
      .replace(/%5D/g, "]");
  }
  const encoded = encodeURIComponent(safe);
  if (mode === "form")
    return encodeReserved(encoded).replace(/%2A/g, "*").replace(/%20/g, "+");
  return strict ? encodeReserved(encoded) : encoded;
};

/** Decodes percent codes, leaving any that are malformed in place and listing them. */
export const decodeUrl = (text: string, plusAsSpace: boolean): DecodeResult => {
  const broken: string[] = [];
  const source = plusAsSpace ? text.replaceAll("+", " ") : text;
  const output = source.replace(
    /(?:%[0-9a-f]{2})+|%/gi,
    (codes: string, offset: number) => {
      try {
        return decodeURIComponent(codes);
      } catch {
        broken.push(codes === "%" ? source.slice(offset, offset + 3) : codes);
        return codes;
      }
    },
  );
  return {
    output,
    broken,
    twice: !broken.length && /%[0-9a-f]{2}/i.test(output),
  };
};

/** Applies a change to the whole text, or to each line on its own. */
export const mapLines = (
  text: string,
  perLine: boolean,
  change: (part: string) => string,
): string =>
  perLine ? text.split(/\r?\n/).map(change).join("\n") : change(text);
