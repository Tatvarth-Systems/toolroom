import { expect, it } from "vitest";

import { fromBase64 } from "@/tools/developer/_kit/bytes";

import { encryptText } from "../text-encryption/logic";
import { decryptFile, encryptFile, type NamedBlob } from "./logic";

/** Encrypts a file that must work. */
const encrypt = async (file: NamedBlob, hidden?: string) => {
  const result = await encryptFile(file, "pass", hidden);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

it("brings back the file and its name", async () => {
  const locked = await encrypt({
    name: "आधार कार्ड.pdf",
    data: new Blob(["%PDF"]),
  });
  expect(locked.name).toBe("आधार कार्ड.pdf.encrypted");
  const opened = await decryptFile(locked.data, "pass");
  if (!opened.ok) throw new Error(opened.error);
  expect(opened.value.name).toBe("आधार कार्ड.pdf");
  expect(await opened.value.data.text()).toBe("%PDF");
});

it("can hide the name, and works with an empty file", async () => {
  const locked = await encrypt(
    { name: "salary.xlsx", data: new Blob([]) },
    "file-1",
  );
  expect(locked.name).toBe("file-1.encrypted");
  expect(await locked.data.text()).not.toContain("salary");
  expect(await decryptFile(locked.data, "pass")).toMatchObject({
    value: { name: "salary.xlsx" },
  });
});

it("never restores a path or hidden direction characters", async () => {
  const locked = await encrypt({
    name: "../../etc/\u202ecod.exe",
    data: new Blob(["x"]),
  });
  expect(await decryptFile(locked.data, "pass")).toMatchObject({
    value: { name: "cod.exe" },
  });
});

it("points to the other tool for a message, and refuses other files", async () => {
  const text = await encryptText("hi", "pass");
  const bytes = fromBase64(text.ok ? text.value : "");
  if (!bytes.ok) throw new Error(bytes.error);
  expect(await decryptFile(new Blob([bytes.value]), "pass")).toMatchObject({
    error: expect.stringContaining("Text Encryption"),
  });
  expect((await decryptFile(new Blob(["plain"]), "pass")).ok).toBe(false);
});
