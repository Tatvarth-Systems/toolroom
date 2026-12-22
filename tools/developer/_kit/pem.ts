import { concatBytes, fromBase64, toBase64, type Bytes } from "./bytes";
import { failure, success, type Result } from "./result";

export type PemBlock = { label: string; bytes: Bytes };

/** One DER element: its tag, its content, and the full encoding including the header. */
export type DerNode = { tag: number; content: Bytes; raw: Bytes };

/** Finds every -----BEGIN …----- block in some text and decodes it. */
export const readPem = (text: string): Result<PemBlock[]> => {
  const blocks: PemBlock[] = [];
  // Keys copied from .env or JSON files often have \n written out.
  const source = text.replaceAll("\\r", "").replaceAll("\\n", "\n");
  for (const [, label, body] of source.matchAll(
    /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g,
  )) {
    const decoded = fromBase64(body.replace(/^[A-Za-z-]+:.*$/gm, ""));
    if (!decoded.ok)
      return failure(`The ${label} block is damaged: ${decoded.error}`);
    blocks.push({ label, bytes: decoded.value });
  }
  return blocks.length
    ? success(blocks)
    : failure(
        "No key found. A PEM key starts with a line such as -----BEGIN PUBLIC KEY----- and ends with a matching END line.",
      );
};

/** Writes bytes as a PEM block with 64-character lines. */
export const writePem = (label: string, bytes: Uint8Array): string =>
  `-----BEGIN ${label}-----\n${toBase64(bytes).replace(/(.{64})(?=.)/g, "$1\n")}\n-----END ${label}-----\n`;

/** Encodes one DER element from its tag and content. */
export const writeDer = (tag: number, ...content: Uint8Array[]): Bytes => {
  const body = concatBytes(...content);
  const length: number[] = [];
  if (body.length < 128) length.push(body.length);
  else {
    for (let rest = body.length; rest; rest = Math.floor(rest / 256))
      length.unshift(rest % 256);
    length.unshift(0x80 | length.length);
  }
  return concatBytes(new Uint8Array([tag, ...length]), body);
};

/** Reads the run of DER elements in some bytes; throws when a length doesn't fit. */
export const readDer = (bytes: Bytes): DerNode[] => {
  const nodes: DerNode[] = [];
  let i = 0;
  while (i < bytes.length) {
    const start = i;
    const tag = bytes[i++];
    let length = bytes[i++];
    if (length === undefined) throw new Error("DER data ends early");
    if (length & 0x80) {
      const count = length & 0x7f;
      if (!count || count > 4) throw new Error("Unsupported DER length");
      length = 0;
      for (let n = 0; n < count; n++) length = length * 256 + (bytes[i++] ?? 0);
    }
    if (i + length > bytes.length) throw new Error("DER data ends early");
    nodes.push({
      tag,
      content: bytes.slice(i, i + length),
      raw: bytes.slice(start, i + length),
    });
    i += length;
  }
  return nodes;
};

/** Pulls the public key (SubjectPublicKeyInfo) out of an X.509 certificate. */
export const certificatePublicKey = (certificate: Bytes): Bytes => {
  const fields = readDer(readDer(readDer(certificate)[0].content)[0].content);
  // The version field ([0]) is optional, and shifts everything after it.
  return fields[fields[0].tag === 0xa0 ? 6 : 5].raw;
};
