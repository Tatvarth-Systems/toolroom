"use client";

import { OfficeShrinker } from "../_kit/office-shrinker";

/** Compress PowerPoint: makes presentations smaller by fitting pictures to the size they are shown at. */
const CompressPowerPoint = () => (
  <OfficeShrinker
    kind="powerpoint"
    accept=".pptx,.pptm,.ppsx,.ppsm,.potx,.potm"
    title="Drop PowerPoint files here"
  />
);

export default CompressPowerPoint;
