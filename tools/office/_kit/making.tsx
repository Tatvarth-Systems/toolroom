import { Button } from "@/components/ui/button";

import type { useMaking } from "./use-making";

/** Shows how far a job is, or what went wrong. */
export const Making = ({
  progress,
  problem,
  stop,
}: Pick<ReturnType<typeof useMaking>, "progress" | "problem" | "stop">) => (
  <>
    {progress && (
      <div className="flex flex-wrap items-center gap-3">
        <progress
          value={progress.done}
          max={progress.all}
          aria-label="Progress"
          className="h-2 min-w-40 flex-1 accent-accent"
        />
        <p className="text-sm text-muted tabular-nums">
          {progress.done} of {progress.all}
        </p>
        <Button variant="ghost" size="sm" onClick={stop}>
          Stop
        </Button>
      </div>
    )}
    {problem && (
      <p role="alert" className="text-sm text-danger">
        {problem}
      </p>
    )}
  </>
);
