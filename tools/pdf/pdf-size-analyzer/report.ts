/** What the bytes of a PDF are used for. */
export type PartKind =
  | "pictures"
  | "fonts"
  | "content"
  | "attachments"
  | "programs"
  | "profiles"
  | "leftovers"
  | "structure";

export type ShownPicture = {
  id: number;
  width: number;
  height: number;
  bytes: number;
  format: string;
  /** Dots per inch at the size it is shown, when that is known. */
  dpi?: number;
  /** Page indexes, counted from 0. */
  pages: number[];
};

export type SizeReport = {
  total: number;
  parts: { kind: PartKind; bytes: number; count: number }[];
  pictures: ShownPicture[];
  fonts: { name: string; bytes: number }[];
  /** Bytes of each page, with shared parts split between their pages. */
  pages: number[];
};

/** Dots per inch that are plenty for reading on a screen and for office printers. */
export const PLENTY = 200;

/** One thing that would make the file smaller, with the tool that does it. */
export type Advice = { text: string; slug?: string; label?: string };

/** Suggests what to do about the size of a file, the most useful thing first. */
export const advise = ({
  total,
  parts,
  pictures,
  fonts,
}: SizeReport): Advice[] => {
  /** Gives the share of the file that one kind takes, from 0 to 1. */
  const share = (kind: PartKind) =>
    (parts.find((part) => part.kind === kind)?.bytes ?? 0) / total;
  const sharp = pictures.filter(({ dpi = 0 }) => dpi > PLENTY);
  const sharpBytes = sharp.reduce((sum, { bytes }) => sum + bytes, 0);
  const advice: Advice[] = [];
  if (sharpBytes > total * 0.1)
    advice.push({
      text: `${sharp.length === 1 ? "1 picture has" : `${sharp.length} pictures have`} more than ${PLENTY} dots per inch at the size shown. Fewer are enough for screens and office printers.`,
      slug: "compress-pdf",
      label: "Compress the PDF",
    });
  else if (share("pictures") > 0.5)
    advice.push({
      text: "Pictures take most of the space, though not because they are larger than needed. Saving them at a lower quality is what helps.",
      slug: "compress-pdf",
      label: "Compress the PDF",
    });
  if (share("fonts") > 0.3)
    advice.push({
      text: `${fonts.length === 1 ? "1 font takes" : `${fonts.length} fonts take`} a large part of the file. If you have the original document, use fewer fonts and export it again.`,
    });
  if (share("programs") > 0.1)
    advice.push({
      text: "A design program stored data for itself in this file. It can go without changing how the pages look.",
      slug: "compress-pdf",
      label: "Clean it with No quality loss",
    });
  if (share("leftovers") > 0.05)
    advice.push({
      text: "The file still holds parts of earlier versions that no page uses.",
      slug: "compress-pdf",
      label: "Clean it with No quality loss",
    });
  if (share("structure") > 0.25 && total * share("structure") > 50_000)
    advice.push({
      text: "Much of the space goes to the list of pages and links, which isn't packed well. Packing it changes nothing you can see.",
      slug: "compress-pdf",
      label: "Pack it with No quality loss",
    });
  if (share("attachments") > 0.1)
    advice.push({
      text: "Other files are attached to this PDF. If nobody needs them, export the document again without them.",
    });
  if (share("content") > 0.5)
    advice.push({
      text: "Most of the space goes to text and line drawings. Detailed maps and charts are the usual reason, and a picture of such a page can be smaller.",
      slug: "compress-pdf",
      label: "Try pages as pictures",
    });
  return advice.length
    ? advice
    : [
        {
          text: "Nothing stands out. To make the file smaller, leave out pages or split it.",
          slug: "split-pdf",
          label: "Split the PDF",
        },
      ];
};
