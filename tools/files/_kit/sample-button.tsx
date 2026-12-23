"use client";

import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Offers sample files, so that a tool can be tried without looking for some. */
export const SampleButton = ({ onClick }: { onClick: () => void }) => (
  <Button variant="ghost" size="sm" onClick={onClick}>
    <Sparkles aria-hidden="true" />
    Try a sample
  </Button>
);
