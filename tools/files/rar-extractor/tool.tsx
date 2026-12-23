"use client";

import { ArchiveOpener } from "../_kit/archive-opener";

/** RAR Extractor: opens RAR files, also in several parts. */
const RarExtractor = () => (
  <ArchiveOpener
    title="Drop a RAR file here"
    hint="If it has several parts, add all of them together. Nothing is uploaded."
  />
);

export default RarExtractor;
