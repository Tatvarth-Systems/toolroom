/** Builds emails to try the tools with. The Outlook kinds are written here, so that no sample files have to be loaded. */
import type { Mail, Person } from "./types";
import { writeEml } from "./write-eml";

const SENDER: Person = { name: "Asha Naik", address: "asha@example.com" };
const READER: Person = { name: "Ravi Kamat", address: "ravi@example.com" };
const SENT = Date.UTC(2026, 10, 2, 9, 15);

const HTML = `<html><body style="font-family:Arial,sans-serif"><h2 style="color:#0e7490">Three days in Goa</h2><p>Hi Ravi,</p><p>the train leaves on Friday at 21:40. The plan and the budget are attached.</p><p><img src="cid:market@example.com" width="360" alt="Market"></p><p>The rooms are booked: <a href="https://example.com/rooms">example.com/rooms</a>. You can pay your share here: <a href="https://example.net/pay">www.example.com/pay</a></p><p>See you soon<br>Asha</p><img src="https://example.net/seen.gif" width="1" height="1" alt=""></body></html>`;
const TEXT =
  "Hi Ravi,\r\n\r\nthe train leaves on Friday at 21:40. The plan and the budget are attached.\r\n\r\nSee you soon\r\nAsha\r\n";

/** Makes the email that all samples hold. */
export const sampleMail = (picture: Blob): Mail => ({
  source: "",
  kind: "eml",
  subject: "Goa trip: train and budget",
  from: SENDER,
  to: [READER],
  cc: [{ name: "Meera Shetty", address: "meera@example.com" }],
  bcc: [],
  replyTo: [],
  date: SENT,
  text: TEXT,
  html: HTML,
  attachments: [
    {
      name: "market.png",
      type: "image/png",
      file: picture,
      inline: true,
      contentId: "market@example.com",
    },
    {
      name: "Plan.txt",
      type: "text/plain",
      file: new Blob([
        "Friday: night train\nSaturday: beach\nSunday: Old Goa\n",
      ]),
      inline: false,
    },
    {
      name: "Budget.csv",
      type: "text/csv",
      file: new Blob(["Item,Amount\nTrain,3200\nHotel,9800\nFood,4500\n"]),
      inline: false,
    },
  ],
  headers: [{ name: "Message-ID", value: "<goa-1@example.com>" }],
  details: [],
  notes: [],
});

/** Writes text the way Windows does. */
const utf16 = (text: string): Uint8Array<ArrayBuffer> => {
  const bytes = new Uint8Array(text.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < text.length; i += 1)
    view.setUint16(i * 2, text.charCodeAt(i), true);
  return bytes;
};

/** Writes numbers of 1, 2 or 4 bytes one after another. */
const numbers = (...list: readonly [value: number, bytes: 1 | 2 | 4][]) => {
  const bytes = new Uint8Array(list.reduce((sum, [, size]) => sum + size, 0));
  const view = new DataView(bytes.buffer);
  let at = 0;
  for (const [value, size] of list) {
    if (size === 1) view.setUint8(at, value);
    if (size === 2) view.setUint16(at, value, true);
    if (size === 4) view.setUint32(at, value, true);
    at += size;
  }
  return bytes;
};

/** Writes a time in the way of Windows. */
const fileTime = (time: number): Uint8Array<ArrayBuffer> => {
  const value = BigInt(time + 11644473600000) * BigInt(10000);
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigUint64(0, value, true);
  return bytes;
};

type Property = { id: number; type: number; data: Uint8Array<ArrayBuffer> };
/** Makes a text property. */
const text = (id: number, value: string): Property => ({
  id,
  type: 0x1f,
  data: utf16(value),
});
/** Makes a number property. */
const long = (id: number, value: number): Property => ({
  id,
  type: 3,
  data: numbers([value, 4]),
});

/** Lists the properties of an email. */
const propertiesOf = (mail: Mail): Property[] => [
  text(0x001a, "IPM.Note"),
  text(0x0037, mail.subject),
  text(0x0c1a, mail.from?.name ?? ""),
  text(0x5d01, mail.from?.address ?? ""),
  long(0x3fde, 65001),
  { id: 0x0039, type: 0x40, data: fileTime(mail.date ?? 0) },
  ...(mail.text ? [text(0x1000, mail.text)] : []),
  ...(mail.html
    ? [
        {
          id: 0x1013,
          type: 0x102,
          data: new TextEncoder().encode(mail.html),
        },
      ]
    : []),
];

/** Lists the people of an email with their place. */
const recipientsOf = ({ to, cc }: Mail): Property[][] =>
  [
    ...to.map((one) => [one, 1] as const),
    ...cc.map((one) => [one, 2] as const),
  ].map(([{ name, address }, place]) => [
    long(0x0c15, place),
    text(0x3001, name),
    text(0x39fe, address),
  ]);

/** Lists the properties of an attachment but its data. */
const attachmentOf = ({
  name,
  type,
  contentId,
}: Mail["attachments"][number]): Property[] => [
  long(0x3705, 1),
  text(0x3707, name),
  text(0x370e, type),
  ...(contentId ? [text(0x3712, contentId)] : []),
];

/** Writes a list of properties for a winmail.dat. */
const tnefBag = (properties: readonly Property[]): BlobPart[] => [
  numbers([properties.length, 4]),
  ...properties.flatMap(({ id, type, data }) => [
    numbers([type, 2], [id, 2]),
    ...(type === 3 || type === 0x40
      ? [data]
      : [
          numbers([1, 4], [data.length, 4]),
          data,
          new Uint8Array((4 - (data.length % 4)) % 4),
        ]),
  ]),
];

/** Writes an email as a winmail.dat. */
export const writeTnef = async (mail: Mail): Promise<Blob> => {
  const parts: BlobPart[] = [numbers([0x223e9f78, 4], [1, 2])];
  /** Adds an attribute with its length and checksum. */
  const add = async (level: 1 | 2, id: number, content: BlobPart[]) => {
    const data = new Uint8Array(await new Blob(content).arrayBuffer());
    parts.push(
      numbers([level, 1], [id, 4], [data.length, 4]),
      data,
      numbers([data.reduce((sum, byte) => (sum + byte) & 0xffff, 0), 2]),
    );
  };
  await add(1, 0x00089006, [numbers([0x10000, 4])]);
  await add(1, 0x00069007, [numbers([1252, 4], [0, 4])]);
  await add(1, 0x00069003, tnefBag(propertiesOf(mail)));
  const people = recipientsOf(mail);
  await add(1, 0x00069004, [
    numbers([people.length, 4]),
    ...people.flatMap(tnefBag),
  ]);
  for (const one of mail.attachments) {
    await add(2, 0x00069002, [new Uint8Array(14)]);
    await add(2, 0x0006800f, [one.file]);
    await add(2, 0x00069005, tnefBag(attachmentOf(one)));
  }
  return new Blob(parts, { type: "application/ms-tnef" });
};

/** Writes an email as an Outlook .msg file. */
export const writeMsg = async (mail: Mail): Promise<Blob> => {
  const { CFB } = await import("xlsx");
  const container = CFB.utils.cfb_new();
  /** Writes properties into a folder. */
  const add = (
    folder: string,
    header: number,
    properties: readonly Property[],
  ) => {
    const list: BlobPart[] = [new Uint8Array(header)];
    for (const { id, type, data } of properties) {
      const isFixed = type === 3 || type === 0x40;
      const value = new Uint8Array(8);
      if (isFixed) value.set(data);
      else value.set(numbers([data.length + (type === 0x1f ? 2 : 0), 4]));
      list.push(numbers([type, 2], [id, 2], [6, 4]), value);
      if (!isFixed)
        CFB.utils.cfb_add(
          container,
          `${folder}__substg1.0_${((id << 16) | type).toString(16).padStart(8, "0").toUpperCase()}`,
          data,
        );
    }
    return new Blob(list)
      .arrayBuffer()
      .then((buffer) =>
        CFB.utils.cfb_add(
          container,
          `${folder}__properties_version1.0`,
          new Uint8Array(buffer),
        ),
      );
  };
  await add("/", 32, propertiesOf(mail));
  for (const [index, person] of recipientsOf(mail).entries())
    await add(
      `/__recip_version1.0_#${index.toString(16).padStart(8, "0")}/`,
      8,
      person,
    );
  for (const [index, one] of mail.attachments.entries())
    await add(
      `/__attach_version1.0_#${index.toString(16).padStart(8, "0")}/`,
      8,
      [
        ...attachmentOf(one),
        {
          id: 0x3701,
          type: 0x102,
          data: new Uint8Array(await one.file.arrayBuffer()),
        },
      ],
    );
  const bytes = CFB.write(container, { type: "array" }) as
    Uint8Array | number[];
  return new Blob([Uint8Array.from(bytes)], {
    type: "application/vnd.ms-outlook",
  });
};

/** Makes a small mailbox as Google Takeout does. */
export const writeMbox = async (mail: Mail): Promise<Blob> => {
  const day = 86_400_000;
  const more: [string, Person, string, string][] = [
    [
      "Your train ticket",
      { name: "Railway Desk", address: "tickets@example.org" },
      "Your seats are 21 and 22.\r\n\r\nFrom Margao, take the bus to Colva.\r\n",
      "Inbox,Travel",
    ],
    [
      "Re: Goa trip: train and budget",
      READER,
      "Great, I will bring the camera.\r\n",
      "Inbox,Travel",
    ],
    [
      "Offers of the week",
      { name: "Shop News", address: "news@example.net" },
      "Umbrellas are cheaper this week.\r\n",
      "Promotions",
    ],
    [
      "फोटो",
      { name: "Meera Shetty", address: "meera@example.com" },
      "The photos follow tomorrow.\r\n",
      "Inbox",
    ],
  ];
  const mails: [Mail, string][] = [
    [mail, "Inbox,Travel,Starred"],
    ...more.map(([subject, from, body, labels], index): [Mail, string] => [
      {
        ...mail,
        subject,
        from,
        to: [READER],
        cc: [],
        text: body,
        html: undefined,
        attachments: [],
        headers: [],
        date: SENT + (index - 1) * day,
      },
      labels,
    ]),
  ];
  const parts: BlobPart[] = [];
  for (const [index, [one, labels]] of mails.entries())
    parts.push(
      `From ${1000 + index}@xxx ${new Date(one.date!).toUTCString().replace(/^(\w+), (\d+) (\w+) (\d+) (.*) GMT$/, "$1 $3 $2 $5 +0000 $4")}\r\nX-Gmail-Labels: ${labels}\r\n`,
      await writeEml(one),
      "\r\n",
    );
  return new Blob(parts, { type: "application/mbox" });
};
