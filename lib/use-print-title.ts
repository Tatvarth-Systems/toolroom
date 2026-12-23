"use client";

import { useEffect } from "react";

/** Gives the page another title while it prints, because browsers suggest the title as the file name of a PDF. */
export const usePrintTitle = (title: string): void => {
  useEffect(() => {
    const pageTitle = document.title;
    /** Sets the name for the file. */
    const before = () => {
      document.title = title;
    };
    /** Puts the page's own title back. */
    const after = () => {
      document.title = pageTitle;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, [title]);
};
