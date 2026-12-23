"use client";

import { ArchiveOpener } from "../_kit/archive-opener";

/** Archive Extractor: opens any archive that 7-Zip reads. */
const ArchiveExtractor = () => (
  <ArchiveOpener
    title="Drop an archive here"
    hint="7z, RAR, TAR.GZ, ISO, CAB and more. It is opened on this device, not uploaded."
    sample
  />
);

export default ArchiveExtractor;
