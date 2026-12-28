"use client";

import { useRef } from "react";
import { FileDown, FolderOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import type { Work } from "./use-work";

/** Lets the visitor keep the work in this browser, save it to a file or open such a file. */
export const WorkBar = ({ work }: { work: Work }) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2 rounded-card border border-border bg-surface-muted/40 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Checkbox
          label="Remember on this device"
          checked={work.isKept}
          onChange={(event) => work.setKept(event.target.checked)}
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={work.save}>
            <FileDown aria-hidden="true" />
            Save file
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => input.current?.click()}
          >
            <FolderOpen aria-hidden="true" />
            Open file
          </Button>
          <input
            ref={input}
            type="file"
            accept=".json"
            className="hidden"
            aria-label="Open a saved file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void work.open(file);
            }}
          />
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        {work.isKept
          ? "Your work is kept in this browser until you untick the box. Don't use this on a shared computer."
          : "Nothing is kept when you close the page. Tick the box, or save a file to go on later or on another computer."}
      </p>
      {work.problem && (
        <p role="alert" className="text-sm text-danger">
          {work.problem}
        </p>
      )}
    </div>
  );
};
