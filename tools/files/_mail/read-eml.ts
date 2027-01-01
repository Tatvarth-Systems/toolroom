import PostalMime, { type Address, type Attachment } from "postal-mime";

import { Problem } from "../_kit/problems";
import type { Attached, Mail, Person } from "./types";

/** Lines that a real email begins with; a file without any of them is something else. */
const TYPICAL =
  /^(from|to|cc|date|subject|received|message-id|mime-version|content-type|return-path|delivered-to|reply-to|x-[\w-]+)[ \t]*:/im;

/** Names for parts that came without one, by their type. */
const NAMES: Readonly<Record<string, string>> = {
  "message/rfc822": "Message.eml",
  "text/calendar": "Invitation.ics",
  "text/html": "Text.html",
  "text/plain": "Text.txt",
  "text/rfc822-headers": "Headers.txt",
  "message/delivery-status": "Delivery status.txt",
  "application/pkcs7-signature": "smime.p7s",
  "application/pkcs7-mime": "smime.p7m",
  "application/pgp-signature": "signature.asc",
  "application/pgp-encrypted": "Version.txt",
};

/** Turns addresses into people; the members of a group are listed one by one. */
const toPeople = (addresses: readonly Address[] = []): Person[] =>
  addresses.flatMap((one): Person[] =>
    one.group
      ? one.group.length
        ? one.group.map(({ name, address }) => ({ name, address }))
        : [{ name: one.name, address: "" }]
      : [{ name: one.name, address: one.address }],
  );

/** Turns a part into a file. */
const toAttached = (
  { filename, mimeType, disposition, related, contentId, content }: Attachment,
  index: number,
): Attached => ({
  name:
    filename?.trim() ||
    (NAMES[mimeType] ??
      `Attachment ${index + 1}${/^image\/(png|gif|jpeg|webp)$/.test(mimeType) ? `.${mimeType.slice(6).replace("jpeg", "jpg")}` : ""}`),
  type: mimeType,
  file: new Blob([content as Uint8Array<ArrayBuffer>], { type: mimeType }),
  inline: Boolean(related) || (disposition === "inline" && Boolean(contentId)),
  contentId: contentId?.replace(/^<|>$/g, ""),
});

/** Finds where an email begins and ends in the files of Apple Mail, which put a length before it and settings after. */
const trimAppleMail = async (file: Blob): Promise<Blob> => {
  const start = await file.slice(0, 32).text();
  const match = /^\s*(\d+)[ \t]*\r?\n/.exec(start);
  if (!match) return file;
  return file.slice(match[0].length, match[0].length + Number(match[1]));
};

/** Reads an email file (RFC 5322). */
export const readEml = async (file: Blob, source: string): Promise<Mail> => {
  const plain = await trimAppleMail(file);
  const start = await plain.slice(0, 65_536).text();
  if (!TYPICAL.test(start.split(/\r?\n\r?\n/)[0]))
    throw new Problem(
      "This isn't an email file. It has none of the lines that every email begins with, such as From and Subject.",
    );
  const email = await PostalMime.parse(plain, { forceRfc822Attachments: true });
  const notes: string[] = [];
  const type =
    email.headers.find(({ key }) => key === "content-type")?.value ?? "";
  if (/application\/(x-)?pkcs7-mime/i.test(type) && !/signed-data/i.test(type))
    notes.push(
      "This message is encrypted. Only a mail program that has the recipient's certificate can open it.",
    );
  if (/application\/(x-)?pkcs7-mime/i.test(type) && /signed-data/i.test(type))
    notes.push(
      "The text of this message is packed inside its signature, the file smime.p7m. Outlook, Apple Mail or Thunderbird can show it.",
    );
  if (
    /multipart\/encrypted/i.test(type) ||
    /^-----BEGIN PGP MESSAGE-----/m.test(email.text ?? "")
  )
    notes.push(
      "This message is encrypted with PGP. Only the recipient's key can open it.",
    );
  const date = email.date ? Date.parse(email.date) : NaN;
  return {
    source,
    kind: "eml",
    subject: email.subject ?? "",
    from: toPeople(email.from ? [email.from] : [])[0],
    to: toPeople(email.to),
    cc: toPeople(email.cc),
    bcc: toPeople(email.bcc),
    replyTo: toPeople(email.replyTo),
    date: Number.isNaN(date) ? undefined : date,
    text: email.text?.trim() ? email.text : undefined,
    html: email.html?.trim() ? email.html : undefined,
    attachments: email.attachments.map(toAttached),
    headers: email.headers.map(({ originalKey, value }) => ({
      name: originalKey,
      value: value.trim(),
    })),
    details: [],
    notes,
  };
};
