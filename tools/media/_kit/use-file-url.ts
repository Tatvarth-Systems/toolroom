"use client";

import { useEffect, useState } from "react";

/** Gives a file an address that players can open, and takes it back afterwards. */
export const useFileUrl = (file: Blob | undefined): string | undefined => {
  const [made, setMade] = useState<{ file: Blob; url: string }>();
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // The address belongs to this effect, so it can't be made while rendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMade({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return made && made.file === file ? made.url : undefined;
};
