import type { ViewerDocument } from "./viewer";

/** Size of a page as shown, in points of 1/72 inch, and how far it is turned. */
export type PageSize = { width: number; height: number; turn: number };

/** A PDF the visitor opened, ready to show and to work on. */
export type OpenPdf = {
  id: number;
  file: File;
  name: string;
  password?: string;
  document: ViewerDocument;
  sizes: readonly PageSize[];
  signed: boolean;
  restricted: boolean;
  isSample: boolean;
};
