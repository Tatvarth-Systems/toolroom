import { Problem } from "../_kit/problems";
import { toFileName } from "./list";
import {
  fromFileTime,
  mailFromBags,
  numberOf,
  TYPE,
  type Bag,
  type RawAttachment,
} from "./mapi";
import type { Mail } from "./types";
import { writeEml } from "./write-eml";

const SIGNATURE = 0x223e9f78;
const DEEPEST = 10;
/** Marks a message among embedded objects: {00020307-0000-0000-C000-000000000046}. */
const MESSAGE_OBJECT = [0x07, 0x03, 0x02, 0x00];

/** Attributes of a winmail.dat by what they mean (MS-OXTNEF). */
const ATTRIBUTE = {
  subject: 0x8004,
  messageClass: 0x8008,
  body: 0x800c,
  sent: 0x8005,
  from: 0x8000,
  page: 0x9007,
  message: 0x9003,
  recipients: 0x9004,
  newAttachment: 0x9002,
  title: 0x8010,
  data: 0x800f,
  attachment: 0x9005,
} as const;

/** Tells whether data begins like a winmail.dat. */
export const isTnef = (bytes: Uint8Array): boolean =>
  bytes.length > 6 &&
  new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true) === SIGNATURE;

/** Reads a list of properties and tells where it ends. */
const readBag = (
  bytes: Uint8Array,
  start = 0,
): { bag: Bag; end: number; object?: Uint8Array } => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const bag: Bag = new Map();
  let object: Uint8Array | undefined;
  let at = start;
  /** Reads a number and moves on. */
  const next = () => {
    const value = view.getUint32(at, true);
    at += 4;
    return value;
  };
  /** Reads data with its length before it, filled up to four bytes. */
  const block = () => {
    const length = next();
    if (at + length > bytes.length) throw new RangeError("cut off");
    const data = bytes.subarray(at, at + length);
    at += (length + 3) & ~3;
    return data;
  };
  try {
    const count = next();
    for (let i = 0; i < count; i += 1) {
      const type = view.getUint16(at, true);
      const id = view.getUint16(at + 2, true);
      at += 4;
      let key: number | string = id;
      if (id >= 0x8000) {
        at += 16;
        if (next()) block();
        else key = next().toString(16).padStart(4, "0");
      }
      const plain = type & 0xfff;
      const many = (type & 0x1000) !== 0;
      const isBlock = [
        TYPE.text8,
        TYPE.text,
        TYPE.binary,
        TYPE.object,
      ].includes(plain as 0x1e);
      const values = many || isBlock ? next() : 1;
      for (let k = 0; k < values; k += 1) {
        if (isBlock) {
          const value = block();
          if (k) continue;
          if (plain === TYPE.object) object = value;
          bag.set(key, { type: plain, value });
          continue;
        }
        const size =
          plain === 0x48 ? 16 : [5, 6, 7, 0x14, 0x40].includes(plain) ? 8 : 4;
        if (at + size > bytes.length) throw new RangeError("cut off");
        if (!k && plain === TYPE.time)
          bag.set(key, {
            type: plain,
            value: fromFileTime(
              view.getUint32(at, true),
              view.getUint32(at + 4, true),
            ),
          });
        else if (!k && size === 4)
          bag.set(key, {
            type: plain,
            value:
              plain === TYPE.long
                ? view.getInt32(at, true)
                : view.getUint16(at, true),
          });
        at += size;
      }
    }
  } catch (problem) {
    // What was read before the damage is still good.
    if (!(problem instanceof RangeError)) throw problem;
    at = bytes.length;
  }
  return { bag, end: at, object };
};

/** Reads the old kind of date: year, month, day, hour, minute, second. */
const readDate = (data: Uint8Array): number | undefined => {
  if (data.length < 12) return undefined;
  const view = new DataView(data.buffer, data.byteOffset);
  const [year, month, day, hour, minute, second] = [0, 2, 4, 6, 8, 10].map(
    (at) => view.getUint16(at, true),
  );
  return Date.UTC(year, month - 1, day, hour, minute, second);
};

/** Turns an embedded message into an email file, or gives nothing for objects of other programs. */
const readEmbedded = async (
  object: Uint8Array,
  depth: number,
): Promise<RawAttachment["message"]> => {
  const inner = object.subarray(16);
  if (
    depth >= DEEPEST ||
    !MESSAGE_OBJECT.every((byte, index) => object[index] === byte) ||
    !isTnef(inner)
  )
    return undefined;
  const mail = await readTnef(inner, "", depth + 1);
  return {
    name: `${toFileName(mail.subject || "Message").slice(0, 100)}.eml`,
    file: await writeEml(mail),
  };
};

/** Reads a winmail.dat, the package that Outlook puts attachments in. */
export const readTnef = async (
  bytes: Uint8Array,
  source: string,
  depth = 0,
): Promise<Mail> => {
  if (!isTnef(bytes))
    throw new Problem(
      "This isn't a winmail.dat from Outlook, or it is damaged. Save it from the email again.",
    );
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  let bag: Bag = new Map();
  const old: Bag = new Map();
  const recipients: Bag[] = [];
  const attachments: RawAttachment[] = [];
  let page: number | undefined;
  let cut = false;

  let at = 6;
  while (at + 9 <= bytes.length) {
    const name = view.getUint16(at + 1, true);
    const length = view.getUint32(at + 5, true);
    const start = at + 9;
    const data = bytes.subarray(start, start + length);
    cut ||= data.length < length;
    at = start + length + 2;
    const current = attachments.at(-1);
    /** Makes a property of an old attribute. */
    const plain = (type: number) => ({ type, value: data });
    if (name === ATTRIBUTE.page && length >= 4)
      page = new DataView(data.buffer, data.byteOffset).getUint32(0, true);
    else if (name === ATTRIBUTE.message) bag = readBag(data).bag;
    else if (name === ATTRIBUTE.subject) old.set(0x37, plain(TYPE.text8));
    else if (name === ATTRIBUTE.body) old.set(0x1000, plain(TYPE.text8));
    else if (name === ATTRIBUTE.messageClass) old.set(0x1a, plain(TYPE.text8));
    else if (name === ATTRIBUTE.sent) {
      const value = readDate(data);
      if (value !== undefined) old.set(0x39, { type: TYPE.time, value });
    } else if (name === ATTRIBUTE.recipients && data.length >= 4) {
      let place = 4;
      const rows = new DataView(data.buffer, data.byteOffset).getUint32(
        0,
        true,
      );
      for (let row = 0; row < rows && place < data.length; row += 1) {
        const read = readBag(data, place);
        recipients.push(read.bag);
        place = read.end;
      }
    } else if (name === ATTRIBUTE.newAttachment)
      attachments.push({ bag: new Map() });
    else if (current && name === ATTRIBUTE.title)
      current.bag.set(0x3704, plain(TYPE.text8));
    else if (current && name === ATTRIBUTE.data)
      current.bag.set(0x3701, plain(TYPE.binary));
    else if (current && name === ATTRIBUTE.attachment) {
      const read = readBag(data);
      const method = numberOf(read.bag, 0x3705);
      for (const [id, raw] of read.bag)
        if (id !== 0x3701 || raw.type === TYPE.binary) current.bag.set(id, raw);
      if (read.object) {
        current.message = await readEmbedded(read.object, depth);
        current.object = !current.message && method === 6;
      }
    }
  }
  for (const [id, raw] of old) if (!bag.has(id)) bag.set(id, raw);
  const mail = mailFromBags({
    source,
    kind: "tnef",
    bag,
    recipients,
    attachments,
    page: page && page !== 1200 ? page : undefined,
  });
  if (cut)
    mail.notes.push(
      "This file is cut off, so the last attachment may be damaged. Save it from the email again.",
    );
  return mail;
};
