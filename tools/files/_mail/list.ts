import { isProgram, safeName, splitName, uniquePaths } from "../_kit/safe-path";
import type { PlacedFile } from "../_kit/types";
import type { Attached, Mail, Person } from "./types";

/** Makes a file name out of any text. Slashes would put the file into a folder. */
export const toFileName = (text: string): string =>
  safeName(text.replace(/[\\/]+/g, "_"));

/** Tells whether a file holds an email itself, so that it can be opened here. */
export const isMailFile = ({ name, type }: Attached): boolean =>
  type === "message/rfc822" ||
  type === "application/ms-tnef" ||
  /\.(eml|msg|emlx)$|^winmail\.dat$/i.test(name);

/** Tells whether a picture is part of the text, so that it needn't be listed as an attachment. */
export const isInText = (mail: Mail, one: Attached): boolean =>
  Boolean(
    one.contentId &&
    one.type.startsWith("image/") &&
    mail.html?.includes(`cid:${one.contentId}`),
  );

/** Splits attachments into real ones and pictures of the text. */
export const sortAttachments = (
  mail: Mail,
): { files: Attached[]; pictures: Attached[] } => ({
  files: mail.attachments.filter((one) => !isInText(mail, one)),
  pictures: mail.attachments.filter((one) => isInText(mail, one)),
});

/** Gives attachments names that are safe and different from each other. */
export const toPlaced = (
  attachments: readonly Attached[],
  date?: number,
): PlacedFile[] => {
  const paths = uniquePaths(attachments.map(({ name }) => toFileName(name)));
  return attachments.map(({ file, type }, index) => ({
    path: paths[index],
    file: new File([file], paths[index], { type, lastModified: date }),
  }));
};

/** Tells whether opening a file would run it, or show a page that asks for a password. */
export const isRisky = (name: string): boolean =>
  isProgram(name) || /\.(html?|shtml|svg|iso|img|vhdx?|one)$/i.test(name);

/** Writes a person for people. */
export const personText = ({ name, address }: Person): string =>
  name && address ? `${name} <${address}>` : name || address;

/** Writes a time in the time zone of this device. */
export const mailDate = (time: number): string =>
  new Date(time).toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
  });

/** Makes a name for a file from the day and the subject of an email. */
export const mailStem = (subject: string, date?: number): string => {
  const day =
    date === undefined || Number.isNaN(date)
      ? ""
      : `${new Date(date).toLocaleDateString("sv-SE")} `;
  return toFileName(`${day}${subject.trim() || "No subject"}`)
    .slice(0, 100)
    .trim();
};

/** Names the folder for the attachments of an email. */
export const folderName = (mail: Mail): string =>
  `${mail.source ? splitName(mail.source)[0] : mailStem(mail.subject)} attachments`;
