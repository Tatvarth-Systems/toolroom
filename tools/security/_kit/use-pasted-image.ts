"use client";

import { useEffect, useEffectEvent } from "react";

/** Hands over a picture that the visitor pastes anywhere on the page. */
export const usePastedImage = (onImage: (file: File) => void) => {
  const receive = useEffectEvent(onImage);
  useEffect(() => {
    /** Looks for a picture in what was pasted and leaves other content alone. */
    const paste = (event: ClipboardEvent) => {
      const picture = [...(event.clipboardData?.files ?? [])].find((file) =>
        file.type.startsWith("image/"),
      );
      if (!picture) return;
      event.preventDefault();
      receive(picture);
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  }, []);
};
