import { describe, expect, it } from "vitest";

import { decryptText, encryptText, findEncrypted } from "./logic";
import { writeOpener } from "./opener";

/** Encrypts a message that must work. */
const encrypt = async (message: string, password: string) => {
  const result = await encryptText(message, password);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

describe("text encryption", () => {
  it("gives any text back", async () => {
    const message = "नमस्ते 👋\r\nThe gate code is 4417.\n";
    const encrypted = await encrypt(message, "pass word");
    expect(encrypted).toMatch(/^VFJFM[\w+/]+=*$/);
    expect(await decryptText(encrypted, "pass word")).toEqual({
      ok: true,
      value: message,
    });
  });

  it("finds the encrypted text inside a chat message or with line breaks", async () => {
    const encrypted = await encrypt("hi", "x");
    const wrapped = `Here you go:\n${encrypted.replace(/(.{30})/g, "$1\n")}`;
    expect((await decryptText(wrapped, "x")).ok).toBe(true);
    expect(findEncrypted("nothing here")).toBeUndefined();
  });

  it("explains what went wrong", async () => {
    const encrypted = await encrypt("hi", "x");
    expect(await decryptText(encrypted, "y")).toMatchObject({
      error: expect.stringContaining("password is wrong"),
    });
    expect(await decryptText("hello", "x")).toMatchObject({
      error: expect.stringContaining("VFJFM"),
    });
    expect(await decryptText("U2FsdGVkX1+abc", "x")).toMatchObject({
      error: expect.stringContaining("OpenSSL"),
    });
    expect((await decryptText(encrypted.slice(0, 37), "x")).ok).toBe(false);
  });
});

it("writes a page that can't be broken by its note", () => {
  const page = writeOpener("VFJFMQ==", '<img src=x onerror="alert(1)">');
  expect(page).not.toContain("<img");
  expect(page).toContain("&lt;img src=x");
  expect(page).toContain("default-src 'none'");
  expect(writeOpener("VFJFMQ==", " ")).not.toContain("<p></p>");
});
