"use client";

import { useEffect } from "react";

import { recordRecent } from "@/lib/storage";

/** Adds the current tool to the visitor's "Recently used" list; renders nothing. */
export const RecordVisit = ({ slug }: { slug: string }) => {
  useEffect(() => {
    recordRecent(slug);
  }, [slug]);
  return null;
};
