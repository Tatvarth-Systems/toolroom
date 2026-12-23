"use client";

import { ArchiveOpener } from "../_kit/archive-opener";

/** 7z Extractor: opens 7z files, also in several parts. */
const SevenZipExtractor = () => (
  <ArchiveOpener
    title="Drop a 7z file here"
    hint="With .001, .002 and so on, add all parts together. Nothing is uploaded."
    sample
  />
);

export default SevenZipExtractor;
