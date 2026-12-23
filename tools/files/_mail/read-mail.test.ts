import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CFB } from "xlsx";

import { openCompound } from "./compound";
import { mailsToEml, readMail } from "./read-mail";
import { readRtf, unpackRtf } from "./rtf";
import { sampleMail, writeMsg, writeTnef } from "./sample";
import type { Mail } from "./types";
import { writeEml } from "./write-eml";

const picture = new Blob(
  [Uint8Array.from({ length: 9000 }, (_, i) => i % 251)],
  {
    type: "image/png",
  },
);
/** Opens a file from Outlook. */
const fixture = (name: string) =>
  readMail({
    file: new Blob([readFileSync(join(__dirname, "fixtures", name))]),
    name,
  });
/** Opens an email written as text. */
const eml = (text: string) =>
  readMail({ file: new Blob([text]), name: "a.eml" });
/** Gives what has to stay the same when an email changes its format. */
const core = async (mail: Mail) => ({
  subject: mail.subject,
  from: mail.from,
  to: mail.to,
  cc: mail.cc,
  date: mail.date,
  text: mail.text?.replace(/\r\n/g, "\n").trim(),
  html: mail.html?.trim(),
  files: await Promise.all(
    mail.attachments.map(async ({ name, type, file, contentId }) => ({
      name,
      type,
      contentId,
      hash: createHash("md5")
        .update(new Uint8Array(await file.arrayBuffer()))
        .digest("hex"),
    })),
  ),
});

describe("the same email in every format", () => {
  const mail = sampleMail(picture);

  it.each([
    ["eml", writeEml],
    ["msg", writeMsg],
    ["tnef", writeTnef],
  ] as const)("reads %s", async (kind, write) => {
    const read = await readMail({ file: await write(mail), name: "a" });
    expect(read.kind).toBe(kind);
    expect(read.notes).toEqual([]);
    expect(await core(read)).toEqual(await core(mail));
  });

  it("keeps large attachments whole", async () => {
    const large = new Blob([new Uint8Array(3_000_001).fill(7)]);
    const written = await writeEml({
      ...mail,
      attachments: [{ name: "a.bin", type: "", file: large, inline: false }],
    });
    const { attachments } = await readMail({ file: written, name: "a.eml" });
    expect(attachments[0].file.size).toBe(3_000_001);
    // Mail servers refuse lines above 998 characters.
    const longest = Math.max(
      ...(await written.text()).split("\r\n").map(({ length }) => length),
    );
    expect(longest).toBeLessThanOrEqual(78);
  });

  it("writes names in every script, and can't be tricked into more headers", async () => {
    const odd: Mail = {
      ...mail,
      subject:
        "यात्रा की योजना और बजट, जो हम शुक्रवार को देखेंगे 🚆\r\nBcc: x@example.com",
      from: { name: 'Ravi "R" Kamat', address: "ravi@example.com" },
      to: [
        { name: "आशा", address: "asha@example.com" },
        { name: "No address", address: "" },
      ],
      attachments: [
        {
          name: 'बजट "neu".csv',
          type: "text/csv",
          file: picture,
          inline: false,
        },
      ],
    };
    const read = await readMail({ file: await writeEml(odd), name: "a.eml" });
    expect(read.subject).toBe(odd.subject.replace("\r\n", " "));
    expect(read.bcc).toEqual([]);
    expect(read.from).toEqual(odd.from);
    expect(read.to).toEqual(odd.to);
    expect(read.attachments[0].name).toBe('बजट "neu".csv');
  });
});

describe("files from Outlook", () => {
  it("reads a winmail.dat with its attachments", async () => {
    const mail = await fixture("quick-winmail.dat");
    expect(mail.attachments.map(({ name, file }) => [name, file.size])).toEqual(
      [
        ["quick.doc", 19968],
        ["quick.html", 428],
        ["quick.pdf", 18638],
        ["quick.txt", 235],
        ["quick.xml", 143],
      ],
    );
    expect(await mail.attachments[3].file.text()).toMatch(/quick brown fox/);
    expect(mail.text).toMatch(/^These are five files\./);
  });

  it("takes HTML out of its RTF wrapping", async () => {
    const mail = await fixture("bug52400-winmail-simple.dat");
    expect(mail.subject).toBe("Testing TNEF Message");
    expect(mail.html).toMatch(/^<html/i);
    expect(mail.html).not.toMatch(/htmlrtf|\\par/);
    expect(mail.to).toHaveLength(1);
  });

  it("finds the right encoding", async () => {
    const russian = await fixture("ASCII_CP1251_LCID1049.msg");
    expect(russian.subject).toBe("Subject автоматически Subject");
    expect(russian.html).toContain("HTML автоматически");
    const german = await fixture("ASCII_UTF-8_CP1252_LCID1031_HTML.msg");
    expect(german.subject).toBe("Subject öäü Subject");
    expect(german.html).toContain("HTML öäü");
    expect((await fixture("HTMLBodyBinary_CP1251.msg")).html).toContain(
      "автоматически",
    );
  });

  it("opens a message in a message, meetings and signed messages", async () => {
    const inner = await writeMsg(sampleMail(picture));
    const from = CFB.read(new Uint8Array(await inner.arrayBuffer()), {
      type: "array",
    });
    const outer = CFB.utils.cfb_new();
    const place = "/__attach_version1.0_#00000000/__substg1.0_3701000D/";
    for (const [index, path] of from.FullPaths.entries()) {
      const name = path.replace(/^[^/]*\//, "");
      const { type, content } = from.FileIndex[index];
      if (type !== 2) continue;
      let data = Uint8Array.from(content as number[]);
      // Inside another message, the header of the list is 8 bytes shorter.
      if (name === "__properties_version1.0") data = data.slice(8);
      CFB.utils.cfb_add(outer, place + name, data);
    }
    /** Adds a Unicode text. */
    const add = (id: string, text: string) =>
      CFB.utils.cfb_add(
        outer,
        `/__substg1.0_${id}001F`,
        new Uint8Array(Buffer.from(text, "utf16le")),
      );
    add("0037", "Outer");
    add("001A", "IPM.Appointment");
    add("8000", "Room 4");
    CFB.utils.cfb_add(
      outer,
      "/__nameid_version1.0/__substg1.0_00030102",
      Uint8Array.from([0x08, 0x82, 0, 0, 6, 0, 0, 0]),
    );
    CFB.utils.cfb_add(outer, "/__properties_version1.0", new Uint8Array(32));
    const bytes = CFB.write(outer, { type: "array" }) as number[];
    const mail = await readMail({
      file: new Blob([Uint8Array.from(bytes)]),
      name: "a.msg",
    });
    expect(mail.details).toEqual([{ label: "Place", value: "Room 4" }]);
    expect(mail.attachments.map(({ name }) => name)).toEqual([
      "Goa trip_ train and budget.eml",
    ]);
    const opened = await readMail({
      file: mail.attachments[0].file,
      name: "b.eml",
    });
    expect(await core(opened)).toEqual(await core(sampleMail(picture)));

    const signed = CFB.utils.cfb_new();
    for (const [id, text] of [
      ["001A", "IPM.Note.SMIME.MultipartSigned"],
      ["0037", "Signed"],
    ])
      CFB.utils.cfb_add(
        signed,
        `/__substg1.0_${id}001F`,
        new Uint8Array(Buffer.from(text, "utf16le")),
      );
    CFB.utils.cfb_add(signed, "/__properties_version1.0", new Uint8Array(32));
    CFB.utils.cfb_add(
      signed,
      "/__attach_version1.0_#00000000/__substg1.0_37010102",
      new Uint8Array(
        Buffer.from(
          'Content-Type: multipart/mixed; boundary="b"\r\n\r\n--b\r\nContent-Type: text/plain\r\n\r\nHello\r\n--b\r\nContent-Type: text/plain; name="a.txt"\r\nContent-Disposition: attachment\r\n\r\nx\r\n--b--\r\n',
        ),
      ),
    );
    const unwrapped = await readMail({
      file: new Blob([
        Uint8Array.from(CFB.write(signed, { type: "array" }) as number[]),
      ]),
      name: "s.msg",
    });
    expect(unwrapped.text?.trim()).toBe("Hello");
    expect(unwrapped.attachments.map(({ name }) => name)).toEqual(["a.txt"]);
  });

  it("survives files that are cut off or changed at random", async () => {
    const files = await Promise.all(
      [writeMsg, writeTnef].map(
        async (write) =>
          new Uint8Array(
            await (await write(sampleMail(picture))).arrayBuffer(),
          ),
      ),
    );
    let seed = 7;
    /** Gives the next number of a fixed series. */
    const random = (below: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % below;
    };
    for (const bytes of files)
      for (let round = 0; round < 150; round += 1) {
        const broken = bytes.slice(
          0,
          round % 3 ? bytes.length : random(bytes.length),
        );
        for (let i = 0; i < 12 && broken.length; i += 1)
          broken[
            random(round % 2 ? broken.length : Math.min(broken.length, 4000))
          ] = random(256);
        const start = performance.now();
        await readMail({ file: new Blob([broken]), name: "a" }).catch(
          (problem: unknown) => expect(problem).toBeInstanceOf(Error),
        );
        expect(performance.now() - start).toBeLessThan(2000);
      }
  });

  it("doesn't run in circles in a damaged container", () => {
    const bytes = new Uint8Array(2048);
    bytes.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    const view = new DataView(bytes.buffer);
    view.setUint16(30, 9, true);
    view.setUint16(32, 6, true);
    expect(() => openCompound(bytes)).not.toThrow();
    expect(() => openCompound(bytes.subarray(0, 100))).toThrow(/damaged/);
  });
});

describe("RTF", () => {
  /** Reads RTF written as text. */
  const read = (text: string) => readRtf(new TextEncoder().encode(text));

  it("unpacks the example of the specification", () => {
    const packed = Buffer.from(
      "2d0000002b0000004c5a4675f1c5c7a703000a00726370673132354232 0af32068656c090020627705b06c647d0a800fa0".replaceAll(
        " ",
        "",
      ),
      "hex",
    );
    expect(Buffer.from(unpackRtf(packed)).toString()).toBe(
      "{\\rtf1\\ansi\\ansicpg1252\\pard hello world}\r\n",
    );
  });

  it("reads letters, fonts and what is hidden", () => {
    expect(
      read(
        "{\\rtf1\\ansi\\ansicpg1252{\\fonttbl{\\f0 Arial;}{\\f1\\fcharset204 Arial;}}{\\*\\generator X;}\\f0 caf\\'e9 {\\f1 \\'e4\\'e0} \\u2351?\\u8364 ?x\\par{\\pict 00ff}a\\{b\\}}",
      ).text,
    ).toBe("café да य€x\r\na{b}");
    expect(read("{\\rtf1\\ansi\\ansicpg932 \\'93\\'fa\\'96\\'7b}").text).toBe(
      "日本",
    );
  });

  it("keeps only the HTML when there is some", () => {
    expect(
      read(
        "{\\rtf1\\ansi\\fromhtml1 {\\*\\htmltag64 <p>}\\htmlrtf {\\b\\htmlrtf0 Hi{\\*\\htmltag84 &nbsp;}\\htmlrtf \\'a0}\\htmlrtf0 {\\*\\htmltag72 </p>}}",
      ).html,
    ).toBe("<p>Hi&nbsp;</p>");
  });
});

describe("email files", () => {
  it("explains files that are something else", async () => {
    await expect(eml("Hello, this is a letter.")).rejects.toThrow(
      /isn't an email/,
    );
    await expect(eml("")).rejects.toThrow(/empty/);
    await expect(eml("!BDN....")).rejects.toThrow(/PST/);
  });

  it("reads Apple Mail files, groups and forwarded emails", async () => {
    const text =
      'From: a@example.com\nTo: Team: b@example.com, c@example.com;\nSubject: x\nContent-Type: multipart/mixed; boundary="b"\n\n--b\n\nHi\n--b\nContent-Type: message/rfc822\n\nFrom: z@example.com\nSubject: inner\n\nOld\n--b--\n';
    const mail = await eml(
      `${text.length}\n${text}<?xml version="1.0"?><plist/>`,
    );
    expect(mail.to.map(({ address }) => address)).toEqual([
      "b@example.com",
      "c@example.com",
    ]);
    expect(mail.text?.trim()).toBe("Hi");
    expect(mail.attachments[0].name).toBe("Message.eml");
    expect(await mail.attachments[0].file.text()).toContain("Subject: inner");
  });

  it("says when a message is encrypted", async () => {
    const smime = await eml(
      "Subject: x\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data; name=smime.p7m\n\nAAAA",
    );
    expect(smime.notes[0]).toMatch(/encrypted/);
    const pgp = await eml("Subject: x\n\n-----BEGIN PGP MESSAGE-----\n\nabc");
    expect(pgp.notes[0]).toMatch(/PGP/);
  });
});

describe("mailsToEml", () => {
  it("turns one file into an email and several into a ZIP", async () => {
    const file = new File([await writeMsg(sampleMail(picture))], "Trip.msg");
    const one = await mailsToEml({ files: [file] });
    expect(one.made?.name).toBe("Trip.eml");
    const several = await mailsToEml({
      files: [file, file, new File(["x"], "bad.msg")],
    });
    expect(several.made?.name).toBe("Emails.zip");
    expect(several.count).toBe(2);
    expect(several.failed.map(({ name }) => name)).toEqual(["bad.msg"]);
  });
});
