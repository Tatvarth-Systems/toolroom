export type Person = { name: string; address: string };

/** A file inside an email. */
export type Attached = {
  name: string;
  type: string;
  file: Blob;
  /** Whether it belongs into the text, such as a picture in a signature. */
  inline: boolean;
  /** Name that the text uses for it, without brackets. */
  contentId?: string;
};

/** An email, whatever kind of file it came from. */
export type Mail = {
  /** Name of the file that it was read from. */
  source: string;
  kind: "eml" | "msg" | "tnef";
  subject: string;
  from?: Person;
  to: Person[];
  cc: Person[];
  bcc: Person[];
  replyTo: Person[];
  /** When it was sent, in milliseconds. */
  date?: number;
  text?: string;
  html?: string;
  attachments: Attached[];
  headers: { name: string; value: string }[];
  /** More that is worth knowing, such as the place of a meeting. */
  details: { label: string; value: string }[];
  /** What couldn't be shown, and why. */
  notes: string[];
};
