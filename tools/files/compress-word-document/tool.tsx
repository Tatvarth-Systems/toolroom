"use client";

import { OfficeShrinker } from "../_kit/office-shrinker";

/** Compress Word Document: makes documents smaller by fitting pictures to the size they are printed at. */
const CompressWordDocument = () => (
  <OfficeShrinker
    kind="word"
    accept=".docx,.docm,.dotx,.dotm"
    title="Drop Word documents here"
  />
);

export default CompressWordDocument;
