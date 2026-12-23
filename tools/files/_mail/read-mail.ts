import { explainProblem, Problem } from "../_kit/problems";
import { splitName, uniquePaths } from "../_kit/safe-path";
import type { Failure, MadeFile, PlacedFile, Report } from "../_kit/types";
import { makeZip } from "../_kit/zip-write";
import { isCompound } from "./compound";
import { toFileName } from "./list";
import { readEml } from "./read-eml";
import { readMsg } from "./read-msg";
import { isTnef, readTnef } from "./read-tnef";
import type { Mail } from "./types";
import { writeEml } from "./write-eml";

/** Largest file that is opened, since all of it is held in memory. */
const LARGEST = 500_000_000;

/** Reads an email from any of the kinds of files that hold one. The content decides, not the ending. */
export const readMail = async ({
  file,
  name,
}: {
  file: Blob;
  name: string;
}): Promise<Mail> => {
  if (!file.size) throw new Problem("This file is empty.");
  if (file.size > LARGEST)
    throw new Problem(
      "This file is too large for a single email. If it is a whole mailbox, use the MBOX Viewer.",
    );
  const start = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (isCompound(start) || isTnef(start)) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    return isTnef(start) ? readTnef(bytes, name) : readMsg(bytes, name);
  }
  if (new TextDecoder().decode(start).startsWith("!BDN"))
    throw new Problem(
      "This is a whole Outlook mailbox (PST or OST), which can't be opened here. Export single messages in Outlook.",
    );
  return readEml(file, name);
};

/** Turns Outlook files into .eml files, together in a ZIP when there are several. */
export const mailsToEml = async (
  { files }: { files: readonly File[] },
  report?: Report,
): Promise<{ made?: MadeFile; count: number; failed: Failure[] }> => {
  const placed: PlacedFile[] = [];
  const failed: Failure[] = [];
  for (const [index, file] of files.entries()) {
    try {
      const mail = await readMail({ file, name: file.name });
      // The outer envelope of a winmail.dat says nothing, so its subject makes the better name.
      const stem =
        mail.kind === "tnef" && mail.subject
          ? toFileName(mail.subject).slice(0, 100)
          : splitName(file.name)[0];
      placed.push({
        path: `${stem}.eml`,
        file: new File([await writeEml(mail)], `${stem}.eml`, {
          type: "message/rfc822",
          lastModified: mail.date ?? file.lastModified,
        }),
      });
    } catch (problem) {
      failed.push({ name: file.name, reason: explainProblem(problem) });
    }
    report?.(index + 1, files.length);
  }
  if (placed.length < 2)
    return {
      made: placed[0] && { name: placed[0].path, data: placed[0].file },
      count: placed.length,
      failed,
    };
  const paths = uniquePaths(placed.map(({ path }) => path));
  return {
    made: await makeZip({
      files: placed.map(({ file }, index) => ({ path: paths[index], file })),
      name: "Emails.zip",
      compress: true,
    }),
    count: placed.length,
    failed,
  };
};
