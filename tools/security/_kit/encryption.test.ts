import { createDecipheriv, pbkdf2Sync } from "node:crypto";
import { describe, expect, it } from "vitest";

import {
  decryptBlob,
  encryptBlob,
  HEADER_SIZE,
  readHeader,
  RECORD_SIZE,
  ROUNDS,
} from "./encryption";

/** Encrypts and returns the raw bytes. */
const encrypt = async (data: Uint8Array<ArrayBuffer>, password: string) => {
  const result = await encryptBlob(new Blob([data]), password, "file");
  if (!result.ok) throw new Error(result.error);
  return new Uint8Array(await result.value.arrayBuffer());
};

/** Decrypts raw bytes, giving the message when that fails. */
const decrypt = async (
  data: Uint8Array<ArrayBuffer>,
  password: string,
): Promise<Uint8Array | string> => {
  const result = await decryptBlob(new Blob([data]), password);
  return result.ok
    ? new Uint8Array(await result.value.data.arrayBuffer())
    : result.error;
};

/** Makes test data that isn't all the same byte. */
const sample = (length: number) =>
  Uint8Array.from({ length }, (_, index) => (index * 31) % 251);

const RECORD = RECORD_SIZE + 16;

describe("encryption", () => {
  it.each([0, 1, 1000, RECORD_SIZE, RECORD_SIZE + 1, 2 * RECORD_SIZE + 5])(
    "gives %i bytes back",
    async (length) => {
      const data = sample(length);
      const opened = await decrypt(await encrypt(data, "pass"), "pass");
      expect(Buffer.compare(opened as Uint8Array, data)).toBe(0);
    },
  );

  it("follows the documented format, read by a different implementation", async () => {
    const data = sample(RECORD_SIZE + 100);
    const file = await encrypt(data, "ﬁne é पासवर्ड");
    const header = file.subarray(0, HEADER_SIZE);
    expect(Buffer.from(header.subarray(0, 4)).toString()).toBe("TRE1");
    expect(Buffer.from(header).readUInt32BE(5)).toBe(ROUNDS);
    const key = pbkdf2Sync(
      "ﬁne é पासवर्ड".normalize("NFC"),
      header.subarray(9, 25),
      ROUNDS,
      32,
      "sha256",
    );
    const opened = [0, 1].map((number) => {
      const record = file.subarray(
        HEADER_SIZE + number * RECORD,
        HEADER_SIZE + (number + 1) * RECORD,
      );
      const nonce = Buffer.concat([
        header.subarray(25),
        Buffer.from([0, 0, 0, number, number]),
      ]);
      const decipher = createDecipheriv("aes-256-gcm", key, nonce);
      decipher.setAAD(header);
      decipher.setAuthTag(record.subarray(-16));
      return Buffer.concat([
        decipher.update(record.subarray(0, -16)),
        decipher.final(),
      ]);
    });
    expect(Buffer.compare(Buffer.concat(opened), data)).toBe(0);
  });

  it("never makes the same output twice", async () => {
    const [a, b] = [
      await encrypt(sample(9), "x"),
      await encrypt(sample(9), "x"),
    ];
    expect(Buffer.compare(a, b)).not.toBe(0);
  });

  it("treats both ways of writing an accent as the same password", async () => {
    const file = await encrypt(sample(3), "caf\u00e9");
    expect(await decrypt(file, "cafe\u0301")).toEqual(sample(3));
  });

  it("refuses a wrong password and any change", async () => {
    const file = await encrypt(sample(50), "right");
    expect(await decrypt(file, "Right")).toContain("password is wrong");
    // Salt, nonce, data and tag. The kind and the rounds are covered too.
    for (const position of [4, 8, 10, 28, 40, file.length - 1]) {
      const changed = file.slice();
      changed[position] ^= 1;
      expect(typeof (await decrypt(changed, "right"))).toBe("string");
    }
  });

  it("notices records that are cut off, swapped or added", async () => {
    const file = await encrypt(sample(3 * RECORD_SIZE), "x");
    /** Copies one record. */
    const record = (number: number) =>
      file.slice(
        HEADER_SIZE + number * RECORD,
        HEADER_SIZE + (number + 1) * RECORD,
      );
    /** Joins the header with some records. */
    const build = (...numbers: number[]) =>
      new Uint8Array(
        Buffer.concat([file.slice(0, HEADER_SIZE), ...numbers.map(record)]),
      );
    expect(await decrypt(build(0, 1, 2), "x")).toHaveLength(3 * RECORD_SIZE);
    for (const order of [
      [0, 1],
      [0, 2, 1],
      [0, 1, 1, 2],
      [0, 2],
    ])
      expect(await decrypt(build(...order), "x")).toContain(
        "password is right",
      );
    expect(await decrypt(build(0), "x")).toContain("cut off");
  });

  it("recognises only its own data", async () => {
    expect(await readHeader(new Blob(["hello"]))).toBeUndefined();
    const file = await encrypt(sample(1), "x");
    expect((await readHeader(new Blob([file])))?.kind).toBe("file");
    file.set([255, 255, 255, 255], 5);
    expect(await readHeader(new Blob([file]))).toBeUndefined();
    expect(await decrypt(new Uint8Array(), "x")).toContain("wasn't encrypted");
  });

  it("stops when asked and reports progress", async () => {
    const stop = new AbortController();
    const seen: number[] = [];
    const result = await encryptBlob(
      new Blob([sample(2 * RECORD_SIZE)]),
      "x",
      "file",
      {
        signal: stop.signal,
        onProgress: (done) => {
          seen.push(done);
          stop.abort();
        },
      },
    );
    expect(result.ok).toBe(false);
    expect(seen).toEqual([RECORD_SIZE]);
  });
});
