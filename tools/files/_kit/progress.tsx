"use client";

import { LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Shows how far a job is as a bar, with a way to stop it. */
export const Progress = ({
  label,
  progress,
  onCancel,
}: {
  label: string;
  progress?: { done: number; total: number };
  onCancel: () => void;
}) => {
  const percent = progress?.total
    ? Math.min(100, Math.floor((progress.done / progress.total) * 100))
    : undefined;
  return (
    <div className="space-y-2 rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="flex items-center gap-2 text-sm">
          <LoaderCircle
            className="size-4 animate-spin text-accent"
            aria-hidden="true"
          />
          <span className="font-medium">{label}</span>
        </p>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X aria-hidden="true" />
          Cancel
        </Button>
      </div>
      {percent !== undefined && (
        <div className="flex items-center gap-3 text-xs text-muted tabular-nums">
          <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-border-strong"
          >
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${percent}%` }}
            />
          </div>
          {percent}%
        </div>
      )}
    </div>
  );
};
