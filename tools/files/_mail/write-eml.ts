import type { Attached, Mail, Person } from "./types";

const LINE = "\r\n";

/** Writes bytes as Base64. */
const toBase64 = (bytes: Uint8Array): string => {
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
};

/** Writes text in a header. Anything but plain letters becomes encoded words, which must stay short. */
const encodeWords = (text: string): string => {
  const plain = text.replace(/[\r\n\0]+/g, " ");
  if (/^[\x20-\x7e]*$/.test(plain) && !plain.includes("=?")) return plain;
  const words: string[] = [];
  let part = "";
  let size = 0;
  for (const sign of plain) {
    const bytes = new TextEncoder().encode(sign).length;
    if (size + bytes > 42) {
      words.push(part);
      part = "";
      size = 0;
    }
    part += sign;
    size += bytes;
  }
  words.push(part);
  return words
    .map((word) => `=?UTF-8?B?${toBase64(new TextEncoder().encode(word))}?=`)
    .join(`${LINE} `);
};

/** Writes people for a header. */
const people = (list: readonly Person[]): string =>
  list
    .map(({ name, address }) => {
      const plain = address.replace(/[\s<>,;]/g, "");
      if (!name) return plain;
      const shown = /^[\x20-\x7e]*$/.test(name)
        ? `"${name.replace(/["\\]/g, "\\$&")}"`
        : encodeWords(name);
      // Without an address, a group without members is the correct form.
      return plain ? `${shown} <${plain}>` : `${shown}:;`;
    })
    .join(`,${LINE} `);

/** Writes a date for a header. */
const dateLine = (time: number): string =>
  new Date(time).toUTCString().replace("GMT", "+0000");

/** Writes a file name in the way that keeps every letter. */
const fileName = (name: string): string => {
  const plain = name.replace(/[\r\n\0]+/g, " ");
  if (/^[\x20-\x7e]*$/.test(plain))
    return `filename="${plain.replace(/["\\]/g, "\\$&")}"`;
  const encoded = encodeURIComponent(plain).replace(
    /['()*!]/g,
    (sign) => `%${sign.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `filename*=UTF-8''${encoded}`;
};

/** Writes bytes as lines of Base64, a piece at a time so that large files fit in memory. */
const base64Lines = async (file: Blob): Promise<BlobPart[]> => {
  const parts: BlobPart[] = [];
  const piece = 57 * 16_384;
  for (let at = 0; at < file.size; at += piece) {
    const bytes = new Uint8Array(
      await file.slice(at, at + piece).arrayBuffer(),
    );
    parts.push(
      new Blob([toBase64(bytes).replace(/.{76}/g, `$&${LINE}`), LINE]),
    );
  }
  return parts;
};

type Part = { head: string[]; body: BlobPart[] };

/** Makes a part with text. */
const textPart = async (type: string, text: string): Promise<Part> => ({
  head: [
    `Content-Type: ${type}; charset=utf-8`,
    "Content-Transfer-Encoding: base64",
  ],
  body: await base64Lines(new Blob([text])),
});

/** Makes a part with a file. */
const filePart = async ({
  name,
  type,
  file,
  inline,
  contentId,
}: Attached): Promise<Part> => {
  const isMail = type === "message/rfc822";
  const known = /^[\w.+-]+\/[\w.+-]+$/.test(type);
  return {
    head: [
      `Content-Type: ${known ? type : "application/octet-stream"}`,
      // An email in an email must not be encoded. The ones made here hold only plain characters.
      `Content-Transfer-Encoding: ${isMail ? "7bit" : "base64"}`,
      `Content-Disposition: ${inline ? "inline" : "attachment"};${LINE} ${fileName(name)}`,
      ...(contentId
        ? [`Content-ID: <${contentId.replace(/[\s<>]/g, "")}>`]
        : []),
    ],
    body: isMail ? [file, LINE] : await base64Lines(file),
  };
};

let counter = 0;

/** Puts parts together. A single one needs no wrapping. */
const join = (kind: string, parts: readonly Part[]): Part => {
  if (parts.length === 1) return parts[0];
  counter += 1;
  // "=_" can't occur in Base64, so the mark never appears in the content.
  const mark = `=_ToolRoom_${counter}_${kind}`;
  return {
    head: [`Content-Type: multipart/${kind};${LINE} boundary="${mark}"`],
    body: [
      ...parts.flatMap(({ head, body }) => [
        `--${mark}${LINE}${head.join(LINE)}${LINE}${LINE}`,
        ...body,
      ]),
      `--${mark}--${LINE}`,
    ],
  };
};

/** Writes an email as an .eml file, which nearly every mail program opens. */
export const writeEml = async (mail: Mail): Promise<Blob> => {
  const { html, text = "" } = mail;
  const texts: Part[] = [];
  if (text || !html) texts.push(await textPart("text/plain", text));
  if (html) texts.push(await textPart("text/html", html));
  /** Tells whether the text shows a file, such as a picture. */
  const isShown = ({ contentId }: Attached) =>
    Boolean(contentId && html?.includes(`cid:${contentId}`));
  const shown = await Promise.all(
    mail.attachments
      .filter(isShown)
      .map((one) => filePart({ ...one, inline: true })),
  );
  const rest = await Promise.all(
    mail.attachments.filter((one) => !isShown(one)).map(filePart),
  );
  const body = join("mixed", [
    join("related", [join("alternative", texts), ...shown]),
    ...rest,
  ]);

  const messageId = mail.headers
    .find(({ name }) => /^message-id$/i.test(name))
    ?.value.trim();
  /** Writes a line with people, or nothing. */
  const line = (name: string, list: readonly Person[]) =>
    list.length ? [`${name}: ${people(list)}`] : [];
  const head = [
    ...line("From", mail.from ? [mail.from] : []),
    ...line("To", mail.to),
    ...line("Cc", mail.cc),
    ...line("Bcc", mail.bcc),
    ...line("Reply-To", mail.replyTo),
    `Subject: ${encodeWords(mail.subject)}`,
    ...(mail.date === undefined || Number.isNaN(mail.date)
      ? []
      : [`Date: ${dateLine(mail.date)}`]),
    ...(messageId && /^<[\x21-\x7e]+>$/.test(messageId)
      ? [`Message-ID: ${messageId}`]
      : []),
    "MIME-Version: 1.0",
    ...body.head,
  ];
  return new Blob([head.join(LINE), LINE, LINE, ...body.body], {
    type: "message/rfc822",
  });
};
