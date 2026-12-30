"use client";

import { useEffect } from "react";

import { toolComponents } from "@/catalog/generated/components";
import { groupingFor, homeCurrency } from "@/lib/home-currency";
import { setNumberLocale } from "@/lib/money";

/** Groups plain numbers the way it is usual where the visitor lives. */
const useHomeNumbers = () => {
  // A tool can hydrate after this effect runs, so wait for the first touch: by then its text has matched the server's.
  useEffect(() => {
    const controller = new AbortController();
    for (const type of ["pointerdown", "keydown", "dragenter"])
      window.addEventListener(
        type,
        () => {
          setNumberLocale(groupingFor(homeCurrency()));
          controller.abort();
        },
        { signal: controller.signal },
      );
    return () => controller.abort();
  }, []);
};

/** Renders a tool's interactive UI by slug; each tool's code is a separate chunk. */
export const ToolRenderer = ({ slug }: { slug: string }) => {
  useHomeNumbers();
  const Tool = toolComponents[slug];
  return Tool && <Tool />;
};
