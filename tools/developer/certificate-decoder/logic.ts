import { concatBytes, toHex, utf8Decode, type Bytes } from "../_kit/bytes";
import { parseAddress, writeAddress } from "../_kit/ip";
import { readDer, readPem, type DerNode } from "../_kit/pem";
import { failure, success, type Result } from "../_kit/result";

export type Certificate = {
  /** A finished certificate, or a request that an authority has yet to sign. */
  kind: "certificate" | "request";
  subject: [string, string][];
  issuer: [string, string][];
  /** Raw names, which decide whether two certificates belong together. */
  subjectRaw: string;
  issuerRaw: string;
  serial: string;
  notBefore: Date | null;
  notAfter: Date | null;
  names: string[];
  key: string;
  /** Too short for today's rules. */
  weakKey: boolean;
  signature: string;
  isAuthority: boolean;
  keyUsage: string[];
  purposes: string[];
  subjectKeyId: string;
  authorityKeyId: string;
  bytes: Bytes;
};

const ATTRIBUTES: Record<string, string> = {
  "2.5.4.3": "Common name",
  "2.5.4.4": "Surname",
  "2.5.4.5": "Serial number",
  "2.5.4.6": "Country",
  "2.5.4.7": "City",
  "2.5.4.8": "State",
  "2.5.4.9": "Street",
  "2.5.4.10": "Organisation",
  "2.5.4.11": "Unit",
  "2.5.4.15": "Business category",
  "2.5.4.17": "Postcode",
  "2.5.4.42": "Given name",
  "2.5.4.97": "Organisation ID",
  "1.2.840.113549.1.9.1": "Email",
  "0.9.2342.19200300.100.1.25": "Domain part",
  "1.3.6.1.4.1.311.60.2.1.2": "State of registration",
  "1.3.6.1.4.1.311.60.2.1.3": "Country of registration",
};
const SIGNATURES: Record<string, string> = {
  "1.2.840.113549.1.1.4": "MD5 with RSA",
  "1.2.840.113549.1.1.5": "SHA-1 with RSA",
  "1.2.840.113549.1.1.10": "RSA-PSS",
  "1.2.840.113549.1.1.11": "SHA-256 with RSA",
  "1.2.840.113549.1.1.12": "SHA-384 with RSA",
  "1.2.840.113549.1.1.13": "SHA-512 with RSA",
  "1.2.840.10045.4.1": "SHA-1 with ECDSA",
  "1.2.840.10045.4.3.2": "SHA-256 with ECDSA",
  "1.2.840.10045.4.3.3": "SHA-384 with ECDSA",
  "1.2.840.10045.4.3.4": "SHA-512 with ECDSA",
  "1.3.101.112": "Ed25519",
  "1.3.101.113": "Ed448",
};
const CURVES: Record<string, string> = {
  "1.2.840.10045.3.1.7": "P-256",
  "1.3.132.0.34": "P-384",
  "1.3.132.0.35": "P-521",
  "1.3.132.0.10": "secp256k1",
};
const PURPOSES: Record<string, string> = {
  "1.3.6.1.5.5.7.3.1": "Websites and servers",
  "1.3.6.1.5.5.7.3.2": "Client login",
  "1.3.6.1.5.5.7.3.3": "Code signing",
  "1.3.6.1.5.5.7.3.4": "Email",
  "1.3.6.1.5.5.7.3.8": "Time stamping",
  "1.3.6.1.5.5.7.3.9": "Revocation answers",
  "2.5.29.37.0": "Any purpose",
};
const KEY_USAGE = [
  "Digital signature",
  "Non-repudiation",
  "Key encipherment",
  "Data encipherment",
  "Key agreement",
  "Sign certificates",
  "Sign revocation lists",
  "Encipher only",
  "Decipher only",
];

/** Reads an object identifier such as 2.5.4.3. */
const readOid = (bytes: Bytes): string => {
  const parts: number[] = [];
  let value = 0;
  for (const byte of bytes) {
    value = value * 128 + (byte & 0x7f);
    if (byte & 0x80) continue;
    if (parts.length) parts.push(value);
    else {
      const first = Math.min(2, Math.floor(value / 40));
      parts.push(first, value - first * 40);
    }
    value = 0;
  }
  return parts.join(".");
};

/** Reads text in any of the encodings certificates use. */
const readText = ({ tag, content }: DerNode): string => {
  if (tag === 0x1e) return new TextDecoder("utf-16be").decode(content);
  return utf8Decode(content) ?? new TextDecoder("latin1").decode(content);
};

/** Reads a name into its parts. */
const readName = ({ content }: DerNode): [string, string][] =>
  readDer(content).flatMap((set) =>
    readDer(set.content).map((pair): [string, string] => {
      const [type, value] = readDer(pair.content);
      const oid = readOid(type.content);
      return [ATTRIBUTES[oid] ?? oid, readText(value)];
    }),
  );

/** Reads a date; two-digit years below 50 belong to this century. */
const readDate = ({ tag, content }: DerNode): Date | null => {
  const text = new TextDecoder().decode(content);
  const full =
    tag === 0x17
      ? `${Number(text.slice(0, 2)) < 50 ? "20" : "19"}${text}`
      : text;
  const parts = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?Z$/.exec(full);
  if (!parts) return null;
  const [year, month, day, hour, minute, second = 0] = parts
    .slice(1)
    .map((part) => Number(part ?? 0));
  return new Date(Date.UTC(year, month - 1, day, hour, minute, second));
};

/** Writes bytes as pairs of digits, as browsers and openssl show them. */
export const writeColons = (bytes: Uint8Array): string =>
  toHex(bytes, ":").toUpperCase();

/** Reads the names a certificate is valid for. */
const readAltNames = (node: DerNode): string[] =>
  readDer(node.content).map(({ tag, content }) => {
    const kind = tag & 0x1f;
    if (kind === 7) {
      const value = BigInt(`0x${toHex(content) || "0"}`);
      return writeAddress({ version: content.length === 4 ? 4 : 6, value });
    }
    if (kind === 4)
      return readName(readDer(content)[0])
        .map(([label, value]) => `${label}: ${value}`)
        .join(", ");
    return kind === 1 || kind === 2 || kind === 6
      ? new TextDecoder().decode(content)
      : "Other name";
  });

/** Describes a public key and says whether it is too short. */
const readKey = (node: DerNode): { key: string; weakKey: boolean } => {
  const [algorithm, bits] = readDer(node.content);
  const [type, parameter] = readDer(algorithm.content);
  const oid = readOid(type.content);
  if (oid.startsWith("1.2.840.113549.1.1.")) {
    const modulus = readDer(readDer(bits.content.slice(1))[0].content)[0]
      .content;
    const size = BigInt(`0x${toHex(modulus)}`).toString(2).length;
    return { key: `RSA, ${size} bits`, weakKey: size < 2048 };
  }
  if (oid === "1.2.840.10045.2.1") {
    // A curve can also be written out in full instead of by its number.
    const curve = parameter?.tag === 0x06 && readOid(parameter.content);
    return {
      key: `ECDSA, ${curve ? (CURVES[curve] ?? curve) : "with a curve of its own"}`,
      weakKey: false,
    };
  }
  return { key: SIGNATURES[oid] ?? oid, weakKey: false };
};

/** Reads the extensions of a certificate or request into the fields we show. */
const readExtensions = (
  node: DerNode | undefined,
): Pick<
  Certificate,
  | "names"
  | "isAuthority"
  | "keyUsage"
  | "purposes"
  | "subjectKeyId"
  | "authorityKeyId"
> => {
  const found = new Map(
    node
      ? readDer(node.content).flatMap((extension) => {
          const parts = readDer(extension.content);
          const oid = readOid(parts[0].content);
          // Private extensions may hold anything, so only the standard ones are read.
          return oid.startsWith("2.5.29.")
            ? [[oid, readDer(parts.at(-1)!.content)[0]] as const]
            : [];
        })
      : [],
  );
  const names = found.get("2.5.29.17");
  const basic = found.get("2.5.29.19");
  const usage = found.get("2.5.29.15");
  const purposes = found.get("2.5.29.37");
  const own = found.get("2.5.29.14");
  const parent = found.get("2.5.29.35");
  const parentId =
    parent && readDer(parent.content).find(({ tag }) => tag === 0x80);
  const flag = basic && readDer(basic.content)[0];
  return {
    names: names ? readAltNames(names) : [],
    isAuthority: flag?.tag === 1 && flag.content[0] !== 0,
    keyUsage: usage
      ? KEY_USAGE.filter(
          (_, index) =>
            (usage.content[1 + (index >> 3)] ?? 0) & (0x80 >> (index & 7)),
        )
      : [],
    purposes: purposes
      ? readDer(purposes.content).map(
          ({ content }) => PURPOSES[readOid(content)] ?? readOid(content),
        )
      : [],
    subjectKeyId: own ? toHex(own.content) : "",
    authorityKeyId: parentId ? toHex(parentId.content) : "",
  };
};

/** Reads one certificate from its bytes. */
const readCertificate = (bytes: Bytes): Certificate => {
  const [body, algorithm] = readDer(readDer(bytes)[0].content);
  const fields = readDer(body.content);
  const [serial, , issuer, dates, subject, key, ...rest] =
    fields[0].tag === 0xa0 ? fields.slice(1) : fields;
  const [notBefore, notAfter] = readDer(dates.content);
  const extensions = rest.find(({ tag }) => tag === 0xa3);
  const oid = readOid(readDer(algorithm.content)[0].content);
  // A zero in front only keeps the number positive.
  const digits =
    serial.content.length > 1 && !serial.content[0]
      ? serial.content.slice(1)
      : serial.content;
  return {
    kind: "certificate",
    subject: readName(subject),
    issuer: readName(issuer),
    subjectRaw: toHex(subject.raw),
    issuerRaw: toHex(issuer.raw),
    serial: writeColons(digits),
    notBefore: readDate(notBefore),
    notAfter: readDate(notAfter),
    ...readKey(key),
    signature: SIGNATURES[oid] ?? oid,
    ...readExtensions(extensions && readDer(extensions.content)[0]),
    bytes: readDer(bytes)[0].raw,
  };
};

/** Reads a signing request (CSR) from its bytes. */
const readRequest = (bytes: Bytes): Certificate => {
  const [body, algorithm] = readDer(readDer(bytes)[0].content);
  const [, subject, key, attributes] = readDer(body.content);
  const wanted =
    attributes &&
    readDer(attributes.content)
      .map(({ content }) => readDer(content))
      .find(([type]) => readOid(type.content) === "1.2.840.113549.1.9.14");
  const oid = readOid(readDer(algorithm.content)[0].content);
  return {
    kind: "request",
    subject: readName(subject),
    issuer: [],
    subjectRaw: toHex(subject.raw),
    issuerRaw: "",
    serial: "",
    notBefore: null,
    notAfter: null,
    ...readKey(key),
    signature: SIGNATURES[oid] ?? oid,
    ...readExtensions(wanted && readDer(wanted[1].content)[0]),
    bytes,
  };
};

/** Reads a file without a label, which holds a certificate or a request. */
const readUnlabelled = (bytes: Bytes): Certificate => {
  try {
    return readCertificate(bytes);
  } catch {
    return readRequest(bytes);
  }
};

/** Reads every certificate in a PEM text or a DER file. */
export const readCertificates = (
  input: string | Bytes,
): Result<{ certificates: Certificate[]; notes: string[] }> => {
  const notes: string[] = [];
  let blocks: { label: string; bytes: Bytes }[];
  if (typeof input === "string") {
    if (/BEGIN [A-Z ]*PRIVATE KEY/.test(input))
      notes.push(
        "There is a private key in this text. It isn't needed here and was ignored. Never send it to anybody together with the certificate.",
      );
    if (
      !/-----BEGIN (?:TRUSTED |X509 )?CERTIFICATE|-----BEGIN (?:NEW )?CERTIFICATE REQUEST/.test(
        input,
      )
    )
      return failure(
        /BEGIN PKCS7|BEGIN CMS/.test(input)
          ? "This is a PKCS #7 bundle. Convert it first: openssl pkcs7 -print_certs -in file.p7b"
          : "No certificate found. It starts with the line -----BEGIN CERTIFICATE-----.",
      );
    const pem = readPem(input);
    if (!pem.ok) return pem;
    blocks = pem.value.filter(({ label }) => /CERTIFICATE/.test(label));
  } else blocks = [{ label: "", bytes: input }];
  try {
    return success({
      certificates: blocks.map(({ label, bytes }) =>
        !label
          ? readUnlabelled(bytes)
          : label.endsWith("REQUEST")
            ? readRequest(bytes)
            : readCertificate(bytes),
      ),
      notes,
    });
  } catch {
    return failure(
      "This isn't a certificate that can be read, or part of it is missing. Files that end in .p12 or .pfx are locked with a password and can't be opened here.",
    );
  }
};

/** The name people know a certificate by. */
export const mainName = ({ subject, names }: Certificate): string =>
  subject.find(([label]) => label === "Common name")?.[1] ??
  names[0] ??
  subject.at(-1)?.[1] ??
  "Without a name";

/** Returns whether one certificate names another as the one that issued it. */
export const isIssuedBy = (child: Certificate, parent: Certificate): boolean =>
  child.issuerRaw === parent.subjectRaw &&
  (!child.authorityKeyId ||
    !parent.subjectKeyId ||
    child.authorityKeyId === parent.subjectKeyId);

/** Returns whether a certificate was issued by itself, as root certificates are. */
export const isSelfIssued = (item: Certificate): boolean =>
  item.kind === "certificate" && isIssuedBy(item, item);

/** Checks the order in which a server has to send its certificates. */
export const checkChain = (
  items: readonly Certificate[],
): { ok: boolean; text: string } | undefined => {
  if (items.length < 2 || items.some(({ kind }) => kind === "request"))
    return undefined;
  const gap = items.findIndex(
    (item, index) => index > 0 && !isIssuedBy(items[index - 1], item),
  );
  if (gap < 0)
    return isSelfIssued(items.at(-1)!)
      ? {
          ok: true,
          text: "The order is right. The last one is a root certificate, which a server doesn't need to send.",
        }
      : {
          ok: true,
          text: "The order is right: each certificate is followed by the one that issued it.",
        };
  const child = items[gap - 1];
  const parent = items.find(
    (item) => item !== child && isIssuedBy(child, item),
  );
  return {
    ok: false,
    text: parent
      ? `The order is wrong. After ${mainName(child)} must come its issuer, ${mainName(parent)}.`
      : `${mainName(child)} isn't followed by its issuer, ${child.issuer.find(([label]) => label === "Common name")?.[1] ?? "which is missing here"}.`,
  };
};

/** Returns whether a certificate is valid for a website or address; a star stands for exactly one part. */
export const coversHost = ({ names }: Certificate, input: string): boolean => {
  const text = input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/\.$/, "");
  const address = parseAddress(text.replace(/^\[|\]$/g, ""));
  if (address) return names.includes(writeAddress(address));
  const host = text.replace(/:\d+$/, "");
  return names.some((item) => {
    const name = item.toLowerCase();
    return (
      name === host ||
      (name.startsWith("*.") &&
        host.indexOf(".") > 0 &&
        host.slice(host.indexOf(".")) === name.slice(1))
    );
  });
};

const DAY = 86_400;

/** Says how long a certificate is still valid. */
export const describeValidity = (
  { notBefore, notAfter }: Certificate,
  now: number,
): { level: "good" | "soon" | "bad"; text: string } | undefined => {
  if (!notBefore || !notAfter) return undefined;
  const left = notAfter.getTime() / 1000 - now;
  const days = Math.floor(Math.abs(left) / DAY);
  /** Writes a number of days. */
  const count = (value: number) =>
    value === 1
      ? "1 day"
      : value
        ? `${value.toLocaleString("en-US")} days`
        : "less than a day";
  if (now < notBefore.getTime() / 1000)
    return { level: "bad", text: "Not valid yet" };
  if (left < 0) return { level: "bad", text: `Expired ${count(days)} ago` };
  return {
    level: left < 21 * DAY ? "soon" : "good",
    text: `Expires in ${count(days)}`,
  };
};

/** Computes a fingerprint with the browser's own hash functions. */
export const fingerprint = async (
  bytes: Bytes,
  name: "SHA-1" | "SHA-256",
): Promise<string> =>
  writeColons(
    new Uint8Array(await crypto.subtle.digest(name, concatBytes(bytes))),
  );
