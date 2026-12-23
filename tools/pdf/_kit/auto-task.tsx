"use client";

import { useEffect, useState, type ReactNode } from "react";

import { StatusLine } from "@/tools/data/_table/controls";

import { JobProgress } from "./run-bar";
import { useTask, type Task } from "./use-task";

/** Runs a task by itself whenever its input changes, shows how far it is, then what came out. */
export const AutoTask = <Input, Output>({
  task,
  input,
  label,
  children,
}: {
  task: Task<Input, Output>;
  /** What to run. Keep the same object while nothing changes. */
  input: Input;
  label: string;
  children: (output: Output) => ReactNode;
}) => {
  const { run, cancel, read } = useTask(task);
  const [stopped, setStopped] = useState<Input>();
  useEffect(() => {
    void run(input);
  }, [run, input]);
  const { output, error, progress } = read(input);
  if (error) return <StatusLine error={error} />;
  if (output) return children(output);
  return stopped === input ? (
    <p className="text-sm text-muted">
      Stopped.{" "}
      <button
        type="button"
        className="cursor-pointer font-medium text-accent hover:underline"
        onClick={() => {
          setStopped(undefined);
          void run(input);
        }}
      >
        Start again
      </button>
    </p>
  ) : (
    <JobProgress
      label={label}
      progress={progress}
      onCancel={() => {
        cancel();
        setStopped(input);
      }}
    />
  );
};
