import type { ComponentType } from "react";

import type { BaseDraft, DocumentView } from "./types";

/** Turning one document into another, e.g. a quotation into an invoice. */
export type Conversion<D> = {
  /** The tool that takes over. */
  slug: string;
  /** Button text, e.g. "Make an invoice". */
  label: string;
  /** Builds the other tool's draft; that tool checks it like a saved one. */
  convert: (draft: D, today: string) => object;
};

/** Everything the generator needs to know about one kind of document. */
export type DocumentKind<D extends BaseDraft> = {
  /** The tool's slug; its draft is stored under it. */
  slug: string;
  /** What the document is called in buttons and messages, e.g. "invoice". */
  noun: string;
  example: D;
  /** Gives the example dates around today, so it never looks years old. */
  dateExample: (today: string) => D;
  /** An empty document that keeps only the kind of document chosen. */
  start: (draft: D, today: string) => D;
  /** Ways to carry on from this document, e.g. the next invoice. */
  next: readonly { label: string; build: (draft: D, today: string) => D }[];
  /** Rebuilds a draft from saved data, filling gaps and dropping anything damaged. */
  restore: (saved: unknown, today: string) => D | undefined;
  view: (draft: D) => DocumentView;
  /** Every document in the file when one form makes several, such as a receipt for each month. */
  pages?: (draft: D) => readonly DocumentView[];
  copies: (draft: D) => readonly string[];
  problems: (draft: D) => readonly string[];
  Editor: ComponentType<{
    draft: D;
    onChange: (patch: Partial<D>) => void;
  }>;
  /**
   * The names and signature belong to someone else, such as a landlord. Saving then keeps them with
   * this tool's draft, away from the business details the other tools share.
   */
  ownDetails?: boolean;
  conversions?: readonly Conversion<D>[];
  /** A file made for programs, which matters more than the PDF, such as the XML of an e-invoice. */
  dataFile?: {
    /** Button text, e.g. "Download XML". */
    label: string;
    type: string;
    build: (draft: D) => { name: string; text: string };
    /** What the PDF button says beside it. */
    pdfLabel: string;
  };
};
