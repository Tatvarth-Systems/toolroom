import { decodeText, pageOfLocale } from "./codepages";
import { readRtf, unpackRtf } from "./rtf";
import type { Attached, Mail, Person } from "./types";

/** Types of Outlook properties that are read here. */
export const TYPE = {
  short: 0x0002,
  long: 0x0003,
  bool: 0x000b,
  object: 0x000d,
  text8: 0x001e,
  text: 0x001f,
  time: 0x0040,
  binary: 0x0102,
} as const;

/** A property as it is stored. Numbers and times are ready, everything else is bytes. */
export type Raw = { type: number; value: number | Uint8Array };
/** Properties by their number. Those with a name of their own are kept under that, e.g. "820d". */
export type Bag = Map<number | string, Raw>;

/** Properties by what they mean (MS-OXPROPS). */
const ID = {
  messageClass: 0x001a,
  importance: 0x0017,
  subject: 0x0037,
  sent: 0x0039,
  forName: 0x0042,
  forKind: 0x0064,
  forAddress: 0x0065,
  headers: 0x007d,
  recipientKind: 0x0c15,
  senderName: 0x0c1a,
  senderKind: 0x0c1e,
  senderAddress: 0x0c1f,
  received: 0x0e06,
  body: 0x1000,
  rtf: 0x1009,
  html: 0x1013,
  messageId: 0x1035,
  displayName: 0x3001,
  addressKind: 0x3002,
  address: 0x3003,
  data: 0x3701,
  fileEnding: 0x3703,
  shortName: 0x3704,
  longName: 0x3707,
  mime: 0x370e,
  contentId: 0x3712,
  attachMethod: 0x3705,
  smtp: 0x39fe,
  internetPage: 0x3fde,
  locale: 0x3ff1,
  messagePage: 0x3ffd,
  hidden: 0x7ffe,
  senderSmtp: 0x5d01,
  forSmtp: 0x5d02,
} as const;

/** What a contact card holds. */
const CONTACT: readonly (readonly [number | string, string])[] = [
  [0x3001, "Name"],
  [0x3a16, "Company"],
  [0x3a17, "Job title"],
  ["8083", "Email"],
  ["8093", "Email 2"],
  [0x3a1c, "Mobile"],
  [0x3a08, "Phone at work"],
  [0x3a09, "Phone at home"],
  ["801b", "Address at work"],
  [0x3a15, "Address"],
];

/** Gives the number of seconds since 1970 in milliseconds from the time of Windows, in steps of 100 ns since 1601. */
export const fromFileTime = (low: number, high: number): number =>
  (high * 4294967296 + low) / 10000 - 11644473600000;

/** Reads a number. */
export const numberOf = (bag: Bag, id: number | string): number | undefined => {
  const value = bag.get(id)?.value;
  return typeof value === "number" ? value : undefined;
};

/** Finds the code page of texts that aren't Unicode. */
export const pageOf = (bag: Bag): number => {
  const pages = [numberOf(bag, ID.messagePage), numberOf(bag, ID.internetPage)];
  // UTF-8 is always tried first, so knowing that a file claims it doesn't help.
  const page = pages.find((one) => one && ![1200, 20127, 65001].includes(one));
  const locale = numberOf(bag, ID.locale);
  return page ?? (locale ? pageOfLocale(locale) : 1252);
};

/** Reads a text. */
export const textOf = (bag: Bag, id: number | string, page: number): string => {
  const raw = bag.get(id);
  if (!raw || typeof raw.value === "number") return "";
  const text =
    raw.type === TYPE.text
      ? new TextDecoder("utf-16le").decode(raw.value)
      : decodeText(raw.value, page);
  const end = text.indexOf("\0");
  return end < 0 ? text : text.slice(0, end);
};

/** Reads bytes. */
export const bytesOf = (bag: Bag, id: number): Uint8Array | undefined => {
  const value = bag.get(id)?.value;
  return value instanceof Uint8Array ? value : undefined;
};

/** Takes the kind off an address, and drops addresses that only mean something inside a company. */
const cleanAddress = (address: string): string => {
  const plain = address.replace(/^(smtp|mailto):/i, "").trim();
  return /^\/o=/i.test(plain) || !plain.includes("@") ? "" : plain;
};

/** Puts a person together from a name and the first address that works outside. */
const person = (name: string, ...addresses: string[]): Person | undefined => {
  const address = addresses.map(cleanAddress).find(Boolean) ?? "";
  // Names often come in quotes, or only repeat the address.
  const plain = name.replace(/^['"]+|['"]+$/g, "").trim();
  if (!plain && !address) return undefined;
  return {
    name: plain.toLowerCase() === address.toLowerCase() ? "" : plain,
    address,
  };
};

/** Splits the internet headers of a message into lines, putting folded ones together. */
export const splitHeaders = (
  text: string,
): { name: string; value: string }[] => {
  const headers: { name: string; value: string }[] = [];
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (/^[ \t]/.test(line) && headers.length)
      headers.at(-1)!.value += ` ${line.trim()}`;
    else {
      const match = /^([!-9;-~]+)[ \t]*:\s*(.*)$/.exec(line);
      if (match) headers.push({ name: match[1], value: match[2] });
    }
  }
  return headers;
};

/** Takes what the message properties lack from the internet headers. */
const fillFromHeaders = (mail: Mail): Mail => {
  /** Finds a header. */
  const find = (wanted: string) =>
    mail.headers.find(({ name }) => name.toLowerCase() === wanted)?.value;
  const date = Date.parse(find("date") ?? "");
  const address = /<([^<>\s]+@[^<>\s]+)>\s*$/.exec(find("from") ?? "")?.[1];
  return {
    ...mail,
    date: mail.date ?? (Number.isNaN(date) ? undefined : date),
    from:
      address && !mail.from?.address
        ? { name: mail.from?.name ?? "", address }
        : mail.from,
  };
};

/** Reads the formatted text of a message. */
const readHtml = (bag: Bag, page: number): string | undefined => {
  const raw = bag.get(ID.html);
  if (!raw || typeof raw.value === "number") return undefined;
  if (raw.type !== TYPE.binary) return textOf(bag, ID.html, page) || undefined;
  if (!raw.value.length) return undefined;
  const named = /charset\s*=\s*["']?([\w-]+)/i.exec(
    new TextDecoder("latin1").decode(raw.value.subarray(0, 4096)),
  )?.[1];
  const internet = numberOf(bag, ID.internetPage);
  if (internet)
    return decodeText(raw.value, internet === 65001 ? page : internet);
  try {
    if (named) return new TextDecoder(named).decode(raw.value);
  } catch {
    // An unknown name is ignored.
  }
  return decodeText(raw.value, page);
};

/** Writes a time for a list. */
const timeText = (time: number): string =>
  new Date(time).toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
  });

/** Collects what meetings, contacts and unusual messages tell beyond their text. */
const readDetails = (
  bag: Bag,
  page: number,
  messageClass: string,
): Mail["details"] => {
  const details: Mail["details"] = [];
  /** Adds a line if there is something to say. */
  const add = (label: string, value: string | undefined) => {
    if (value?.trim()) details.push({ label, value: value.trim() });
  };
  if (/^ipm\.(appointment|schedule)/i.test(messageClass)) {
    const start = numberOf(bag, "820d");
    const end = numberOf(bag, "820e");
    add("Starts", start === undefined ? undefined : timeText(start));
    add("Ends", end === undefined ? undefined : timeText(end));
    add("Place", textOf(bag, "8208", page));
  }
  if (/^ipm\.contact/i.test(messageClass))
    for (const [id, label] of CONTACT) add(label, textOf(bag, id, page));
  if (/^ipm\.task/i.test(messageClass)) {
    const due = numberOf(bag, "8105");
    // A day without a time zone, so it is shown as it is written.
    add(
      "Due",
      due === undefined
        ? undefined
        : new Date(due).toLocaleDateString("en-GB", {
            dateStyle: "full",
            timeZone: "UTC",
          }),
    );
  }
  const importance = numberOf(bag, ID.importance);
  if (importance === 2) add("Importance", "High");
  if (importance === 0) add("Importance", "Low");
  return details;
};

/** An attachment before its data is looked at. */
export type RawAttachment = {
  bag: Bag;
  /** A message in the message, already turned into an email file. */
  message?: { name: string; file: Blob };
  /** Whether it is an object of another program, such as a piece of a spreadsheet. */
  object?: boolean;
};

/** Reads the attachments, and says which ones can't be taken out. */
const readAttachments = (
  attachments: readonly RawAttachment[],
  page: number,
  notes: string[],
): Attached[] =>
  attachments.flatMap(({ bag, message, object }, index): Attached[] => {
    const name =
      textOf(bag, ID.longName, page) ||
      textOf(bag, ID.displayName, page) ||
      textOf(bag, ID.shortName, page);
    if (message)
      return [
        {
          name: message.name,
          type: "message/rfc822",
          file: message.file,
          inline: false,
        },
      ];
    const data = bytesOf(bag, ID.data);
    const method = numberOf(bag, ID.attachMethod);
    if (!data || object) {
      notes.push(
        method === 2 || method === 3 || method === 4 || method === 7
          ? `“${name || `Attachment ${index + 1}`}” is only a link to a file somewhere else, so it isn't in here.`
          : `“${name || `Attachment ${index + 1}`}” is an object of another program that only Outlook can take out.`,
      );
      return [];
    }
    const ending = textOf(bag, ID.fileEnding, page);
    const contentId = textOf(bag, ID.contentId, page).replace(/^<|>$/g, "");
    const type = textOf(bag, ID.mime, page).toLowerCase();
    return [
      {
        name: name || `Attachment ${index + 1}${ending}`,
        type,
        file: new Blob([Uint8Array.from(data)], { type }),
        inline: numberOf(bag, ID.hidden) === 1,
        contentId: contentId || undefined,
      },
    ];
  });

/** Puts an email together from the properties of Outlook. */
export const mailFromBags = ({
  source,
  kind,
  bag,
  recipients,
  attachments,
  page = pageOf(bag),
}: {
  source: string;
  kind: "msg" | "tnef";
  bag: Bag;
  recipients: readonly Bag[];
  attachments: readonly RawAttachment[];
  page?: number;
}): Mail => {
  const notes: string[] = [];
  const messageClass = textOf(bag, ID.messageClass, page);
  const headers = splitHeaders(textOf(bag, ID.headers, page));

  const people: Record<"to" | "cc" | "bcc", Person[]> = {
    to: [],
    cc: [],
    bcc: [],
  };
  for (const recipient of recipients) {
    const found = person(
      textOf(recipient, ID.displayName, page),
      textOf(recipient, ID.smtp, page),
      textOf(recipient, ID.address, page),
    );
    const place = numberOf(recipient, ID.recipientKind) ?? 1;
    // The higher bits only say how far sending got.
    if (found)
      people[
        (place & 15) === 2 ? "cc" : (place & 15) === 3 ? "bcc" : "to"
      ].push(found);
  }

  let html = readHtml(bag, page);
  let text = textOf(bag, ID.body, page) || undefined;
  const packed = bytesOf(bag, ID.rtf);
  if (packed && (!html || !text)) {
    const read = readRtf(unpackRtf(packed));
    html ||= read.html;
    text ||= read.text;
  }
  if (/^ipm\.note\.smime($|\.(?!multipart))/i.test(messageClass))
    notes.push(
      "This message is encrypted, or packed inside its signature. Only a mail program such as Outlook can open it, and for an encrypted one it needs the recipient's certificate.",
    );

  return fillFromHeaders({
    source,
    kind,
    subject: textOf(bag, ID.subject, page)
      // Outlook marks where "Re:" ends with two hidden characters.
      .replace(/^\u0001[^]/, "")
      .trim(),
    from:
      person(
        textOf(bag, ID.forName, page),
        textOf(bag, ID.forSmtp, page),
        textOf(bag, ID.forAddress, page),
      ) ??
      person(
        textOf(bag, ID.senderName, page),
        textOf(bag, ID.senderSmtp, page),
        textOf(bag, ID.senderAddress, page),
      ),
    ...people,
    replyTo: [],
    date: numberOf(bag, ID.sent) ?? numberOf(bag, ID.received),
    text,
    html,
    attachments: readAttachments(attachments, page, notes),
    headers,
    details: readDetails(bag, page, messageClass),
    notes,
  });
};
