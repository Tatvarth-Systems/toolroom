import { Problem } from "../_kit/problems";
import { openCompound, type Storage } from "./compound";
import { toFileName } from "./list";
import {
  fromFileTime,
  mailFromBags,
  pageOf,
  textOf,
  TYPE,
  type Bag,
  type Raw,
  type RawAttachment,
} from "./mapi";
import { readEml } from "./read-eml";
import type { Mail } from "./types";
import { writeEml } from "./write-eml";

const PROPERTIES = "__PROPERTIES_VERSION1.0";
const STREAM = /^__SUBSTG1\.0_([0-9A-F]{4})([0-9A-F]{4})$/i;
const MESSAGE = /^__SUBSTG1\.0_3701000D$/i;
/** Messages can lie in messages, but not forever. */
const DEEPEST = 10;

/** Reads the names that a file gives to numbers from 8000 on. */
const readNames = (root: Storage): Map<number, string> => {
  const names = new Map<number, string>();
  const folder = root.storages.find(({ name }) =>
    /^__nameid_version1\.0$/i.test(name),
  );
  const list = folder?.streams.get("__SUBSTG1.0_00030102")?.();
  if (!list) return names;
  const view = new DataView(list.buffer);
  for (let at = 0; at + 8 <= list.length; at += 8) {
    const isText = view.getUint16(at + 4, true) & 1;
    const index = view.getUint16(at + 6, true);
    if (!isText)
      names.set(
        0x8000 + index,
        view.getUint32(at, true).toString(16).padStart(4, "0"),
      );
  }
  return names;
};

/** Reads the properties of a message, a recipient or an attachment. */
const readBag = (
  { streams }: Storage,
  names: Map<number, string>,
  header: number,
): Bag => {
  const bag: Bag = new Map();
  /** Keeps a property under its number, or under its name if it has one. */
  const keep = (id: number, raw: Raw) => bag.set(names.get(id) ?? id, raw);
  const list = streams.get(PROPERTIES)?.();
  if (list) {
    const view = new DataView(list.buffer);
    for (let at = header; at + 16 <= list.length; at += 16) {
      const type = view.getUint16(at, true);
      const id = view.getUint16(at + 2, true);
      if (type === TYPE.long)
        keep(id, { type, value: view.getInt32(at + 8, true) });
      else if (type === TYPE.short || type === TYPE.bool)
        keep(id, { type, value: view.getUint16(at + 8, true) });
      else if (type === TYPE.time)
        keep(id, {
          type,
          value: fromFileTime(
            view.getUint32(at + 8, true),
            view.getUint32(at + 12, true),
          ),
        });
    }
  }
  for (const [name, read] of streams) {
    const match = STREAM.exec(name);
    if (!match) continue;
    const type = parseInt(match[2], 16);
    if (type === TYPE.text || type === TYPE.text8 || type === TYPE.binary)
      keep(parseInt(match[1], 16), { type, value: read() });
  }
  return bag;
};

/** Tells whether Outlook keeps the message as a signed package. */
const isSigned = (messageClass: string): boolean =>
  /smime\.multipartsigned$/i.test(messageClass);

/** Takes text and attachments out of the package that a signed message is kept in. */
const unwrapSigned = async (mail: Mail): Promise<Mail> => {
  const [whole, ...others] = mail.attachments;
  if (!whole || others.length) return mail;
  const inner = await readEml(whole.file, "").catch(() => undefined);
  if (!inner) return mail;
  return {
    ...mail,
    text: mail.text ?? inner.text,
    html: mail.html ?? inner.html,
    attachments: inner.attachments,
  };
};

/** Reads a message in its folder, and the messages in it. */
const readMessage = async (
  storage: Storage,
  names: Map<number, string>,
  source: string,
  depth: number,
): Promise<Mail> => {
  const bag = readBag(storage, names, depth ? 24 : 32);
  const page = pageOf(bag);
  /** Finds the folders whose names begin in some way. */
  const folders = (start: string) =>
    storage.storages.filter(({ name }) => name.toLowerCase().startsWith(start));
  const attachments: RawAttachment[] = [];
  for (const folder of folders("__attach_version1.0_")) {
    const own = readBag(folder, names, 8);
    const inner = folder.storages.find(({ name }) => MESSAGE.test(name));
    const isMessage = inner?.streams.has(PROPERTIES);
    if (inner && isMessage && depth < DEEPEST) {
      const mail = await readMessage(inner, names, "", depth + 1);
      attachments.push({
        bag: own,
        message: {
          name: `${toFileName(mail.subject || "Message").slice(0, 100)}.eml`,
          file: await writeEml(mail),
        },
      });
    } else attachments.push({ bag: own, object: Boolean(inner) });
  }
  const mail = mailFromBags({
    source,
    kind: "msg",
    bag,
    page,
    recipients: folders("__recip_version1.0_").map((folder) =>
      readBag(folder, names, 8),
    ),
    attachments,
  });
  return isSigned(textOf(bag, 0x001a, page)) ? unwrapSigned(mail) : mail;
};

/** Reads an Outlook message file (MS-OXMSG). */
export const readMsg = async (
  bytes: Uint8Array<ArrayBuffer>,
  source: string,
): Promise<Mail> => {
  const root = openCompound(bytes);
  const isMessage =
    root.streams.has(PROPERTIES) ||
    [...root.streams.keys()].some((name) => STREAM.test(name));
  if (!isMessage)
    throw new Problem(
      "This isn't an Outlook message. It may be an old Word, Excel or PowerPoint file with the wrong ending.",
    );
  return readMessage(root, readNames(root), source, 0);
};
