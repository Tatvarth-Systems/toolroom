import type { Indent } from "../json-formatter/logic";

export type { Indent };

export const INDENTS = [
  { value: "2", label: "2 spaces" },
  { value: "4", label: "4 spaces" },
  { value: "tab", label: "Tabs" },
] as const satisfies readonly { value: Indent; label: string }[];

/** Returns the characters for one level of indentation. */
export const indentText = (indent: Indent): string =>
  indent === "tab" ? "\t" : " ".repeat(Number(indent));
