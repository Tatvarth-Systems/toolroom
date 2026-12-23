import { PDFName, PDFRawStream, type PDFDocument } from "@cantoo/pdf-lib";

import { readStream } from "./stream-data";

/** What a file says about itself. Texts are empty when missing, dates are ISO text. */
export type Properties = {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  /** The program the document was written with. */
  creator: string;
  /** The program that made the PDF. */
  producer: string;
  created: string;
  modified: string;
};

export const NO_PROPERTIES: Properties = {
  title: "",
  author: "",
  subject: "",
  keywords: "",
  creator: "",
  producer: "",
  created: "",
  modified: "",
};

/** Where each property is kept in the second set of properties, called XMP. */
const TAGS: Record<keyof Properties, string> = {
  title: "dc:title",
  author: "dc:creator",
  subject: "dc:description",
  keywords: "pdf:Keywords",
  creator: "xmp:CreatorTool",
  producer: "pdf:Producer",
  created: "xmp:CreateDate",
  modified: "xmp:ModifyDate",
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

/** Turns XML text into plain text. */
const decodeXml = (text: string): string =>
  text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, code, word) => {
      if (word) return ENTITIES[word] ?? all;
      const point = hex ? parseInt(hex, 16) : Number(code);
      return point <= 0x10ffff ? String.fromCodePoint(point) : all;
    });

/** Writes plain text for XML. Characters that XML forbids are left out. */
const encodeXml = (text: string): string =>
  text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Reads one entry of an XMP packet, written as an element, a list or an attribute. */
export const readXmpEntry = (xml: string, tag: string): string => {
  const element = new RegExp(
    `<${tag}(?:\\s[^>]*[^/>])?>([\\s\\S]*?)</${tag}>`,
  ).exec(xml)?.[1];
  if (element !== undefined) {
    const items = [
      ...element.matchAll(/<rdf:li(?:\s[^>]*)?>([\s\S]*?)<\/rdf:li>/g),
    ].map(([, item]) => decodeXml(item).trim());
    // A title comes once for each language, but authors are different people.
    if (items.length)
      return tag === "dc:creator" ? items.join("; ") : (items[0] ?? "");
    return /<rdf:/.test(element) ? "" : decodeXml(element).trim();
  }
  const attribute = new RegExp(
    `\\s${tag}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`,
  ).exec(xml);
  return decodeXml(attribute?.[1] ?? attribute?.[2] ?? "").trim();
};

/** Reads the properties of an XMP packet. */
export const readXmp = (xml: string): Properties =>
  Object.fromEntries(
    Object.entries(TAGS).map(([key, tag]) => [key, readXmpEntry(xml, tag)]),
  ) as Properties;

/** Says which archive standard a packet claims, e.g. "PDF/A-2B". */
export const readArchiveClaim = (xml: string): string => {
  const part = readXmpEntry(xml, "pdfaid:part");
  return part && `PDF/A-${part}${readXmpEntry(xml, "pdfaid:conformance")}`;
};

/** Takes the claim to be an archive file out of a packet. */
export const dropArchiveClaim = (xml: string): string =>
  xml
    .replace(/<pdfaid:(\w+)(?:\s[^>]*)?>[\s\S]*?<\/pdfaid:\1>/g, "")
    .replace(/<pdfaid:\w+[^>]*\/>/g, "")
    .replace(/\spdfaid:\w+\s*=\s*(?:"[^"]*"|'[^']*')/g, "");

/** Writes an XMP packet with some properties, and the claims of an older one that still hold. */
export const writeXmp = (properties: Properties, old = ""): string => {
  /** Writes an entry, unless it is empty. */
  const entry = (
    key: keyof Properties,
    wrap: (text: string) => string = (text) => text,
  ) =>
    properties[key] &&
    `<${TAGS[key]}>${wrap(encodeXml(properties[key]))}</${TAGS[key]}>`;
  /** Writes a claim of the old packet again. */
  const claim = (tag: string) => {
    const value = readXmpEntry(old, tag);
    return value && `<${tag}>${encodeXml(value)}</${tag}>`;
  };
  /** Writes a text that could have versions in several languages. */
  const inLanguages = (text: string) =>
    `<rdf:Alt><rdf:li xml:lang="x-default">${text}</rdf:li></rdf:Alt>`;
  return [
    '<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>',
    '<x:xmpmeta xmlns:x="adobe:ns:meta/">',
    '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">',
    '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/" xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/">',
    entry("title", inLanguages),
    entry("author", (text) => `<rdf:Seq><rdf:li>${text}</rdf:li></rdf:Seq>`),
    entry("subject", inLanguages),
    entry("keywords"),
    entry("creator"),
    entry("producer"),
    entry("created"),
    entry("modified"),
    claim("pdfaid:part"),
    claim("pdfaid:conformance"),
    claim("pdfuaid:part"),
    "</rdf:Description>",
    "</rdf:RDF>",
    "</x:xmpmeta>",
    '<?xpacket end="w"?>',
  ]
    .filter(Boolean)
    .join("\n");
};

/** Reads the XMP packet of a file as text. It is empty when there is none or it is damaged. */
export const readPacket = ({ catalog }: PDFDocument): string => {
  const stream = catalog.lookup(PDFName.of("Metadata"));
  if (!(stream instanceof PDFRawStream)) return "";
  try {
    const { bytes } = readStream(stream);
    const wide =
      (bytes[0] === 0xfe && bytes[1] === 0xff) || bytes[0] === 0
        ? "utf-16be"
        : (bytes[0] === 0xff && bytes[1] === 0xfe) || bytes[1] === 0
          ? "utf-16le"
          : "utf-8";
    return new TextDecoder(wide).decode(bytes);
  } catch {
    return "";
  }
};

/** Puts an XMP packet into a file, unpacked, so that other programs find it without opening the PDF. */
export const writePacket = (
  { catalog, context }: PDFDocument,
  xml: string,
): void =>
  catalog.set(
    PDFName.of("Metadata"),
    context.register(
      context.stream(new TextEncoder().encode(xml), {
        Type: "Metadata",
        Subtype: "XML",
      }),
    ),
  );
