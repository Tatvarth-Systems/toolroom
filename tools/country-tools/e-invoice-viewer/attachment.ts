import type { EAttachment } from "../_einvoice/model";

/** File types that e-invoices may carry, with the ending each should have. */
const TYPES: Readonly<Record<string, string>> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "text/csv": "csv",
  "application/xml": "xml",
  "text/xml": "xml",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.oasis.opendocument.spreadsheet": "ods",
};

/**
 * Names an attachment for saving. The standard allows only a few types, so the ending always follows
 * the type: a program can't pass as a PDF, and an unknown type is saved as plain data.
 */
export const attachmentName = ({ name, mime }: EAttachment): string => {
  const ending = TYPES[mime.toLowerCase()] ?? "bin";
  const clean =
    name
      .replace(/^.*[\\/]/, "")
      .replace(/[^\p{L}\p{M}\p{N} ._-]/gu, "")
      .replace(/^[. ]+/, "")
      .slice(0, 100) || "attachment";
  const known = new RegExp(`\\.${ending}$`, "i").test(clean);
  return known || (ending === "jpg" && /\.jpeg$/i.test(clean))
    ? clean
    : `${clean}.${ending}`;
};

/** Turns an attachment into a file to save, or nothing when its data is damaged. */
export const attachedFile = (
  item: EAttachment,
): { blob: Blob; name: string } | undefined => {
  try {
    const bytes = Uint8Array.from(atob(item.data), (sign) =>
      sign.charCodeAt(0),
    );
    return {
      blob: new Blob([bytes], { type: "application/octet-stream" }),
      name: attachmentName(item),
    };
  } catch {
    return undefined;
  }
};
