"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { SELECT, type Editor, type Tool } from "./use-editor";

/** A tool with its button. */
export type ToolChoice = { tool: Tool; label: string; icon: LucideIcon };

/** Says whether two tools are the same. */
const isSame = (a: Tool, b: Tool): boolean =>
  a.kind === b.kind &&
  (a.kind !== "place" || b.kind !== "place" || a.id === b.id);

/** Row of tools. Pressing the one in the hand puts it down again, unless there is a button for that. */
export const ToolButtons = ({
  editor,
  tools,
  children,
}: {
  editor: Editor;
  tools: readonly ToolChoice[];
  children?: ReactNode;
}) => (
  <div role="toolbar" aria-label="Tools" className="flex flex-wrap gap-1">
    {tools.map(({ tool, label, icon: Icon }) => {
      const isOn = isSame(tool, editor.tool);
      return (
        <Button
          key={tool.kind === "place" ? tool.id : tool.kind}
          variant={isOn ? "secondary" : "ghost"}
          size="sm"
          aria-pressed={isOn}
          className={isOn ? "border-accent bg-accent-soft" : ""}
          onClick={() => {
            editor.choose(undefined);
            editor.setTool(
              isOn && !tools.some((choice) => choice.tool === SELECT)
                ? SELECT
                : tool,
            );
          }}
        >
          <Icon aria-hidden="true" />
          {label}
        </Button>
      );
    })}
    {children}
  </div>
);
