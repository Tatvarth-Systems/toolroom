import { describe, expect, it } from "vitest";

import { WRONG_PASSWORD } from "../_kit/problems";
import { listZip } from "../_kit/zip-read";
import { makeZip } from "../_kit/zip-write";
import { unlockZips } from "./logic";

/** Makes a ZIP file, locked when a password is given. */
const zipFile = async (name: string, password?: string): Promise<File> => {
  const { data } = await makeZip({
    files: [{ path: "a.txt", file: new File(["hello"], "a.txt") }],
    name,
    compress: true,
    lock: password ? { password, method: "aes", hideNames: false } : undefined,
  });
  return new File([data], name);
};

describe("unlockZips", () => {
  it("unlocks what it can and names the reason for the rest", async () => {
    const { made, failed } = await unlockZips({
      files: [
        await zipFile("one.zip", "pw"),
        await zipFile("open.zip"),
        await zipFile("two.zip", "other"),
        new File(["text"], "fake.zip"),
      ],
      password: "pw",
    });
    expect(made.map(({ name }) => name)).toEqual(["one-unlocked.zip"]);
    expect((await listZip({ file: made[0].data })).entries[0].locked).toBe(
      false,
    );
    expect(failed.map(({ name }) => name)).toEqual([
      "open.zip",
      "two.zip",
      "fake.zip",
    ]);
    expect(failed[0].reason).toMatch(/no password/);
    expect(failed[1].reason).toBe(WRONG_PASSWORD);
    expect(failed[2].reason).toMatch(/isn't a complete ZIP/);
  });
});
