import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile, pageTexts } from "../_kit/fixtures";
import { inspectPdf } from "../pdf-inspector/logic";
import { unlockPdfs } from "./logic";

describe("unlockPdfs", () => {
  it("saves files without a password or limits and keeps what is in them", async () => {
    const made = await unlockPdfs({
      files: [
        {
          source: {
            file: await makeFile({ pages: 2, password: "pw", fields: [0] }),
            password: "pw",
          },
          name: "a.pdf",
        },
        {
          source: { file: await makeFile({ pages: 1, owner: "boss" }) },
          name: "b.pdf",
        },
      ],
    });
    expect(made.map(({ name }) => name)).toEqual(["a.pdf", "b.pdf"]);
    for (const { data } of made) {
      const file = new Blob([data]);
      expect((await inspectPdf({ source: { file } })).lock).toBeUndefined();
      expect(new TextDecoder("latin1").decode(data)).not.toContain("/Encrypt");
    }
    const first = await openDocument({ file: new Blob([made[0].data]) });
    expect(await pageTexts(first)).toEqual(["Page 1", "Page 2"]);
    expect(first.getForm().getTextField("name").getText()).toBe("value 1");
  });

  it("does nothing without the right password", async () => {
    const file = await makeFile({ pages: 1, password: "pw" });
    await expect(
      unlockPdfs({ files: [{ source: { file, password: "no" }, name: "a" }] }),
    ).rejects.toThrow();
  });
});
